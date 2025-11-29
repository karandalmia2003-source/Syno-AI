# Voice System Configuration Guide

## 🎤 Real-Time Voice System Setup

This guide will help you configure the voice system with your actual backend endpoints.

---

## 1. Backend Configuration

### Update VoiceContext.tsx

Open `/contexts/VoiceContext.tsx` and update these constants:

```typescript
// Line 24-26: Replace with your actual endpoints
const BACKEND_ENDPOINT = 'https://your-n8n-instance.com/webhook/voice_input';
const ELEVENLABS_API_KEY = 'your_elevenlabs_api_key_here';
const ELEVENLABS_VOICE_ID = 'your_voice_id_here';
```

### Your n8n Endpoint

Your n8n webhook should:
- Accept POST requests
- Expect JSON body: `{ "text": "user's spoken text" }`
- Return JSON: `{ "reply": "Syno's response" }`

Example n8n workflow:
1. Webhook Trigger (POST)
2. Process the text input
3. Generate response (ChatGPT, Gemini, etc.)
4. Return JSON response

---

## 2. Speech-to-Text Integration

### Option A: OpenAI Whisper API

Update `processAudioFile()` function in VoiceContext.tsx:

```typescript
const processAudioFile = async (uri: string) => {
  try {
    setIsProcessing(true);
    
    // Read audio file
    const formData = new FormData();
    formData.append('file', {
      uri,
      type: 'audio/m4a',
      name: 'recording.m4a',
    });
    formData.append('model', 'whisper-1');
    
    // Send to Whisper API
    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer YOUR_OPENAI_API_KEY`,
      },
      body: formData,
    });
    
    const data = await response.json();
    const transcript = data.text;
    
    setTranscript(transcript);
    await sendToBackend(transcript);
    
  } catch (error) {
    console.error('Transcription failed:', error);
    setIsProcessing(false);
  }
};
```

### Option B: Google Gemini Speech-to-Text

```typescript
const processAudioFile = async (uri: string) => {
  try {
    setIsProcessing(true);
    
    // Convert audio to base64
    const base64Audio = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // Send to Gemini
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR_API_KEY`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              inlineData: {
                mimeType: 'audio/m4a',
                data: base64Audio,
              }
            }]
          }]
        }),
      }
    );
    
    const data = await response.json();
    const transcript = data.candidates[0].content.parts[0].text;
    
    setTranscript(transcript);
    await sendToBackend(transcript);
    
  } catch (error) {
    console.error('Transcription failed:', error);
    setIsProcessing(false);
  }
};
```

---

## 3. ElevenLabs Text-to-Speech

### Get Your API Key

1. Sign up at https://elevenlabs.io
2. Go to Profile → API Keys
3. Copy your API key

### Get Voice ID

1. Go to Voice Lab
2. Select or create a voice
3. Copy the Voice ID

### Update Configuration

In VoiceContext.tsx, update:

```typescript
const ELEVENLABS_API_KEY = 'sk_xxxxxxxxxxxxx'; // Your actual key
const ELEVENLABS_VOICE_ID = 'voice_id_here';   // Your voice ID
```

### Enable ElevenLabs

Uncomment line in `speakReply()`:

```typescript
const speakReply = async (text: string) => {
  try {
    // Comment out Expo Speech for production
    // Speech.speak(text, { ... });
    
    // Uncomment this line:
    await speakWithElevenLabs(text);
    
  } catch (error) {
    console.error('Failed to speak reply:', error);
  }
};
```

---

## 4. Real-Time Streaming (Advanced)

For true real-time streaming, you'll need WebSocket connections:

### Whisper Streaming

```typescript
// Use a WebSocket library
import { io } from 'socket.io-client';

const socket = io('wss://your-whisper-server.com');

// Send audio chunks
socket.emit('audio-chunk', audioData);

// Receive partial transcripts
socket.on('partial-transcript', (text) => {
  setTranscript(prev => prev + ' ' + text);
});

// Receive final transcript
socket.on('final-transcript', (text) => {
  setTranscript(text);
  sendToBackend(text);
});
```

### ElevenLabs WebSocket Streaming

```typescript
const streamElevenLabs = async (text: string) => {
  const ws = new WebSocket(
    `wss://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}/stream-input?model_id=eleven_monolingual_v1`
  );
  
  ws.onopen = () => {
    ws.send(JSON.stringify({
      text,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.5,
      },
      xi_api_key: ELEVENLABS_API_KEY,
    }));
  };
  
  ws.onmessage = async (event) => {
    const data = JSON.parse(event.data);
    if (data.audio) {
      // Play audio chunk
      await playAudioChunk(data.audio);
    }
  };
};
```

---

## 5. Testing

### Test with Simulator

1. **iOS**: Xcode Simulator doesn't support microphone
   - Use a physical device
   
2. **Android**: Emulator supports microphone
   - Enable in AVD settings

### Test Flow

1. Tap mic button → Should start recording
2. Speak → Should show "Listening..."
3. Tap again → Should stop and process
4. Wait → Should show transcript
5. Wait → Should show reply and speak it

---

## 6. Production Checklist

- [ ] Replace all API keys with environment variables
- [ ] Set up proper error handling
- [ ] Add retry logic for network failures
- [ ] Implement audio quality checks
- [ ] Add usage analytics
- [ ] Test on both iOS and Android
- [ ] Test with poor network conditions
- [ ] Implement rate limiting
- [ ] Add user feedback for errors
- [ ] Test background audio handling

---

## 7. Environment Variables

Create `.env` file:

```env
OPENAI_API_KEY=sk_xxxxx
ELEVENLABS_API_KEY=sk_xxxxx
ELEVENLABS_VOICE_ID=voice_xxxxx
N8N_WEBHOOK_URL=https://your-n8n.com/webhook/voice_input
```

Install dotenv:
```bash
npm install react-native-dotenv
```

Use in code:
```typescript
import { OPENAI_API_KEY, ELEVENLABS_API_KEY } from '@env';
```

---

## 8. Troubleshooting

### Microphone Permission Denied
- Check app.json has microphone permissions
- Rebuild app after adding permissions
- Check device settings

### No Audio Playback
- Check Audio.setAudioModeAsync() settings
- Ensure device volume is up
- Check for other apps using audio

### Transcription Fails
- Check audio file format
- Verify API key is correct
- Check network connection
- Verify audio file size limits

### Backend Not Responding
- Check n8n webhook is active
- Verify endpoint URL is correct
- Check request/response format
- Look at n8n execution logs

---

## 9. Current Implementation Status

✅ **Implemented:**
- VoiceContext with state management
- Audio recording with Expo Audio
- VoiceConsole UI with animations
- Basic transcription flow
- Backend integration structure
- Text-to-Speech with Expo Speech
- ElevenLabs integration (ready to enable)

⚠️ **Needs Configuration:**
- Your n8n webhook endpoint
- OpenAI or Gemini API key
- ElevenLabs API key and Voice ID

🔄 **Optional Enhancements:**
- Real-time streaming transcription
- WebSocket connections
- Voice activity detection
- Background audio handling
- Offline mode support

---

## Support

For issues or questions:
1. Check the console logs
2. Verify all API keys are correct
3. Test each component separately
4. Check network requests in debugger
