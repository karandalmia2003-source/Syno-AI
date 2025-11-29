import { Porcupine } from '@picovoice/porcupine-react-native';
import { Platform } from 'react-native';

// Ring buffer configuration
const SAMPLE_RATE = 16000; // Porcupine uses 16kHz
const BUFFER_DURATION_SECONDS = 1.5;
const BUFFER_SIZE = Math.floor(SAMPLE_RATE * BUFFER_DURATION_SECONDS);

interface WakeWordEngineConfig {
    onWakeWordDetected: (buffer: Int16Array) => void;
    onError?: (error: Error) => void;
    sensitivity?: number;
    enableLogging?: boolean;
}

class WakeWordEngine {
    private porcupine: Porcupine | null = null;
    private isRunning: boolean = false;
    private ringBuffer: Int16Array;
    private bufferIndex: number = 0;
    private config: WakeWordEngineConfig | null = null;
    private accessKey: string = 'YOUR_PICOVOICE_ACCESS_KEY'; // TODO: Replace with your Picovoice access key from https://console.picovoice.ai/

    constructor() {
        this.ringBuffer = new Int16Array(BUFFER_SIZE);
        this.bufferIndex = 0;
    }

    /**
     * Initialize and start the wake word engine
     */
    async start(config: WakeWordEngineConfig): Promise<void> {
        if (this.isRunning) {
            this.log('Wake word engine already running');
            return;
        }

        this.config = config;

        try {
            this.log('Initializing Porcupine wake word engine...');

            // Determine platform-specific model path
            const modelPath = Platform.select({
                ios: require('../../assets/porcupine/syno_ios.ppn'),
                android: require('../../assets/porcupine/syno_android.ppn'),
            });

            if (!modelPath) {
                throw new Error('Platform not supported for wake word detection');
            }

            // Initialize Porcupine with correct API
            this.porcupine = await Porcupine.fromKeywordPaths(
                this.accessKey,
                [modelPath],
                [config.sensitivity ?? 0.6]
            );

            // Set up detection callback
            this.porcupine.process = async (keywordIndex: number) => {
                if (keywordIndex >= 0) {
                    this.log(`Wake word detected! Index: ${keywordIndex}`);
                    this.handleWakeWordDetection();
                }
            };

            this.isRunning = true;
            this.log('Wake word engine started successfully');
            this.log(`Buffer info: ${BUFFER_SIZE} samples (${BUFFER_DURATION_SECONDS}s at ${SAMPLE_RATE}Hz)`);

        } catch (error) {
            this.handleError(error as Error);
            throw error;
        }
    }

    /**
     * Stop the wake word engine
     */
    async stop(): Promise<void> {
        if (!this.isRunning) {
            this.log('Wake word engine not running');
            return;
        }

        try {
            this.log('Stopping wake word engine...');

            if (this.porcupine) {
                await this.porcupine.delete();
                this.porcupine = null;
            }

            this.isRunning = false;
            this.clearBuffer();
            this.log('Wake word engine stopped successfully');

        } catch (error) {
            this.handleError(error as Error);
        }
    }

    /**
     * Process audio frame and add to ring buffer
     */
    private processAudioFrame(frame: Int16Array): void {
        // Add frame to ring buffer
        for (let i = 0; i < frame.length; i++) {
            this.ringBuffer[this.bufferIndex] = frame[i];
            this.bufferIndex = (this.bufferIndex + 1) % BUFFER_SIZE;
        }
    }

    /**
     * Handle wake word detection
     */
    private handleWakeWordDetection(): void {
        if (!this.config?.onWakeWordDetected) {
            this.log('No wake word callback configured');
            return;
        }

        // Create a copy of the ring buffer in correct order
        const orderedBuffer = new Int16Array(BUFFER_SIZE);
        for (let i = 0; i < BUFFER_SIZE; i++) {
            orderedBuffer[i] = this.ringBuffer[(this.bufferIndex + i) % BUFFER_SIZE];
        }

        this.log(`Passing ${orderedBuffer.length} samples to callback`);

        // Pass buffer to callback
        this.config.onWakeWordDetected(orderedBuffer);

        // Clear buffer after use
        this.clearBuffer();
    }

    /**
     * Clear the ring buffer
     */
    private clearBuffer(): void {
        this.ringBuffer.fill(0);
        this.bufferIndex = 0;
    }

    /**
     * Handle errors
     */
    private handleError(error: Error): void {
        console.error('[WakeWordEngine] Error:', error);

        if (this.config?.onError) {
            this.config.onError(error);
        }
    }

    /**
     * Log messages if logging is enabled
     */
    private log(message: string): void {
        if (this.config?.enableLogging !== false) {
            console.log(`[WakeWordEngine] ${message}`);
        }
    }

    /**
     * Get current state
     */
    get active(): boolean {
        return this.isRunning;
    }

    /**
     * Get buffer info
     */
    getBufferInfo(): { size: number; duration: number; sampleRate: number } {
        return {
            size: BUFFER_SIZE,
            duration: BUFFER_DURATION_SECONDS,
            sampleRate: SAMPLE_RATE,
        };
    }
}

// Export singleton instance
export const wakeWordEngine = new WakeWordEngine();
export default wakeWordEngine;
