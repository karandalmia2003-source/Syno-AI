import { Audio } from 'expo-av';
import * as SecureStore from 'expo-secure-store';
import { fetchElevenLabsConfig } from '../lib/supabaseConfig';

// Storage keys
const API_KEY_STORAGE = 'eleven_api_key';
const VOICE_ID_STORAGE = 'eleven_voice_id';

// Default voice settings
const DEFAULT_VOICE_SETTINGS = {
    stability: 0.4,
    similarity_boost: 0.75,
    style: 0.3,
};

// Audio queue for streaming playback
let audioQueue: string[] = [];
let isPlaying = false;
let currentSound: Audio.Sound | null = null;
let activeWebSocket: WebSocket | null = null;

// Credentials state (loaded from SecureStore or Supabase)
let ELEVEN_API_KEY: string | null = null;
let ELEVEN_VOICE_ID: string | null = null;

/**
 * Load credentials from SecureStore (cached)
 */
export async function loadKeysFromSecureStore(): Promise<void> {
    try {
        ELEVEN_API_KEY = await SecureStore.getItemAsync(API_KEY_STORAGE);
        ELEVEN_VOICE_ID = await SecureStore.getItemAsync(VOICE_ID_STORAGE);

        if (ELEVEN_API_KEY && ELEVEN_VOICE_ID) {
            console.log('[ElevenLabs] Credentials loaded from SecureStore');
        } else {
            console.warn('[ElevenLabs] No credentials found in SecureStore');
        }
    } catch (error) {
        console.error('[ElevenLabs] Failed to load credentials:', error);
    }
}

/**
 * Fetch credentials from Supabase and cache them
 * Returns true if successful, false otherwise
 */
export async function fetchAndCacheKeysFromSupabase(): Promise<boolean> {
    try {
        console.log('[ElevenLabs] Fetching credentials from Supabase...');
        const config = await fetchElevenLabsConfig();

        if (!config) {
            console.warn('[ElevenLabs] Failed to fetch config from Supabase');
            return false;
        }

        // Update state variables
        ELEVEN_API_KEY = config.elevenlabs_api_key;
        ELEVEN_VOICE_ID = config.elevenlabs_voice_id;

        // Cache in SecureStore for offline use
        await SecureStore.setItemAsync(API_KEY_STORAGE, config.elevenlabs_api_key);
        await SecureStore.setItemAsync(VOICE_ID_STORAGE, config.elevenlabs_voice_id);

        console.log('[ElevenLabs] Credentials fetched from Supabase and cached');
        return true;
    } catch (error) {
        console.error('[ElevenLabs] Failed to fetch/cache credentials from Supabase:', error);
        return false;
    }
}

/**
 * Set API key and store securely
 */
export async function setApiKey(key: string): Promise<void> {
    ELEVEN_API_KEY = key;
    await SecureStore.setItemAsync(API_KEY_STORAGE, key);
    console.log('[ElevenLabs] API key updated');
}

/**
 * Set voice ID and store securely
 */
export async function setVoiceId(id: string): Promise<void> {
    ELEVEN_VOICE_ID = id;
    await SecureStore.setItemAsync(VOICE_ID_STORAGE, id);
    console.log('[ElevenLabs] Voice ID updated');
}


/**
 * Fetch available voices from ElevenLabs API
 */
export async function fetchVoices(): Promise<any[]> {
    if (!ELEVEN_API_KEY) {
        throw new Error('API key not set');
    }

    try {
        const response = await fetch('https://api.elevenlabs.io/v1/voices', {
            headers: {
                'xi-api-key': ELEVEN_API_KEY,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch voices: ${response.statusText}`);
        }

        const data = await response.json();
        return data.voices || [];
    } catch (error) {
        console.error('[ElevenLabs] Failed to fetch voices:', error);
        throw error;
    }
}

/**
 * Play next audio chunk from queue
 */
async function playNextChunk(): Promise<void> {
    if (isPlaying || audioQueue.length === 0) return;

    isPlaying = true;
    const chunk = audioQueue.shift();

    if (!chunk) {
        isPlaying = false;
        return;
    }

    try {
        // Create sound from base64 audio data
        const { sound } = await Audio.Sound.createAsync(
            { uri: `data:audio/mpeg;base64,${chunk}` },
            { shouldPlay: true }
        );

        currentSound = sound;

        // Set up playback status listener
        sound.setOnPlaybackStatusUpdate((status) => {
            if (status.isLoaded && !status.isPlaying && status.didJustFinish) {
                isPlaying = false;
                sound.unloadAsync();
                currentSound = null;
                playNextChunk(); // Play next chunk
            }
        });

    } catch (error) {
        console.error('[ElevenLabs] Playback error:', error);
        isPlaying = false;
        playNextChunk(); // Try next chunk
    }
}

/**
 * Stream text-to-speech using ElevenLabs WebSocket API
 */
export async function speakStream(text: string): Promise<void> {
    // Check credentials are loaded
    if (!ELEVEN_API_KEY || !ELEVEN_VOICE_ID) {
        console.error('[ElevenLabs] Credentials not loaded');
        throw new Error('ElevenLabs credentials not loaded');
    }

    return new Promise((resolve, reject) => {
        try {
            // Stop any existing playback
            stopSpeaking();

            // WebSocket URL with streaming optimization
            const wsUrl = `wss://api.elevenlabs.io/v1/text-to-speech/${ELEVEN_VOICE_ID}/stream-input?model_id=eleven_turbo_v2&optimize_streaming_latency=2`;

            const ws = new WebSocket(wsUrl);
            activeWebSocket = ws;

            ws.onopen = () => {
                console.log('[ElevenLabs] WebSocket connected');

                // Send initial configuration
                const config = {
                    text: ' ', // Space to start stream
                    voice_settings: DEFAULT_VOICE_SETTINGS,
                    xi_api_key: ELEVEN_API_KEY,
                };

                ws.send(JSON.stringify(config));

                // Send actual text
                ws.send(JSON.stringify({
                    text: text,
                    try_trigger_generation: true,
                }));

                // Send end-of-stream marker
                ws.send(JSON.stringify({ text: '' }));
            };

            ws.onmessage = (event) => {
                try {
                    const response = JSON.parse(event.data);

                    if (response.audio) {
                        // Add audio chunk to queue
                        audioQueue.push(response.audio);
                        playNextChunk();
                    }

                    if (response.isFinal) {
                        console.log('[ElevenLabs] Stream complete');
                        ws.close();
                        activeWebSocket = null;

                        // Wait for queue to finish
                        const checkQueue = setInterval(() => {
                            if (audioQueue.length === 0 && !isPlaying) {
                                clearInterval(checkQueue);
                                resolve();
                            }
                        }, 100);
                    }

                    if (response.error) {
                        console.error('[ElevenLabs] Stream error:', response.error);
                        reject(new Error(response.error));
                    }
                } catch (error) {
                    console.error('[ElevenLabs] Message parse error:', error);
                }
            };

            ws.onerror = (error) => {
                console.error('[ElevenLabs] WebSocket error:', error);
                activeWebSocket = null;
                reject(error);
            };

            ws.onclose = () => {
                console.log('[ElevenLabs] WebSocket closed');
                activeWebSocket = null;
            };

        } catch (error) {
            console.error('[ElevenLabs] Stream setup error:', error);
            reject(error);
        }
    });
}

/**
 * Stop all speech immediately (barge-in support)
 */
export async function stopSpeaking(): Promise<void> {
    console.log('[ElevenLabs] Stopping speech');

    // Clear audio queue
    audioQueue = [];

    // Stop current sound
    if (currentSound) {
        try {
            await currentSound.stopAsync();
            await currentSound.unloadAsync();
        } catch (error) {
            console.error('[ElevenLabs] Error stopping sound:', error);
        }
        currentSound = null;
    }

    // Close WebSocket
    if (activeWebSocket) {
        try {
            activeWebSocket.close();
        } catch (error) {
            console.error('[ElevenLabs] Error closing WebSocket:', error);
        }
        activeWebSocket = null;
    }

    isPlaying = false;
}

/**
 * Check if currently speaking
 */
export function isSpeaking(): boolean {
    return isPlaying || audioQueue.length > 0 || activeWebSocket !== null;
}

/**
 * Test voice with sample text
 */
export async function testVoice(sampleText: string = "Hello, this is a test of the ElevenLabs voice."): Promise<void> {
    await speakStream(sampleText);
}
