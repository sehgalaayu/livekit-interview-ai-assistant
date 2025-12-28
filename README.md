# LiveKit Interview AI Assistant

A complete voice AI interview assistant built with [LiveKit Agents](https://docs.livekit.io/agents) for Node.js. This project enables you to conduct automated technical interviews using AI-powered voice conversations.

## 🎯 Features

- **Voice AI Interview Assistant**: Conducts technical interviews on any topic (JavaScript, Python, React, etc.)
- **Progressive Questioning**: Asks 6-8 progressively challenging questions from fundamentals to advanced topics
- **Real-time Feedback**: Provides constructive feedback after each answer
- **Web Frontend**: Beautiful Next.js-based web interface for candidates to interact with the assistant
- **Embeddable Widget**: Can be embedded into any website as a popup or iframe
- **Background Noise Cancellation**: Built-in noise cancellation for clear audio
- **Multilingual Support**: Supports multiple languages with LiveKit's turn detector
- **Production Ready**: Includes Dockerfile and deployment configurations

## 📋 Prerequisites

- **Node.js** >= 22.0.0
- **pnpm** >= 10.0.0
- **LiveKit Cloud Account** ([Sign up here](https://cloud.livekit.io/))
- **LiveKit API Credentials** (URL, API Key, API Secret)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/sehgalaayu/livekit-interview-ai-assistant.git
cd livekit-interview-ai-assistant
```

### 2. Install Dependencies

```bash
# Install root dependencies
pnpm install

# Install frontend dependencies
cd agent-starter-embed
pnpm install
cd ..
```

### 3. Set Up Environment Variables

Copy the example environment file and fill in your LiveKit credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your LiveKit credentials:

```env
LIVEKIT_URL=https://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
INTERVIEW_TOPIC=JavaScript  # Optional: default interview topic
```

**Or use LiveKit CLI** (recommended):

```bash
# Install LiveKit CLI if you haven't
npm install -g @livekit/cli

# Authenticate with LiveKit Cloud
lk cloud auth

# Load environment variables automatically
lk app env -w -d .env.local
```

### 4. Download Required Models

Before your first run, download the required models:

```bash
pnpm run download-files
```

### 5. Run the Agent

Start the interview agent:

```bash
pnpm run dev
```

The agent will start and wait for connections. You should see output like:

```
Starting interview: JavaScript
```

### 6. Run the Frontend (Optional)

In a separate terminal, start the web frontend:

```bash
cd agent-starter-embed
pnpm run build-embed-popup-script  # Build the embed script
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to access the interview interface.

## 🎤 How to Use

### Starting an Interview

1. **Via Web Interface**: 
   - Open the frontend at `http://localhost:3000`
   - Select an interview topic (JavaScript, Python, React, etc.)
   - Click "Start Interview"
   - Allow microphone access when prompted

2. **Via API**:
   - The frontend makes a POST request to `/api/connection-details` with the interview topic
   - The agent automatically starts when a participant joins the room

### Interview Flow

The AI assistant will:
1. **Welcome** the candidate and explain the interview process
2. **Ask 6-8 questions** progressively increasing in difficulty:
   - Fundamental concepts
   - Intermediate topics
   - Advanced scenarios
3. **Provide feedback** after each answer
4. **Ask follow-up questions** when appropriate
5. **Summarize performance** at the end

### Configuring Interview Topics

You can set the interview topic in multiple ways:

1. **Environment Variable** (default for all interviews):
   ```env
   INTERVIEW_TOPIC=Python
   ```

2. **Room Metadata** (per-interview basis):
   - The frontend sends the topic in the room metadata
   - The agent reads it from `ctx.room.metadata`

3. **Frontend Configuration**:
   - Edit `agent-starter-embed/app-config.ts`:
   ```typescript
   export const APP_CONFIG_DEFAULTS: AppConfig = {
     interviewTopic: 'React', // Change default topic here
     // ... other config
   };
   ```

## 🏗️ Project Structure

```
livekit-interview-ai-assistant/
├── src/
│   └── agent.ts              # Main interview agent logic
├── agent-starter-embed/       # Next.js frontend application
│   ├── app/                   # Next.js app directory
│   │   ├── api/               # API routes (connection details)
│   │   └── (app)/             # Main app pages
│   ├── components/            # React components
│   │   ├── embed-iframe/      # Iframe embed components
│   │   ├── embed-popup/       # Popup embed components
│   │   └── livekit/           # LiveKit UI components
│   └── public/                # Static assets
├── .env.example               # Environment variables template
├── Dockerfile                 # Production Docker image
└── package.json              # Root package configuration
```

## 🔧 Configuration

### Agent Configuration

The interview agent uses the following AI models (configured in `src/agent.ts`):

- **Speech-to-Text**: `assemblyai/universal-streaming`
- **LLM**: `openai/gpt-4.1-mini`
- **Text-to-Speech**: `cartesia/sonic-3`

You can modify these in `src/agent.ts`:

```typescript
const session = new voice.AgentSession({
  stt: new inference.STT({
    model: 'your-stt-model',
  }),
  llm: new inference.LLM({
    model: 'your-llm-model',
  }),
  tts: new inference.TTS({
    model: 'your-tts-model',
  }),
  // ...
});
```

### Frontend Configuration

Edit `agent-starter-embed/app-config.ts` to customize:
- Default interview topic
- UI features (chat, video, screen share)
- Branding and colors

## 🚢 Deployment

### Deploying the Agent

The project includes a `Dockerfile` for production deployment:

```bash
# Build the Docker image
docker build -t interview-agent .

# Run the container
docker run -e LIVEKIT_URL=... -e LIVEKIT_API_KEY=... -e LIVEKIT_API_SECRET=... interview-agent
```

### Deploying to LiveKit Cloud

1. **Push your code** to a Git repository
2. **Create a new app** in LiveKit Cloud dashboard
3. **Connect your repository** and configure environment variables
4. **Deploy** - LiveKit Cloud will automatically build and deploy your agent

See the [LiveKit deployment guide](https://docs.livekit.io/agents/ops/deployment/) for more details.

### Deploying the Frontend

The frontend is a Next.js application that can be deployed to:

- **Vercel** (recommended for Next.js)
- **Netlify**
- **Any Node.js hosting** (Railway, Render, etc.)

Make sure to set the environment variables in your hosting platform:
- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`
- `NEXT_PUBLIC_CONN_DETAILS_ENDPOINT` (if using custom endpoint)

## 📚 Available Scripts

### Root Directory

- `pnpm run dev` - Start the agent in development mode
- `pnpm run build` - Build the TypeScript agent
- `pnpm run start` - Start the agent in production mode
- `pnpm run download-files` - Download required models (VAD, turn detector)
- `pnpm run test` - Run tests
- `pnpm run lint` - Lint code
- `pnpm run format` - Format code

### Frontend Directory (`agent-starter-embed/`)

- `pnpm dev` - Start Next.js dev server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm build-embed-popup-script` - Build the embeddable popup script

## 🧪 Testing

Test the agent locally:

```bash
# Run tests
pnpm run test

# Run in watch mode
pnpm run test:watch
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📖 Documentation

- [LiveKit Agents Documentation](https://docs.livekit.io/agents)
- [LiveKit Cloud](https://cloud.livekit.io/)
- [LiveKit JavaScript SDK](https://docs.livekit.io/client-sdk-js/)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [LiveKit Agents](https://docs.livekit.io/agents)
- Uses [LiveKit Cloud](https://cloud.livekit.io/) for infrastructure
- Frontend built with [Next.js](https://nextjs.org/) and [LiveKit Components](https://github.com/livekit/components-react)

## 💬 Support

For issues and questions:
- Open an issue on [GitHub](https://github.com/sehgalaayu/livekit-interview-ai-assistant/issues)
- Join the [LiveKit Community Slack](https://livekit.io/join-slack)

---

Made with ❤️ using LiveKit Agents
