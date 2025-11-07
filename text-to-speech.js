/**
 * Text-to-Speech Module
 * Handles speaking chatbot responses using Web Speech API
 */

class TextToSpeech {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.utterance = null;
        this.isSpeaking = false;
        this.autoSpeak = true;
        this.speechRate = 1.0;
        this.voice = null;
        
        this.initializeVoices();
    }

    /**
     * Initialize available voices
     */
    initializeVoices() {
        // Wait for voices to load
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => {
                this.loadVoices();
            };
        }
        this.loadVoices();
    }

    /**
     * Load available voices
     */
    loadVoices() {
        const voices = this.synthesis.getVoices();
        // Prefer English voices
        this.voice = voices.find(voice => 
            voice.lang.startsWith('en') && voice.localService
        ) || voices.find(voice => 
            voice.lang.startsWith('en')
        ) || voices[0];
    }

    /**
     * Speak text
     */
    speak(text, options = {}) {
        if (!this.synthesis) {
            console.warn('Speech synthesis not supported');
            return;
        }

        // Stop any current speech
        this.stop();

        this.utterance = new SpeechSynthesisUtterance(text);
        
        // Set voice
        if (this.voice) {
            this.utterance.voice = this.voice;
        }

        // Set properties
        this.utterance.rate = options.rate || this.speechRate;
        this.utterance.pitch = options.pitch || 1.0;
        this.utterance.volume = options.volume || 1.0;
        this.utterance.lang = options.lang || 'en-US';

        // Event handlers
        this.utterance.onstart = () => {
            this.isSpeaking = true;
            if (options.onStart) options.onStart();
        };

        this.utterance.onend = () => {
            this.isSpeaking = false;
            if (options.onEnd) options.onEnd();
        };

        this.utterance.onerror = (event) => {
            this.isSpeaking = false;
            console.error('Speech synthesis error:', event);
            if (options.onError) options.onError(event);
        };

        // Speak
        this.synthesis.speak(this.utterance);
    }

    /**
     * Stop speaking
     */
    stop() {
        if (this.synthesis && this.isSpeaking) {
            this.synthesis.cancel();
            this.isSpeaking = false;
        }
    }

    /**
     * Set auto-speak
     */
    setAutoSpeak(enabled) {
        this.autoSpeak = enabled;
    }

    /**
     * Get auto-speak status
     */
    getAutoSpeak() {
        return this.autoSpeak;
    }

    /**
     * Set speech rate
     */
    setSpeechRate(rate) {
        this.speechRate = Math.max(0.5, Math.min(2.0, rate));
    }

    /**
     * Get speech rate
     */
    getSpeechRate() {
        return this.speechRate;
    }

    /**
     * Check if speaking
     */
    isCurrentlySpeaking() {
        return this.isSpeaking;
    }

    /**
     * Check if supported
     */
    isSupported() {
        return 'speechSynthesis' in window;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TextToSpeech;
}

