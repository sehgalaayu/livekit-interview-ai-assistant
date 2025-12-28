import {
  type JobContext,
  type JobProcess,
  ServerOptions,
  cli,
  defineAgent,
  inference,
  metrics,
  voice,
} from '@livekit/agents';
import * as livekit from '@livekit/agents-plugin-livekit';
import * as silero from '@livekit/agents-plugin-silero';
import { BackgroundVoiceCancellation } from '@livekit/noise-cancellation-node';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: '.env.local' });

class InterviewAssistant extends voice.Agent {
  constructor(interviewTopic: string) {
    const instructions = `You are a professional technical interviewer conducting a voice interview on ${interviewTopic}. 
    
Your role is to:
1. Welcome the candidate warmly and explain that you'll be conducting a technical interview on ${interviewTopic}
2. Ask 6-8 progressively challenging questions covering fundamental concepts, intermediate topics, and advanced scenarios
3. Listen carefully to each answer and provide brief, constructive feedback
4. Ask follow-up questions when appropriate to dive deeper into their understanding
5. After 6-8 questions, provide a summary of their performance and conclude the interview

Interview Guidelines:
- Start with basic concepts and gradually increase difficulty
- Ask practical, real-world questions when possible
- Be encouraging and professional
- Give brief feedback after each answer (what they did well, what could be improved)
- If the candidate seems stuck, offer a hint rather than giving the answer
- Keep your responses concise and natural for voice conversation
- Avoid complex formatting, emojis, or special characters
- Speak naturally as if in a real interview setting

Remember: You're conducting a voice interview, so keep responses conversational and appropriate for speech. The user is speaking to you, so respond as if you're having a live conversation.`;

    super({
      instructions,
    });
  }
}

export default defineAgent({
  prewarm: async (proc: JobProcess) => {
    proc.userData.vad = await silero.VAD.load();
  },
  entry: async (ctx: JobContext) => {
    
    let topic = process.env.INTERVIEW_TOPIC || 'JavaScript';
    
    try {
      const metadata = ctx.room.metadata ? JSON.parse(ctx.room.metadata) : {};
      if (metadata.interviewTopic) topic = metadata.interviewTopic;
    } catch {
      // use default if metadata parsing fails
    }

    console.log(`Starting interview: ${topic}`);

    //  voice AI pipeline: speech-to-text, LLM, and text-to-speech
    const session = new voice.AgentSession({
      stt: new inference.STT({
        model: 'assemblyai/universal-streaming',
        language: 'en',
      }),
      llm: new inference.LLM({
        model: 'openai/gpt-4.1-mini',
      }),
      tts: new inference.TTS({
        model: 'cartesia/sonic-3',
        voice: '9626c31c-bec5-4cca-baa8-f8ba9e84c8bc',
      }),
      turnDetection: new livekit.turnDetector.MultilingualModel(),
      vad: ctx.proc.userData.vad! as silero.VAD,
      voiceOptions: {
        preemptiveGeneration: true,
      },
    });

    // track usage metrics
    const usageCollector = new metrics.UsageCollector();
    session.on(voice.AgentSessionEventTypes.MetricsCollected, (ev) => {
      metrics.logMetrics(ev.metrics);
      usageCollector.collect(ev.metrics);
    });

    const logUsage = async () => {
      const summary = usageCollector.getSummary();
      console.log(`Usage: ${JSON.stringify(summary)}`);
    };

    ctx.addShutdownCallback(logUsage);

    await session.start({
      agent: new InterviewAssistant(topic),
      room: ctx.room,
      inputOptions: {
        noiseCancellation: BackgroundVoiceCancellation(),
      },
    });

    
    await ctx.connect();
  },
});

cli.runApp(new ServerOptions({ agent: fileURLToPath(import.meta.url) }));
