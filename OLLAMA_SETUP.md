# Ollama Setup Guide

Quick reference for setting up Ollama with the offline chatbot.

## Quick Start

1. **Install Ollama**: https://ollama.ai
2. **Download a model**:
   ```bash
   ollama pull llama2
   ```
3. **Start the chatbot** - it will automatically connect to Ollama!

## Configuration

Edit `app.js` (around line 61-66):

```javascript
const ollamaConfig = {
    ollamaEnabled: true,                    // Set false to disable
    ollamaUrl: 'http://localhost:11434',    // Default Ollama URL
    ollamaModel: 'llama2',                   // Your model name
    useFallback: true                       // Fallback if Ollama unavailable
};
```

## Popular Models

| Model | Size | Best For |
|-------|------|----------|
| `phi` | 1.6GB | Lightweight, fast |
| `llama2` | 3.8GB | General purpose (recommended) |
| `mistral` | 4.1GB | Better performance |
| `codellama` | 3.8GB | Coding questions |

## Commands

```bash
# List installed models
ollama list

# Download a model
ollama pull <model-name>

# Test Ollama is running
curl http://localhost:11434/api/tags
```

## Troubleshooting

**Status shows "Ollama Offline"?**
- Make sure Ollama is running
- Check: `ollama serve` in terminal
- Verify model is downloaded: `ollama list`

**Want to use a different model?**
- Change `ollamaModel` in `app.js`
- Make sure the model is downloaded: `ollama pull <model-name>`

**Disable Ollama?**
- Set `ollamaEnabled: false` in `app.js`
- App will use simple fallback responses

