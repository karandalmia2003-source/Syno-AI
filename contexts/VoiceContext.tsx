import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';

import * as ElevenLabsClient from '../modules/ElevenLabsClient';
import * as NotificationManager from '../modules/NotificationManager';
import { processVoiceCommand, VoiceActionResult } from '../modules/VoiceActionRouter';
import wakeWordEngine from '../modules/WakeWordEngine';
import { getBehavioralInsight } from '../utils/SynoBehaviorEngine';
import { getEveningBriefing, getMorningBriefing } from '../utils/SynoDailyBriefingEngine';
import { applySynoMoodToReply, getCurrentSynoMood } from '../utils/SynoMoodModel';
import { getMicroSuggestion } from '../utils/SynoSuggestionEngine';

interface VoiceContextType {
    isListening: boolean;
    transcript: string;
    backendReply: string;
    isProcessing: boolean;
    dayModeEnabled: boolean;
    isWakeWordActive: boolean;
    isTranscribing: boolean;
    partialTranscript: string;
    finalTranscript: string;
    actionResult: VoiceActionResult | null;
    startListening: (preWakeBuffer?: Int16Array) => void;
    stopListening: () => void;
    sendToBackend: (text: string) => Promise<void>;
    toggleDayMode: () => void;
}

const VoiceContext = createContext<VoiceContextType>({
    isListening: false,
    transcript: '',
    backendReply: '',
    isProcessing: false,
    dayModeEnabled: false,
    isWakeWordActive: false,
    isTranscribing: false,
    partialTranscript: '',
    finalTranscript: '',
    actionResult: null,
    startListening: () => { },
    stopListening: () => { },
    sendToBackend: async () => { },
    toggleDayMode: () => { },
});

export const useVoice = () => useContext(VoiceContext);

interface VoiceProviderProps {
    children: ReactNode;
}

// Configuration - Replace with your actual endpoints
// Configuration - Replace with your actual endpoints
const BACKEND_ENDPOINT = 'https://kvddd.app.n8n.cloud/webhook/assistant';
const TRANSCRIPTION_STREAM_ENDPOINT = 'https://kvddd.app.n8n.cloud/webhook/transcribe/stream'; // Placeholder if not used
const VOICE_COMMAND_ENDPOINT = 'https://kvddd.app.n8n.cloud/webhook/assistant';
const TTS_ENDPOINT = 'https://kvddd.app.n8n.cloud/webhook/speak/tts'; // Placeholder if using ElevenLabs
const ELEVENLABS_API_KEY = 'your_elevenlabs_api_key';
const ELEVENLABS_VOICE_ID = 'your_voice_id';
const SILENCE_TIMEOUT_MS = 1200; // 1.2 seconds of silence

export function VoiceProvider({ children }: VoiceProviderProps) {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [backendReply, setBackendReply] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [dayModeEnabled, setDayModeEnabled] = useState(false);
    const [isWakeWordActive, setIsWakeWordActive] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Real-time transcription states
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [partialTranscript, setPartialTranscript] = useState('');
    const [finalTranscript, setFinalTranscript] = useState('');
    const [actionResult, setActionResult] = useState<VoiceActionResult | null>(null);
    const [audioBuffer, setAudioBuffer] = useState<Float32Array[]>([]);

    const recordingRef = useRef<Audio.Recording | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const preWakeBufferRef = useRef<Int16Array | null>(null);
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const currentSoundRef = useRef<Audio.Sound | null>(null);

    // Initialize audio session and notifications
    const setupAudio = async () => {
        try {
            // Initialize notifications
            await NotificationManager.initNotifications((message) => {
                console.log('[VoiceContext] Foreground notification received:', message);
                speakResponse(`Reminder: ${message}`);
            });

            // Request permissions
            await NotificationManager.requestPermissions();

            // Sync reminders
            await NotificationManager.resyncAllRemindersFromBackend();

        } catch (error) {
            console.error('Failed to setup audio/notifications:', error);
        }
    };

    // Start listening (with optional pre-wake buffer)
    const startListening = async (preWakeBuffer?: Int16Array) => {
        // Store pre-wake buffer if provided
        if (preWakeBuffer) {
            preWakeBufferRef.current = preWakeBuffer;
            console.log('[VoiceContext] Received pre-wake buffer:', preWakeBuffer.length, 'samples');
        }

        try {
            // Clean up any existing recording first
            if (recordingRef.current) {
                try {
                    await recordingRef.current.stopAndUnloadAsync();
                } catch (e) {
                    console.log('[VoiceContext] No active recording to stop');
                }
                recordingRef.current = null;
            }

            // Request audio recording permissions first
            const { status } = await Audio.requestPermissionsAsync();
            if (status !== 'granted') {
                console.error('[VoiceContext] Audio permission not granted');
                return;
            }

            // Barge-in: Stop any ongoing speech when user starts talking
            if (isSpeaking) {
                console.log('[VoiceContext] User interrupted, stopping speech');
                await ElevenLabsClient.stopSpeaking();
                setIsSpeaking(false);
            }

            // Reset states
            setTranscript('');
            setBackendReply('');
            setIsListening(true);

            // Set audio mode and create recording with retry logic
            let recording: Audio.Recording | null = null;
            let lastError: Error | null = null;

            for (let attempt = 0; attempt < 3; attempt++) {
                try {
                    console.log(`[VoiceContext] Recording attempt ${attempt + 1}/3`);

                    // Reset audio mode each attempt
                    // Reset audio mode each attempt with robust settings
                    await Audio.setAudioModeAsync({
                        allowsRecordingIOS: true,
                        playsInSilentModeIOS: true,
                        staysActiveInBackground: true, // Changed to true for stability
                        shouldDuckAndroid: true,
                        playThroughEarpieceAndroid: false,
                    });

                    // Wait for audio session to settle
                    await new Promise(resolve => setTimeout(resolve, 150));

                    // Create new recording instance
                    recording = new Audio.Recording();

                    // Prepare the recording
                    await recording.prepareToRecordAsync({
                        android: {
                            extension: '.m4a',
                            outputFormat: Audio.AndroidOutputFormat.MPEG_4,
                            audioEncoder: Audio.AndroidAudioEncoder.AAC,
                            sampleRate: 16000,
                            numberOfChannels: 1,
                            bitRate: 128000,
                        },
                        ios: {
                            extension: '.m4a',
                            outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
                            audioQuality: Audio.IOSAudioQuality.HIGH,
                            sampleRate: 16000,
                            numberOfChannels: 1,
                            bitRate: 128000,
                        },
                        web: {
                            mimeType: 'audio/webm',
                            bitsPerSecond: 128000,
                        },
                    });

                    // Start recording
                    await recording.startAsync();

                    // Success!
                    recordingRef.current = recording;
                    console.log('[VoiceContext] Recording started successfully');
                    break;

                } catch (error) {
                    lastError = error as Error;
                    console.warn(`[VoiceContext] Attempt ${attempt + 1} failed:`, error);

                    // Clean up failed recording
                    if (recording) {
                        try {
                            await recording.stopAndUnloadAsync();
                        } catch (e) {
                            // Ignore cleanup errors
                        }
                        recording = null;
                    }

                    // Wait before retry
                    if (attempt < 2) {
                        await new Promise(resolve => setTimeout(resolve, 200));
                    }
                }
            }

            // If all attempts failed, throw the last error
            if (!recordingRef.current && lastError) {
                throw lastError;
            }

        } catch (error) {
            console.error('[VoiceContext] Failed to start recording:', error);
            setIsListening(false);
        }
    };

    // Stop listening and process
    const stopListening = async () => {
        if (!isTranscribing && !isListening) return;

        console.log('[VoiceContext] Stopping listening...');
        setIsListening(false);
        setIsTranscribing(false);
        // Clear previous action result when starting new listening session
        // setActionResult(null); // Optional: decide when to clear

        try {
            // Stop recording
            if (recordingRef.current) {
                await recordingRef.current.stopAndUnloadAsync();
                recordingRef.current = null;
            }

            // Clear silence timer
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }

            // Process final transcript if available
            if (finalTranscript !== '') {
                await handleFinalTranscript(finalTranscript);
            }

            // Resume wake word detection if Day Mode is enabled
            if (dayModeEnabled) {
                console.log('[VoiceContext] Resuming wake word engine...');
                await wakeWordEngine.start({
                    onWakeWordDetected: handleWakeWordDetected,
                    onError: (error) => {
                        console.error('[VoiceContext] Wake word engine error:', error);
                        setIsWakeWordActive(false);
                    },
                    sensitivity: 0.6,
                    enableLogging: true,
                });
                setIsWakeWordActive(true);
            }
        } catch (error) {
            console.error('Failed to stop recording:', error);
        }
    };

    // Stream audio chunk to backend for real-time transcription
    const streamChunkToBackend = async (pcmChunk: Float32Array) => {
        try {
            // Convert Float32Array to ArrayBuffer for fetch body
            const arrayBuffer = new ArrayBuffer(pcmChunk.byteLength);
            const view = new Uint8Array(arrayBuffer);
            view.set(new Uint8Array(pcmChunk.buffer));

            const response = await fetch(TRANSCRIPTION_STREAM_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/octet-stream' },
                body: arrayBuffer,
            });

            if (!response.ok) {
                console.error('[VoiceContext] Stream error:', response.statusText);
                return;
            }

            const json = await response.json();

            if (json.partial) {
                setPartialTranscript(json.partial);
                console.log('[VoiceContext] Partial:', json.partial);
            }

            if (json.final) {
                setFinalTranscript(json.final);
                setTranscript(json.final);
                console.log('[VoiceContext] Final:', json.final);
                await handleFinalTranscript(json.final);
            }
        } catch (err) {
            console.error('[VoiceContext] Stream error:', err);
        }
    };

    // Reset silence detection timer
    const resetSilenceDetection = () => {
        if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
        }

        silenceTimerRef.current = setTimeout(() => {
            console.log('[VoiceContext] Silence detected, stopping...');
            stopListening();
        }, SILENCE_TIMEOUT_MS) as any; // Type assertion for cross-platform compatibility
    };

    // Handle final transcript - send to backend for action processing
    const handleFinalTranscript = async (text: string) => {
        if (!text || text.trim() === '') return;

        try {
            setIsProcessing(true);
            console.log('[VoiceContext] Processing command:', text);

            // Use VoiceActionRouter to classify and execute command
            const result = await processVoiceCommand(text);
            setActionResult(result);
            setBackendReply(result.message);

            // Handle Reminder Scheduling
            if (result.action === 'reminder' && result.data?.timestamp) {
                await NotificationManager.scheduleReminderLocal(
                    result.data.id || Date.now().toString(),
                    result.data.message,
                    new Date(result.data.timestamp).getTime()
                );
            }

            if (result.message) {
                await speakResponse(result.message);
            }

            setIsProcessing(false);
        } catch (err) {
            console.error('[VoiceContext] Failed to process command:', err);
            setIsProcessing(false);

            const errorResult = {
                action: 'error',
                success: false,
                message: "Sorry, I couldn't understand that. Please try again."
            };
            setActionResult(errorResult);
            await speakResponse(errorResult.message);
        }
    };

    // Speak response using TTS
    const speakResponse = async (text: string) => {
        try {
            console.log('[VoiceContext] Speaking:', text);
            setIsSpeaking(true);

            // Try ElevenLabs streaming first
            try {
                await ElevenLabsClient.speakStream(text);

                // Resume wake word engine after speaking
                console.log('[VoiceContext] Playback finished, resuming wake word...');
                if (dayModeEnabled) {
                    await wakeWordEngine.start({
                        onWakeWordDetected: handleWakeWordDetected,
                        onError: (error) => {
                            console.error('[VoiceContext] Wake word engine error:', error);
                            setIsWakeWordActive(false);
                        },
                        sensitivity: 0.6,
                        enableLogging: true,
                    });
                    setIsWakeWordActive(true);
                }

                setIsSpeaking(false);
                return;
            } catch (elevenLabsError) {
                console.warn('[VoiceContext] ElevenLabs failed, falling back to regular TTS:', elevenLabsError);
            }

            // Fallback to regular TTS endpoint
            const response = await fetch(TTS_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            if (!response.ok) {
                throw new Error(`TTS error: ${response.statusText}`);
            }

            const audioBlob = await response.blob();
            const audioUri = URL.createObjectURL(audioBlob);

            const { sound } = await Audio.Sound.createAsync(
                { uri: audioUri },
                { shouldPlay: true }
            );

            currentSoundRef.current = sound;

            // Resume wake word engine when playback finishes
            sound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded && !status.isPlaying && status.didJustFinish) {
                    console.log('[VoiceContext] Playback finished, resuming wake word...');

                    if (dayModeEnabled) {
                        wakeWordEngine.start({
                            onWakeWordDetected: handleWakeWordDetected,
                            onError: (error) => {
                                console.error('[VoiceContext] Wake word engine error:', error);
                                setIsWakeWordActive(false);
                            },
                            sensitivity: 0.6,
                            enableLogging: true,
                        }).then(() => {
                            setIsWakeWordActive(true);
                        }).catch(console.error);
                    }

                    setIsSpeaking(false);
                }
            });

        } catch (err) {
            console.error('[VoiceContext] TTS error:', err);

            // Final fallback to expo-speech
            Speech.speak(text, {
                onDone: () => {
                    if (dayModeEnabled) {
                        wakeWordEngine.start({
                            onWakeWordDetected: handleWakeWordDetected,
                            onError: (error) => {
                                console.error('[VoiceContext] Wake word engine error:', error);
                                setIsWakeWordActive(false);
                            },
                            sensitivity: 0.6,
                            enableLogging: true,
                        }).then(() => {
                            setIsWakeWordActive(true);
                        }).catch(console.error);
                    }
                },
            });
        }
    };

    // Send transcript to backend and get reply
    const sendToBackend = async (text: string) => {
        try {
            setIsProcessing(true);
            const lowerText = text.toLowerCase();
            let reply = '';

            // 1. Check for local triggers (Briefings, Insights, Suggestions)
            if (lowerText.includes('morning briefing') || lowerText.includes('what\'s my morning')) {
                reply = getMorningBriefing({ name: 'Karan' });
            } else if (lowerText.includes('evening briefing') || lowerText.includes('evening summary')) {
                reply = getEveningBriefing({ name: 'Karan' });
            } else if (lowerText.includes('give me an insight') || lowerText.includes('behavioral insight')) {
                reply = await getBehavioralInsight();
            } else if (lowerText.includes('give me a suggestion') || lowerText.includes('micro suggestion')) {
                reply = getMicroSuggestion({ tasks: [], overdueTasks: 0, events: [] });
            } else {
                // 2. If no local trigger, send to n8n backend via VoiceActionRouter
                const result = await processVoiceCommand(text);
                setActionResult(result);
                reply = result.message;
            }

            // 3. Apply Mood Model
            const currentMood = getCurrentSynoMood({ overdueTasks: 0 }); // Connect to real context
            reply = applySynoMoodToReply(currentMood, reply);

            setBackendReply(reply);

            // Speak the reply using ElevenLabs or Expo Speech
            await speakReply(reply);

            setIsProcessing(false);
        } catch (error) {
            console.error('Failed to send to backend:', error);

            // Fallback response
            const fallbackReply = "I'm having trouble connecting right now. Please try again.";
            setBackendReply(fallbackReply);
            await speakReply(fallbackReply);

            setIsProcessing(false);
        }
    };

    // Speak the reply using Expo Speech (fallback) or ElevenLabs
    const speakReply = async (text: string) => {
        try {
            // Option 1: Use Expo Speech (simple, works offline)
            Speech.speak(text, {
                language: 'en-US',
                pitch: 1.0,
                rate: 0.9,
                voice: 'com.apple.ttsbundle.Samantha-compact', // iOS voice
            });

            // Option 2: Use ElevenLabs (uncomment when you have API key)
            // await speakWithElevenLabs(text);

        } catch (error) {
            console.error('Failed to speak reply:', error);
        }
    };

    // ElevenLabs Text-to-Speech (for production)
    const speakWithElevenLabs = async (text: string) => {
        try {
            const response = await fetch(
                `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}/stream`,
                {
                    method: 'POST',
                    headers: {
                        'Accept': 'audio/mpeg',
                        'Content-Type': 'application/json',
                        'xi-api-key': ELEVENLABS_API_KEY,
                    },
                    body: JSON.stringify({
                        text,
                        model_id: 'eleven_monolingual_v1',
                        voice_settings: {
                            stability: 0.5,
                            similarity_boost: 0.5,
                        },
                    }),
                }
            );

            if (!response.ok) {
                throw new Error('ElevenLabs request failed');
            }

            // Get audio blob and play it
            const audioBlob = await response.blob();
            // Convert blob to base64 and play with Expo Audio
            // Implementation depends on your audio playback setup

        } catch (error) {
            console.error('ElevenLabs TTS failed:', error);
            // Fallback to Expo Speech
            Speech.speak(text);
        }
    };

    const applySynoVoicePersonality = (text: string, name: string): string => {
        const prefixes = [
            `Here's what I found: `,
            `Got it. `,
            `Okay, ${name}. `,
            `Done. `,
            `Understood. `,
            `I've checked that for you. `,
            `Sure thing. `,
            `On it. `
        ];

        // 30% chance of adding a prefix for variety
        if (Math.random() < 0.3) {
            const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
            // Ensure the first letter of the original text is lowercase if we add a prefix
            const processedText = text.charAt(0).toLowerCase() + text.slice(1);
            return `${randomPrefix}${processedText}`;
        }

        return text;
    };

    // Toggle Day Mode
    const toggleDayMode = () => {
        setDayModeEnabled(!dayModeEnabled);
    };

    // Wake word detection handler
    const handleWakeWordDetected = (buffer: Int16Array) => {
        console.log('[VoiceContext] Wake word detected! Starting listening with buffer...');
        startListening(buffer);
    };

    // Start/stop wake word engine based on Day Mode
    useEffect(() => {
        const manageWakeWordEngine = async () => {
            if (dayModeEnabled) {
                try {
                    console.log('[VoiceContext] Starting wake word engine...');
                    await wakeWordEngine.start({
                        onWakeWordDetected: handleWakeWordDetected,
                        onError: (error) => {
                            console.error('[VoiceContext] Wake word engine error:', error);
                            setIsWakeWordActive(false);
                        },
                        sensitivity: 0.6,
                        enableLogging: true,
                    });
                    setIsWakeWordActive(true);
                    console.log('[VoiceContext] Wake word engine started');
                } catch (error) {
                    console.error('[VoiceContext] Failed to start wake word engine:', error);
                    setIsWakeWordActive(false);
                }
            } else {
                try {
                    console.log('[VoiceContext] Stopping wake word engine...');
                    await wakeWordEngine.stop();
                    setIsWakeWordActive(false);
                    console.log('[VoiceContext] Wake word engine stopped');
                } catch (error) {
                    console.error('[VoiceContext] Failed to stop wake word engine:', error);
                }
            }
        };

        manageWakeWordEngine();

        // Cleanup on unmount
        return () => {
            wakeWordEngine.stop().catch(console.error);
        };
    }, [dayModeEnabled]);

    // Return to wake word listening after voice response completes
    useEffect(() => {
        if (!isListening && !isProcessing && dayModeEnabled && backendReply) {
            // Response completed, return to wake word mode
            console.log('[VoiceContext] Response completed, returning to wake word mode');
        }
    }, [isListening, isProcessing, dayModeEnabled, backendReply]);

    // Initialize ElevenLabs on mount
    useEffect(() => {
        const initElevenLabs = async () => {
            try {
                // 1. Load cached keys from SecureStore first (instant startup)
                await ElevenLabsClient.loadKeysFromSecureStore();

                // 2. Fetch fresh keys from Supabase in the background
                const success = await ElevenLabsClient.fetchAndCacheKeysFromSupabase();

                if (success) {
                    console.log('[VoiceContext] ElevenLabs credentials updated from Supabase');
                } else {
                    console.warn('[VoiceContext] Using cached ElevenLabs credentials (Supabase fetch failed)');
                }
            } catch (error) {
                console.error('[VoiceContext] Failed to initialize ElevenLabs:', error);
            }
        };

        initElevenLabs();
    }, []);

    return (
        <VoiceContext.Provider
            value={{
                isListening,
                transcript,
                backendReply,
                isProcessing,
                dayModeEnabled,
                isWakeWordActive,
                isTranscribing,
                partialTranscript,
                finalTranscript,
                actionResult,
                startListening,
                stopListening,
                sendToBackend,
                toggleDayMode,
            }}
        >
            {children}
        </VoiceContext.Provider>
    );
}
