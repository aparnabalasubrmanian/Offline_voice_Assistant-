/**
 * Main Application
 * Coordinates voice recognition, chatbot, and UI interactions
 */

// Initialize components
let voiceRecognition;
let chatbot;
let textToSpeech;

// DOM elements
let micButton;
let chatInput;
let sendTextButton;
let recordingIndicator;
let errorMessage;
let statusText;
let autoSpeakCheckbox;
let speechRateSlider;
let speechRateValue;
let stopSpeechButton;

/**
 * Initialize the application
 */
function init() {
    console.log('Initializing application...');
    
    // Get DOM elements first
    micButton = document.getElementById('micButton');
    chatInput = document.getElementById('chatInput');
    sendTextButton = document.getElementById('sendTextButton');
    recordingIndicator = document.getElementById('recordingIndicator');
    errorMessage = document.getElementById('errorMessage');
    statusText = document.getElementById('statusText');
    autoSpeakCheckbox = document.getElementById('autoSpeak');
    speechRateSlider = document.getElementById('speechRate');
    speechRateValue = document.getElementById('speechRateValue');
    stopSpeechButton = document.getElementById('stopSpeech');

    // Verify critical elements
    if (!chatInput || !sendTextButton) {
        console.error('Critical DOM elements not found:', {
            chatInput: !!chatInput,
            sendTextButton: !!sendTextButton
        });
        alert('Some UI elements are missing. Please refresh the page.');
        return;
    }

    // Initialize components
    try {
        voiceRecognition = new VoiceRecognition();
        textToSpeech = new TextToSpeech();
        
        // Initialize chatbot with Ollama configuration
        // You can customize these settings:
        const ollamaConfig = {
            ollamaEnabled: true,  // Set to false to disable Ollama
            ollamaUrl: 'http://localhost:11434',  // Ollama API URL
            ollamaModel: 'llama2',  // Change to your preferred model (e.g., 'mistral', 'codellama', 'phi')
            useFallback: true  // Use fallback responses if Ollama is unavailable
        };
        
        chatbot = new Chatbot(ollamaConfig);
        chatbot.init('chatMessages');
        
        // Test Ollama connection on startup
        testOllamaConnection();
        
        console.log('Components initialized');
    } catch (error) {
        console.error('Error initializing components:', error);
        showError('Failed to initialize application. Please check the console for details.');
        return;
    }

    // Setup event listeners
    setupEventListeners();
    console.log('Event listeners set up');

    // Setup voice recognition callbacks
    setupVoiceCallbacks();

    // Setup text-to-speech callbacks
    setupTextToSpeechCallbacks();
    
    console.log('Application initialized successfully');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Microphone button
    if (micButton) {
        micButton.addEventListener('click', handleMicToggle);
    }

    // Send text button
    if (sendTextButton) {
        sendTextButton.addEventListener('click', (e) => {
            console.log('Send button clicked');
            e.preventDefault();
            handleSendText();
        });
        console.log('Send text button listener attached');
    } else {
        console.error('Send text button not found!');
    }

    // Enter key in chat input
    if (chatInput) {
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendText();
            }
        });
    }

    // Speech controls
    if (autoSpeakCheckbox) {
        autoSpeakCheckbox.addEventListener('change', (e) => {
            textToSpeech.setAutoSpeak(e.target.checked);
        });
    }

    if (speechRateSlider) {
        speechRateSlider.addEventListener('input', (e) => {
            const rate = parseFloat(e.target.value);
            textToSpeech.setSpeechRate(rate);
            if (speechRateValue) {
                speechRateValue.textContent = rate.toFixed(1) + 'x';
            }
        });
    }

    if (stopSpeechButton) {
        stopSpeechButton.addEventListener('click', () => {
            textToSpeech.stop();
        });
    }
}

/**
 * Setup voice recognition callbacks
 */
function setupVoiceCallbacks() {
    // Recording start
    voiceRecognition.onRecordingStart = () => {
        micButton.classList.add('recording');
        showRecordingIndicator();
        hideError();
        updateStatus('Recording...');
    };

    // Recording end
    voiceRecognition.onRecordingEnd = () => {
        micButton.classList.remove('recording');
        hideRecordingIndicator();
        
        const transcript = voiceRecognition.getTranscript();
        if (transcript) {
            // Auto-fill input and optionally send
            if (chatInput) {
                chatInput.value = transcript;
            }
            updateStatus('Recording complete');
            // Optionally auto-send after voice input
            // Uncomment the next line to auto-send:
            // handleSendText();
        } else {
            updateStatus('Ready');
        }
    };

    // Transcript update (interim results)
    voiceRecognition.onTranscriptUpdate = (transcript, isInterim) => {
        if (!isInterim && transcript) {
            // Update input with final transcript
            if (chatInput) {
                chatInput.value = transcript;
            }
        }
    };

    // Error handling
    voiceRecognition.onError = (errorMsg) => {
        showError(errorMsg);
        micButton.classList.remove('recording');
        hideRecordingIndicator();
        updateStatus('Error occurred');
    };

    // Status update
    voiceRecognition.updateStatus = (status) => {
        updateStatus(status);
    };
}

/**
 * Handle microphone toggle
 */
function handleMicToggle() {
    if (voiceRecognition.getRecordingState()) {
        // Stop recording
        voiceRecognition.stop();
    } else {
        // Start recording
        if (!voiceRecognition.getSupportedState()) {
            showError('Voice recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
            return;
        }

        // Request microphone permission
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(() => {
                voiceRecognition.start();
            })
            .catch((error) => {
                let errorMsg = 'Microphone access denied. ';
                if (error.name === 'NotAllowedError') {
                    errorMsg += 'Please allow microphone access in your browser settings.';
                } else if (error.name === 'NotFoundError') {
                    errorMsg += 'No microphone found. Please connect a microphone.';
                } else {
                    errorMsg += error.message;
                }
                showError(errorMsg);
            });
    }
}

/**
 * Setup text-to-speech callbacks
 */
function setupTextToSpeechCallbacks() {
    // Make textToSpeech globally available for chatbot
    window.textToSpeech = textToSpeech;
}

/**
 * Handle send text message
 */
function handleSendText() {
    const text = chatInput.value.trim();
    if (!text) {
        console.log('No text to send');
        return;
    }

    console.log('Sending message:', text);
    if (!chatbot) {
        console.error('Chatbot not initialized');
        showError('Chatbot not initialized. Please refresh the page.');
        return;
    }

    chatbot.processMessage(text);
    chatInput.value = '';
    updateStatus('Message sent');
}

/**
 * Show recording indicator
 */
function showRecordingIndicator() {
    if (recordingIndicator) {
        recordingIndicator.classList.remove('hidden');
    }
}

/**
 * Hide recording indicator
 */
function hideRecordingIndicator() {
    if (recordingIndicator) {
        recordingIndicator.classList.add('hidden');
    }
}

/**
 * Show error message
 */
function showError(message) {
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            hideError();
        }, 5000);
    }
}

/**
 * Hide error message
 */
function hideError() {
    if (errorMessage) {
        errorMessage.classList.add('hidden');
    }
}

/**
 * Update status text
 */
function updateStatus(text) {
    if (statusText) {
        statusText.textContent = text;
    }
}

/**
 * Update voice status
 */
function updateVoiceStatus() {
    // Status is now shown in the status bar
    if (voiceRecognition.getSupportedState()) {
        updateStatus('Ready');
    } else {
        updateStatus('Voice recognition unavailable');
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

/**
 * Test Ollama connection and update status
 */
async function testOllamaConnection() {
    if (chatbot && chatbot.ollamaEnabled) {
        const isConnected = await chatbot.testOllamaConnection();
        if (isConnected) {
            updateStatus('Ready - Ollama connected');
        } else {
            updateStatus('Ready - Using fallback responses');
            console.warn('Ollama is not running. Install and start Ollama for AI-powered responses.');
        }
    }
}

// Debug: Log initialization
console.log('App.js loaded');

