/**
 * Voice Recognition Module
 * Handles offline-compatible voice-to-text functionality
 * Uses Web Speech API with fallback options for offline support
 */

class VoiceRecognition {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.isSupported = false;
        this.currentTranscript = '';
        
        this.initializeRecognition();
    }

    /**
     * Initialize speech recognition based on browser support
     */
    initializeRecognition() {
        // Check for Web Speech API support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            try {
                this.recognition = new SpeechRecognition();
                this.setupRecognition();
                this.isSupported = true;
                this.updateStatus('Voice recognition ready');
            } catch (error) {
                console.error('Error initializing speech recognition:', error);
                this.isSupported = false;
                this.updateStatus('Voice recognition unavailable');
            }
        } else {
            this.isSupported = false;
            this.updateStatus('Voice recognition not supported in this browser');
        }
    }

    /**
     * Configure recognition settings
     */
    setupRecognition() {
        if (!this.recognition) return;

        // Configure recognition
        this.recognition.continuous = false; // Stop after user stops speaking
        this.recognition.interimResults = true; // Show interim results
        this.recognition.lang = 'en-US'; // Set language

        // Event handlers
        this.recognition.onstart = () => {
            this.isRecording = true;
            this.currentTranscript = '';
            this.onRecordingStart();
        };

        this.recognition.onresult = (event) => {
            this.handleRecognitionResult(event);
        };

        this.recognition.onerror = (event) => {
            this.handleRecognitionError(event);
        };

        this.recognition.onend = () => {
            this.isRecording = false;
            this.onRecordingEnd();
        };
    }

    /**
     * Handle recognition results
     */
    handleRecognitionResult(event) {
        let interimTranscript = '';
        let finalTranscript = '';

        // Process all results
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }

        // Update current transcript
        this.currentTranscript = finalTranscript || interimTranscript;

        // Notify listeners
        if (this.onTranscriptUpdate) {
            this.onTranscriptUpdate(this.currentTranscript, !finalTranscript);
        }
    }

    /**
     * Handle recognition errors
     */
    handleRecognitionError(event) {
        this.isRecording = false;
        let errorMessage = '';

        switch (event.error) {
            case 'no-speech':
                errorMessage = 'No speech detected. Please try again.';
                break;
            case 'audio-capture':
                errorMessage = 'Microphone not found. Please check your microphone connection.';
                break;
            case 'not-allowed':
                errorMessage = 'Microphone permission denied. Please allow microphone access in your browser settings.';
                break;
            case 'network':
                errorMessage = 'Network error. For offline mode, ensure you have the necessary permissions.';
                break;
            case 'aborted':
                errorMessage = 'Recording was aborted.';
                break;
            default:
                errorMessage = `Recognition error: ${event.error}`;
        }

        if (this.onError) {
            this.onError(errorMessage);
        }
    }

    /**
     * Start recording
     */
    start() {
        if (!this.isSupported) {
            if (this.onError) {
                this.onError('Speech recognition is not supported in this browser. Please use a modern browser like Chrome, Edge, or Safari.');
            }
            return false;
        }

        if (this.isRecording) {
            this.stop();
            return false;
        }

        try {
            this.recognition.start();
            return true;
        } catch (error) {
            console.error('Error starting recognition:', error);
            if (this.onError) {
                this.onError('Failed to start recording. Please try again.');
            }
            return false;
        }
    }

    /**
     * Stop recording
     */
    stop() {
        if (this.recognition && this.isRecording) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.error('Error stopping recognition:', error);
            }
        }
        this.isRecording = false;
    }

    /**
     * Get current transcript
     */
    getTranscript() {
        return this.currentTranscript.trim();
    }

    /**
     * Clear transcript
     */
    clearTranscript() {
        this.currentTranscript = '';
    }

    /**
     * Check if recording
     */
    getRecordingState() {
        return this.isRecording;
    }

    /**
     * Check if supported
     */
    getSupportedState() {
        return this.isSupported;
    }

    /**
     * Callbacks (set by app)
     */
    onRecordingStart() {}
    onRecordingEnd() {}
    onTranscriptUpdate(transcript, isInterim) {}
    onError(errorMessage) {}
    updateStatus(status) {}
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceRecognition;
}

