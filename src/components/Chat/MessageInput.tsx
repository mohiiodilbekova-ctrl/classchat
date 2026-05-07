import React, { useState, useRef } from 'react';
import { SendHorizontal, Image as ImageIcon, Mic, X, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SUGGESTED_GIFS = [
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHU4YnZkNXFkOWZ4eG5qN3R4eG5qN3R4eG5qN3R4eG5qN3R4ZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7TKMGpxxR1vPCul2/giphy.gif",
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNGU4YnZkNXFkOWZ4eG5qN3R4eG5qN3R4eG5qN3R4eG5qN3R4ZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/26AHON4O1FpgjS40M/giphy.gif",
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHU4YnZkNXFkOWZ4eG5qN3R4eG5qN3R4eG5qN3R4eG5qN3R4ZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHFRbmaZtBRhXG/giphy.gif",
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHU4YnZkNXFkOWZ4eG5qN3R4eG5qN3R4eG5qN3R4eG5qN3R4ZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7bu0mcp3ibhm0mvC/giphy.gif"
];

interface InputProps {
  onSend: (text: string, type: 'text' | 'image' | 'voice' | 'gif', metadata?: any) => void;
}

export const MessageInput: React.FC<InputProps> = ({ onSend }) => {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showGifs, setShowGifs] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSend(text, 'text');
      setText('');
      setShowGifs(false);
    }
  };

  const handleGifClick = (url: string) => {
    onSend(url, 'gif');
    setShowGifs(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Faqat rasm yuborish mumkin!");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      onSend(base64String, 'image');
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          onSend(base64Audio, 'voice');
          stream.getTracks().forEach(track => track.stop());
        };
        reader.readAsDataURL(audioBlob);
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mikrofonga ruxsat berilmadi:", err);
      alert("Mikrofondan foydalanishga ruxsat bering!");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="px-4 py-4 sm:px-8 sm:pb-8 bg-white/5 border-t border-white/5 backdrop-blur-3xl relative">
      <AnimatePresence>
        {showGifs && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full left-4 right-4 glass rounded-3xl p-4 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-2xl"
          >
            {SUGGESTED_GIFS.map((url, i) => (
              <img 
                key={i} 
                src={url} 
                alt="GIF" 
                className="w-full h-24 object-cover rounded-xl cursor-pointer hover:scale-105 transition-all"
                onClick={() => handleGifClick(url)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-3 items-end">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*"
        />
        
        <div className="relative flex-1 group">
          <AnimatePresence>
            {isRecording && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute -top-12 left-0 right-0 flex items-center justify-center gap-2 bg-red-500/20 backdrop-blur-md py-2 px-4 rounded-full border border-red-500/30 text-red-400 text-xs font-bold"
              >
                <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                Ovoz yozilmoqda...
              </motion.div>
            )}
          </AnimatePresence>

          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            disabled={isRecording || isUploading}
            placeholder={isRecording ? "Ovoz yozilmoqda..." : "Xabar yozing..."}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-24 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-500 resize-none custom-scrollbar"
          />
          
          <div className="absolute right-2 bottom-2 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowGifs(!showGifs)}
              className={`p-2.5 rounded-xl transition-all ${showGifs ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-blue-400 hover:bg-white/10'}`}
              title="GIF yuborish"
            >
              <Sparkles size={20} />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="p-2.5 text-slate-400 hover:text-blue-400 hover:bg-white/10 rounded-xl transition-all"
              title="Rasm yuborish"
            >
              {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon size={20} />}
            </button>
            <button
              type="button"
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              className={`p-2.5 rounded-xl transition-all hidden sm:flex ${
                isRecording 
                ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' 
                : 'text-slate-400 hover:text-blue-400 hover:bg-white/10'
              }`}
              title="Ovozli xabar (bosib turing)"
            >
              <Mic size={20} />
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={!text.trim() || isRecording || isUploading}
          className={`
            aspect-square h-[52px] w-[52px] flex items-center justify-center rounded-2xl transition-all active:scale-90
            ${text.trim() 
              ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40 hover:bg-blue-500' 
              : 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5'
            }
          `}
        >
          <SendHorizontal size={24} className={text.trim() ? 'translate-x-0.5' : ''} />
        </button>
      </form>
    </div>
  );
};
