
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Bot, ExternalLink, Globe, Loader2, Phone, PhoneOff, Send, Sparkles, User } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';

// Audio Utilities
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  sources?: { title: string; uri: string }[];
}

const GeminiAI: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: "Hello! I am Zenith AI, now powered by Google Search. Ask me anything about current events or the web!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const audioContextInRef = useRef<AudioContext | null>(null);
  const audioContextOutRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userText,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction: "You are Zenith AI, a helpful operating system assistant. You have access to Google Search. Always provide source links if you use search grounding."
        }
      });
      
      const aiResponse = response.text || "I'm sorry, I couldn't generate a response.";
      
      // Extract grounding sources
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources = groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || 'Source',
        uri: chunk.web?.uri
      })).filter((s: any) => s.uri);

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: aiResponse,
        sources: sources && sources.length > 0 ? sources : undefined
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Connection error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const endCall = useCallback(() => {
    setIsCalling(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (processorRef.current) processorRef.current.disconnect();
    if (audioContextInRef.current) audioContextInRef.current.close().catch(() => {});
    if (audioContextOutRef.current) audioContextOutRef.current.close().catch(() => {});
    if (sessionRef.current) sessionRef.current.close();
    activeSourcesRef.current.forEach(s => { try { s.stop(); } catch (e) {} });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const startCall = async () => {
    try {
      setIsCalling(true);
      setCallDuration(0);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Direct instantiation from window to avoid 'Illegal constructor' errors caused by aliasing native classes
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) {
        throw new Error("Web Audio API not supported");
      }
      
      audioContextInRef.current = new AudioCtx({ sampleRate: 16000 });
      audioContextOutRef.current = new AudioCtx({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
        },
        callbacks: {
          onopen: () => {
            if (!audioContextInRef.current) return;
            const source = audioContextInRef.current.createMediaStreamSource(stream);
            const processor = audioContextInRef.current.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const base64 = encodeBase64(new Uint8Array(int16.buffer));
              sessionPromise.then(session => session.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } }));
            };
            source.connect(processor);
            processor.connect(audioContextInRef.current.destination);
            timerRef.current = window.setInterval(() => setCallDuration(prev => prev + 1), 1000);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextOutRef.current) {
              const ctx = audioContextOutRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              activeSourcesRef.current.add(source);
              source.onended = () => activeSourcesRef.current.delete(source);
            }
          },
          onclose: () => endCall(),
          onerror: () => endCall(),
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      endCall();
    }
  };

  const formatDuration = (s: number) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#0c0c0c] relative">
      <div className="p-4 bg-purple-600 text-white flex items-center justify-between shadow-lg z-10">
        <div className="flex items-center gap-3">
          <Sparkles size={20} />
          <h2 className="font-bold tracking-tight uppercase italic text-sm">Zenith Intelligence</h2>
        </div>
        <div className="flex items-center gap-2">
           <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-full text-[10px] font-bold">
             <Globe size={10} /> Grounded
           </div>
           <button 
            onClick={isCalling ? endCall : startCall}
            className={`p-2 rounded-full transition-all ${isCalling ? 'bg-red-500 animate-pulse' : 'bg-white/20 hover:bg-white/30'}`}
          >
            {isCalling ? <PhoneOff size={18} /> : <Phone size={18} />}
          </button>
        </div>
      </div>

      {isCalling && (
        <div className="absolute inset-0 z-50 bg-[#0c0c0c]/95 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
          <div className="w-32 h-32 bg-purple-600 rounded-full flex items-center justify-center relative shadow-[0_0_50px_rgba(147,51,234,0.5)] mb-8">
            <Bot size={64} className="text-white" />
          </div>
          <h3 className="text-2xl font-black text-white tracking-widest mb-1 uppercase italic">Zenith AI</h3>
          <p className="text-purple-400 font-mono text-lg mb-12">{formatDuration(callDuration)}</p>
          <button onClick={endCall} className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white shadow-2xl active:scale-90 transition-all"><PhoneOff size={28} /></button>
        </div>
      )}
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[85%] flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${m.role === 'user' ? 'bg-blue-600' : 'bg-purple-600'} text-white`}>
                {m.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              <div className="flex flex-col gap-2">
                <div className={`p-4 rounded-[24px] text-sm leading-relaxed ${
                  m.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-500/20' 
                  : 'bg-white dark:bg-white/5 border dark:border-white/10 dark:text-gray-200 shadow-xl rounded-tl-none'
                }`}>
                  {m.text}
                </div>
                {m.sources && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {m.sources.map((s, idx) => (
                      <a 
                        key={idx} 
                        href={s.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1 bg-white/50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 border dark:border-white/10 rounded-full text-[10px] font-bold text-blue-500 transition-all"
                      >
                        <ExternalLink size={10} /> {s.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-lg"><Bot size={18} /></div>
              <div className="p-4 bg-white/50 dark:bg-white/5 border dark:border-white/10 rounded-[24px] rounded-tl-none flex items-center gap-3">
                <Loader2 className="animate-spin text-purple-600" size={16} />
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Grounded Search...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white dark:bg-black/20 border-t dark:border-white/10">
        <div className="relative group">
          <input
            type="text"
            className="w-full bg-slate-100 dark:bg-white/5 border border-transparent focus:border-purple-500/30 rounded-full py-4 px-6 pr-14 text-sm outline-none transition-all dark:text-white"
            placeholder="Search with Google-powered AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center hover:bg-purple-700 disabled:opacity-50 transition-all shadow-lg"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiAI;
