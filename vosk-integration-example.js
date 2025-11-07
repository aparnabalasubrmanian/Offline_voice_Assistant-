/**
 * Vosk.js Integration Example
 * 
 * This file demonstrates how to integrate Vosk.js for true offline
 * speech recognition. Replace the Web Speech API implementation
 * with this for complete offline functionality.
 * 
 * Note: This requires installing vosk-browser via npm
 * npm install vosk-browser
 */

/**
 * Vosk-based Voice Recognition (True Offline)
 * 
 * Uncomment and integrate this class to replace Web Speech API
 * with Vosk.js for complete offline functionality.
 */

/*
import { createRecognizer } from 'vosk-browser';

class VoskVoiceRecognition {
    constructor() {
        this.recognizer = null;
        this.isRecording = false;
        this.isSupported = false;
        this.currentTranscript = '';
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.modelPath = './vosk-model-small-en-us-0.15';
        
        this.initializeVosk();
    }

    async initializeVosk() {
        try {
            // Load Vosk model
            this.recognizer = await createRecognizer(this.modelPath);
            this.isSupported = true;
            this.updateStatus('Vosk model loaded - Ready for offline recognition');
        } catch (error) {
            console.error('Error loading Vosk model:', error);
            this.isSupported = false;
            this.updateStatus('Vosk model failed to load');
        }
    }

    async start() {
        if (!this.isSupported || !this.recognizer) {
            if (this.onError) {
                this.onError('Vosk recognition not available. Model may not be loaded.');
            }
            return false;
        }

        if (this.isRecording) {
            this.stop();
            return false;
        }

        try {
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    sampleRate: 16000, // Vosk requires 16kHz
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true
                } 
            });

            // Setup MediaRecorder
            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm'
            });

            this.audioChunks = [];
            this.isRecording = true;
            this.onRecordingStart();

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = async () => {
                // Process audio with Vosk
                await this.processAudio();
                
                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
            };

            // Start recording
            this.mediaRecorder.start(100); // Collect data every 100ms

            // Process audio in real-time
            this.processRealTimeAudio(stream);

            return true;
        } catch (error) {
            console.error('Error starting Vosk recognition:', error);
            if (this.onError) {
                this.onError('Failed to start recording: ' + error.message);
            }
            return false;
        }
    }

    async processRealTimeAudio(stream) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)({
            sampleRate: 16000
        });
        
        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);

        processor.onaudioprocess = async (e) => {
            if (!this.isRecording) return;

            const inputData = e.inputBuffer.getChannelData(0);
            const int16Array = this.floatTo16BitPCM(inputData);

            try {
                // Recognize with Vosk
                const result = await this.recognizer.recognize(int16Array);
                
                if (result && result.text) {
                    this.currentTranscript = result.text;
                    if (this.onTranscriptUpdate) {
                        this.onTranscriptUpdate(this.currentTranscript, false);
                    }
                }
            } catch (error) {
                console.error('Recognition error:', error);
            }
        };

        source.connect(processor);
        processor.connect(audioContext.destination);
    }

    async processAudio() {
        if (this.audioChunks.length === 0) return;

        try {
            const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
            const arrayBuffer = await audioBlob.arrayBuffer();
            
            // Convert to format Vosk expects
            // This is a simplified example - actual implementation may vary
            const audioData = new Int16Array(arrayBuffer);
            
            const result = await this.recognizer.recognize(audioData);
            
            if (result && result.text) {
                this.currentTranscript = result.text;
                if (this.onTranscriptUpdate) {
                    this.onTranscriptUpdate(this.currentTranscript, false);
                }
            }
        } catch (error) {
            console.error('Error processing audio:', error);
            if (this.onError) {
                this.onError('Error processing audio: ' + error.message);
            }
        }
    }

    stop() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
            this.onRecordingEnd();
        }
    }

    floatTo16BitPCM(float32Array) {
        const int16Array = new Int16Array(float32Array.length);
        for (let i = 0; i < float32Array.length; i++) {
            const s = Math.max(-1, Math.min(1, float32Array[i]));
            int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return int16Array;
    }

    getTranscript() {
        return this.currentTranscript.trim();
    }

    clearTranscript() {
        this.currentTranscript = '';
    }

    getRecordingState() {
        return this.isRecording;
    }

    getSupportedState() {
        return this.isSupported;
    }

    // Callbacks
    onRecordingStart() {}
    onRecordingEnd() {}
    onTranscriptUpdate(transcript, isInterim) {}
    onError(errorMessage) {}
    updateStatus(status) {}
}

// To use Vosk instead of Web Speech API:
// Replace: voiceRecognition = new VoiceRecognition();
// With: voiceRecognition = new VoskVoiceRecognition();
*/

/**
 * Integration Steps:
 * 
 * 1. Install vosk-browser:
 *    npm install vosk-browser
 * 
 * 2. Update app.js to use VoskVoiceRecognition instead of VoiceRecognition
 * 
 * 3. Ensure the Vosk model is accessible at the specified path
 * 
 * 4. Note: Vosk.js requires WebAssembly support and may have larger
 *    bundle size. Test thoroughly before deploying.
 * 
 * 5. For production, consider:
 *    - Lazy loading the model
 *    - Showing loading progress
 *    - Handling model download failures gracefully
 */

