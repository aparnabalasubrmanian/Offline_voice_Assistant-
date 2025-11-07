/**
 * Chatbot Module
 * Handles message display and chatbot interactions
 * Supports Ollama for local LLM responses
 */

class Chatbot {
    constructor(config = {}) {
        this.messages = [];
        this.chatContainer = null;
        this.conversationHistory = [];
        this.responses = this.initializeResponses();
        
        // Ollama configuration
        this.useOllama = config.ollamaEnabled !== false; // Default: true
        this.ollamaEnabled = config.ollamaEnabled !== false;
        this.ollamaUrl = config.ollamaUrl || 'http://localhost:11434';
        this.ollamaModel = config.ollamaModel || 'llama2'; // Default model
        this.useFallback = config.useFallback !== false; // Use fallback if Ollama fails
        
        this.systemPrompt = `You are a helpful, friendly, and knowledgeable AI assistant with voice capabilities. 
You provide clear, concise, and informative responses. 
Be conversational and engaging. 
Keep responses relatively short (2–4 sentences) unless asked for detailed explanations.`;
    }

    /**
     * Initialize response templates
     */
    initializeResponses() {
        return {
            greetings: ["Hello! How can I help you today?", "Hi there!", "Hey! Nice to see you!"],
            farewell: ["Goodbye! Take care!", "See you later 👋", "Bye! Have a great day!"],
            thanks: ["You're welcome!", "My pleasure!", "Anytime!"],
            default: ["That's interesting! Tell me more.", "Hmm, can you elaborate?", "I'm here to help — what would you like to know?"]
        };
    }

    /**
     * Initialize chatbot
     */
    init(containerId) {
        this.chatContainer = document.getElementById(containerId);
        if (!this.chatContainer) {
            console.error('Chat container not found');
            return;
        }
    }

    /**
     * Add a message to the chat
     */
    addMessage(text, isUser = false) {
        if (!this.chatContainer) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textP = document.createElement('p');
        textP.textContent = text;
        
        contentDiv.appendChild(textP);
        
        // Add speaker button for bot messages
        if (!isUser) {
            const speakBtn = document.createElement('button');
            speakBtn.className = 'speak-btn';
            speakBtn.setAttribute('aria-label', 'Speak message');
            speakBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                </svg>
            `;
            speakBtn.addEventListener('click', () => {
                this.speakMessage(text);
            });
            contentDiv.appendChild(speakBtn);
        }
        
        messageDiv.appendChild(contentDiv);
        this.chatContainer.appendChild(messageDiv);

        // Store message
        this.messages.push({ text, isUser, timestamp: Date.now() });

        // Scroll to bottom
        this.scrollToBottom();

        return messageDiv;
    }

    /**
     * Speak a message using text-to-speech
     */
    speakMessage(text) {
        if (window.textToSpeech) {
            window.textToSpeech.speak(text);
        }
    }

    /**
     * Process user message and generate response
     * ✅ Hybrid Response Handling: Instant for small-talk, Ollama for complex queries
     */
    async processMessage(userMessage) {
        console.log('Processing message:', userMessage);
        
        if (!this.chatContainer) {
            console.error('Chat container not initialized');
            return;
        }

        if (!userMessage || userMessage.trim() === '') {
            this.addMessage("Please say or type something!", false);
            return;
        }

        // Add user message
        this.addMessage(userMessage, true);

        const lowerMsg = userMessage.toLowerCase();

        // 1️⃣ Instant small talk responses (no AI delay)
        if (this.isSmallTalk(lowerMsg)) {
            console.log("💬 Instant small-talk response triggered");
            const response = this.getSmallTalkResponse(lowerMsg);
            this.addMessage(response, false);
            
            // Auto-speak if enabled
            if (window.textToSpeech && window.textToSpeech.getAutoSpeak()) {
                this.speakMessage(response);
            }
            return;
        }

        // 2️⃣ Real-time Ollama or fallback response
        const loadingMessage = this.addMessage('Thinking...', false);
        loadingMessage.classList.add('loading');

        try {
            let response;
            
            if (this.useOllama && await this.isOllamaAvailable()) {
                console.log("🤖 Using Ollama AI for response...");
                response = await this.callOllama(userMessage);
            } else {
                console.log("📝 Using local pattern matching fallback");
                response = this.generateFallbackResponse(userMessage);
            }
            
            // Remove loading message and add actual response
            loadingMessage.remove();
            this.addMessage(response, false);
            
            // Auto-speak if enabled
            if (window.textToSpeech && window.textToSpeech.getAutoSpeak()) {
                this.speakMessage(response);
            }
            
            console.log('Response generated:', response);
        } catch (error) {
            console.warn("⚠️ Ollama error, fallback to local:", error.message);
            loadingMessage.remove();
            const fallbackResponse = this.generateFallbackResponse(userMessage);
            this.addMessage(fallbackResponse, false);
        }
    }

    /**
     * Detect small-talk queries
     */
    isSmallTalk(message) {
        const patterns = [
            'hi', 'hello', 'hey', 'how are you', 'good morning', 'good afternoon', 'good evening',
            'thanks', 'thank you', 'bye', 'goodbye', 'see you', 'what\'s up', 'whats up', 'yo'
        ];
        return patterns.some(p => message.includes(p));
    }

    /**
     * Generate friendly instant responses for small-talk
     */
    getSmallTalkResponse(message) {
        const msg = message.toLowerCase();

        if (msg.includes('how are you')) {
            const replies = [
                "I'm doing great, thanks for asking! How about you?",
                "Feeling fantastic and ready to chat with you!",
                "I'm all good — always happy to talk 😊"
            ];
            return replies[Math.floor(Math.random() * replies.length)];
        }
        if (msg.includes('bye') || msg.includes('goodbye') || msg.includes('see you')) {
            const replies = [
                "Goodbye! Talk to you soon 👋",
                "See you later — take care!",
                "Bye for now! Have a lovely day!"
            ];
            return replies[Math.floor(Math.random() * replies.length)];
        }
        if (msg.includes('thank')) {
            const replies = [
                "You're very welcome!",
                "No problem at all — happy to help!",
                "Anytime! 😊"
            ];
            return replies[Math.floor(Math.random() * replies.length)];
        }
        if (msg.includes('good morning') || msg.includes('good evening') || msg.includes('good afternoon')) {
            const replies = [
                "Good day to you! How's everything going?",
                "Hope you're having a pleasant time!",
                "Wishing you a great day ahead!"
            ];
            return replies[Math.floor(Math.random() * replies.length)];
        }

        // Default greeting-style instant response
        const defaultReplies = ["Hi there!", "Hey!", "Hello!", "Hi, nice to see you!"];
        return defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
    }

    /**
     * Call Ollama API for response
     */
    async callOllama(userMessage) {
        const apiUrl = `${this.ollamaUrl}/api/generate`;
        
        // Build conversation context from recent messages
        const context = this.buildContext();
        
        const requestBody = {
            model: this.ollamaModel,
            prompt: this.systemPrompt + '\n\n' + context + userMessage,
            stream: false
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (data.response) {
                return data.response.trim();
            } else {
                throw new Error('No response from Ollama');
            }
        } catch (error) {
            // Check if it's a connection error
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                throw new Error('Cannot connect to Ollama. Make sure Ollama is running on ' + this.ollamaUrl);
            }
            throw error;
        }
    }

    /**
     * Build conversation context for Ollama
     */
    buildContext() {
        // Get last 5 messages for context (excluding the current one being processed)
        // Filter out loading messages
        const recentMessages = this.messages
            .filter(msg => msg.text !== 'Thinking...')
            .slice(-5);
        
        if (recentMessages.length === 0) {
            return 'User: ';
        }
        
        let context = '';
        
        recentMessages.forEach(msg => {
            if (msg.isUser) {
                context += `User: ${msg.text}\n`;
            } else {
                context += `Assistant: ${msg.text}\n`;
            }
        });
        
        context += 'User: ';
        return context;
    }

    /**
     * Check if Ollama is available
     */
    async isOllamaAvailable() {
        try {
            const response = await fetch(`${this.ollamaUrl}/api/tags`, {
                method: 'GET'
            });
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    /**
     * Toggle AI mode
     */
    toggleAIMode(useAI) {
        this.useOllama = useAI;
        this.ollamaEnabled = useAI;
        console.log(useAI ? "🤖 Switched to AI mode" : "💬 Switched to local mode");
    }

    /**
     * Check if AI mode is available
     */
    isAIModeAvailable() {
        return this.useOllama && this.ollamaEnabled;
    }

    /**
     * Pattern-matching fallback responses (non-AI)
     */
    generateFallbackResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase().trim();

        if (this.matchesPattern(lowerMessage, ['hello', 'hi', 'hey'])) {
            return this.getRandomResponse('greetings');
        }
        if (this.matchesPattern(lowerMessage, ['bye', 'goodbye'])) {
            return this.getRandomResponse('farewell');
        }
        if (this.matchesPattern(lowerMessage, ['thank', 'thanks'])) {
            return this.getRandomResponse('thanks');
        }
        if (lowerMessage.includes('time')) {
            return `The current time is ${new Date().toLocaleTimeString()}.`;
        }
        if (lowerMessage.includes('date')) {
            return `Today's date is ${new Date().toLocaleDateString()}.`;
        }
        if (lowerMessage.includes('weather')) {
            return 'I don\'t have access to weather data in offline mode. You can check your local weather app!';
        }
        if (lowerMessage.includes('help')) {
            return 'I\'m here to help! You can ask me questions using voice or text. Try asking about time, date, or just have a conversation!';
        }
        
        return this.getRandomResponse('default');
    }

    /**
     * Check if message matches any pattern
     */
    matchesPattern(message, patterns) {
        return patterns.some(p => message.includes(p));
    }

    /**
     * Get random response from category
     */
    getRandomResponse(category) {
        const responses = this.responses[category] || this.responses.default;
        return responses[Math.floor(Math.random() * responses.length)];
    }

    /**
     * Test Ollama connection
     */
    async testOllamaConnection() {
        try {
            const response = await fetch(`${this.ollamaUrl}/api/tags`, {
                method: 'GET'
            });
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    /**
     * Set Ollama configuration
     */
    setOllamaConfig(config) {
        if (config.url) this.ollamaUrl = config.url;
        if (config.model) this.ollamaModel = config.model;
        if (config.enabled !== undefined) this.ollamaEnabled = config.enabled;
        if (config.useFallback !== undefined) this.useFallback = config.useFallback;
    }

    /**
     * Scroll chat to bottom
     */
    scrollToBottom() {
        if (this.chatContainer) {
            this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
        }
    }

    /**
     * Clear chat history
     */
    clearChat() {
        if (this.chatContainer) {
            this.chatContainer.innerHTML = '';
        }
        this.messages = [];
    }

    /**
     * Get chat history
     */
    getHistory() {
        return this.messages;
    }

    /**
     * Clear chat history (but keep system messages)
     */
    clearHistory() {
        this.messages = [];
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Chatbot;
}

// Log initialization
console.log("✅ Hybrid Chatbot Ready: Instant small-talk + Ollama AI combined");


