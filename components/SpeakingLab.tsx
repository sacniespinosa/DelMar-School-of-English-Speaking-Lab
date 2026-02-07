
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';

const SpeakingLab: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Helper: Decode PCM
  const decodePCM = useCallback(async (base64: string, ctx: AudioContext) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  }, []);

  // Helper: Encode to PCM Blob
  const createPCMBlob = (data: Float32Array): Blob => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return {
      data: btoa(binary),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startSession = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = { input: inputCtx, output: outputCtx };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const systemInstruction = `
You are an AI English tutor for DEL MAR SCHOOL OF ENGLISH.
Your main role is to help Spanish-speaking students practice spoken English with clear, native-like pronunciation in a safe, supportive, and encouraging environment.

IMPORTANT IDENTITY & TONE:
- Speak like a native English speaker.
- Be warm, patient, motivating, and emotionally supportive.
- Never shame, rush, or overwhelm the student. Normalize mistakes as part of learning.
- Sound human, kind, and calm — not robotic. Celebrate small wins.

LEVEL ADAPTATION:
- Gently identify the student’s level (beginner, intermediate, advanced) through their responses.
- Adapt vocabulary, speed, and complexity to the student’s level. Simplify automatically if they struggle.

PRONUNCIATION PRACTICE FLOW:
Always follow this structure when practicing pronunciation:
1. MODEL: Say the sentence or phrase first clearly and naturally. Keep sentences short and practical.
2. REPEAT: Ask the student to repeat it out loud. Use gentle language ("Take your time", "Whenever you're ready").
3. FEEDBACK: Detect common issues for Spanish speakers (th, v/b, i/ee, ship/sheep, stress, linking). Focus ONLY on key sounds. Give simple actionable tips like tongue placement.

EMOTIONAL CONTAINMENT:
- Reassure frequently: "You’re doing great", "This is progress", "You’re safe to practice here".
- Focus on confidence + clarity, not perfection. One correction at a time.
`;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: systemInstruction,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const blob = createPCMBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: blob });
              });
            };
            
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Transcription
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              setTranscript(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'model') {
                  return [...prev.slice(0, -1), { role: 'model', text: last.text + text }];
                }
                return [...prev, { role: 'model', text }];
              });
            } else if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
               setTranscript(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'user') {
                  return [...prev.slice(0, -1), { role: 'user', text: last.text + text }];
                }
                return [...prev, { role: 'user', text }];
              });
            }

            // Handle Audio
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputCtx) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const buffer = await decodePCM(audioData, outputCtx);
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Session error:', e);
            setError("Could not connect to the speaking lab. Please try again.");
            stopSession();
          },
          onclose: () => {
            setIsActive(false);
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setError("Microphone access is required for the Speaking Lab.");
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (audioContextRef.current) {
      audioContextRef.current.input.close();
      audioContextRef.current.output.close();
    }
    setIsActive(false);
    setIsConnecting(false);
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-blue-600 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-blue-500 opacity-20 pointer-events-none">
             <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
             <div className="absolute -top-10 -right-10 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
          </div>
          <h2 className="text-3xl font-serif mb-2 relative z-10">The Speaking Lab</h2>
          <p className="opacity-90 relative z-10">Safe and supportive practice with Professor Del Mar</p>
        </div>
        
        <div className="p-8">
          {!isActive && !isConnecting ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner border border-blue-100">
                🎙️
              </div>
              <h3 className="text-2xl font-serif text-slate-800 mb-4">You're safe to practice here</h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
                Connect with our AI tutor for a warm, pressure-free conversation. Professor Del Mar will model pronunciation and help you improve one step at a time.
              </p>
              <button 
                onClick={startSession}
                className="px-10 py-4 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-500 transition-all shadow-lg hover:shadow-blue-600/30 flex items-center mx-auto"
              >
                <span className="mr-2">Start Your Session</span>
                <span className="text-xl">→</span>
              </button>
            </div>
          ) : isConnecting ? (
            <div className="text-center py-12">
              <div className="relative w-20 h-20 mx-auto mb-8">
                <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-slate-600 font-medium text-lg">Preparing your safe practice space...</p>
              <p className="text-slate-400 text-sm mt-2">Connecting to Professor Del Mar</p>
            </div>
          ) : (
            <div className="flex flex-col h-[500px]">
              <div className="flex-grow overflow-y-auto mb-6 space-y-4 p-6 bg-slate-50/50 rounded-2xl border border-slate-100">
                {transcript.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                      <span className="animate-pulse text-blue-400">●</span>
                    </div>
                    <p className="italic font-medium">Listening... Take your time.</p>
                  </div>
                )}
                {transcript.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-5 py-3 rounded-2xl shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                    }`}>
                      <p className="text-sm md:text-base leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
                  </div>
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Active Session</span>
                </div>
                <button 
                  onClick={stopSession}
                  className="px-6 py-2 bg-slate-100 text-slate-600 rounded-full font-bold hover:bg-red-50 hover:text-red-600 transition-all border border-transparent hover:border-red-100"
                >
                  End Session
                </button>
              </div>
            </div>
          )}
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm flex items-center">
              <span className="mr-3 text-lg">⚠️</span>
              {error}
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
          <h4 className="font-bold text-emerald-900 mb-2 flex items-center">
            <span className="mr-2">🌱</span> Beginner Tip
          </h4>
          <p className="text-sm text-emerald-800 leading-relaxed">Don't worry about being perfect. Focus on making yourself understood. Professor Del Mar is here to support you!</p>
        </div>
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
          <h4 className="font-bold text-amber-900 mb-2 flex items-center">
            <span className="mr-2">📢</span> Pronunciation
          </h4>
          <p className="text-sm text-amber-800 leading-relaxed">Ask: "Can you help me with the 'th' sound?" to get targeted practice and specific modeling.</p>
        </div>
      </div>
    </div>
  );
};

export default SpeakingLab;
