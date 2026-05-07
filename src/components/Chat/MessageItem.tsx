import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trash2, ShieldCheck, Play, Pause, ImageIcon, Music } from 'lucide-react';

interface MessageProps {
  message: {
    id: string;
    text: string;
    type?: 'text' | 'image' | 'voice';
    senderName: string;
    senderPhoto: string;
    isAdminMessage?: boolean;
    createdAt?: any;
    senderId: string;
    isDeleted?: boolean;
    deletedByNames?: string;
  };
  isOwn: boolean;
  onDelete?: () => void;
  showAvatar: boolean;
  isAdmin: boolean;
}

export const MessageItem: React.FC<MessageProps> = ({ message, isOwn, onDelete, showAvatar, isAdmin }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const time = message.createdAt?.toDate?.() || new Date();
  const timeString = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const isDeleted = !!message.isDeleted;

  if (isDeleted && !isAdmin) {
    return (
      <motion.div 
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex ${isOwn ? 'flex-row-reverse' : 'flex-row'} items-center gap-3 w-full mb-4 px-2`}
      >
        <div className={`
          px-4 py-2 rounded-2xl text-[11px] font-medium italic border bg-red-500/5 text-red-500/60 border-red-500/10 shadow-sm
          ${isOwn ? 'rounded-br-none' : 'rounded-tl-none'}
        `}>
          Xabar o'chirildi {message.deletedByNames && <span className="not-italic opacity-40 ml-2 font-bold">— {message.deletedByNames} tomonidan</span>}
        </div>
      </motion.div>
    );
  }

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const handleEnded = () => setIsPlaying(false);
      audio.addEventListener('ended', handleEnded);
      return () => audio.removeEventListener('ended', handleEnded);
    }
  }, []);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'} items-end group relative ${isDeleted ? 'opacity-40 grayscale' : ''}`}
    >
      {/* Avatar */}
      <div className={`w-9 h-9 flex-shrink-0 mb-1 sticky bottom-6 ${!showAvatar && 'invisible'}`}>
        {message.senderPhoto ? (
          <img 
            src={message.senderPhoto} 
            alt={message.senderName} 
            className="w-full h-full rounded-xl object-cover ring-2 ring-white/10"
          />
        ) : (
          <div className="w-full h-full rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-xs">
            {message.senderName?.charAt(0) || 'O'}
          </div>
        )}
      </div>

      {/* Bubble container */}
      <div className={`flex flex-col max-w-[85%] sm:max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {showAvatar && (
          <span className="text-[10px] font-black text-slate-500 mb-1 px-1 flex items-center flex-wrap gap-1 uppercase tracking-widest">
            {message.senderName}
            {message.isAdminMessage && <ShieldCheck size={12} className="text-blue-400" />}
          </span>
        )}
        
        <motion.div 
          whileHover={{ scale: 1.01 }}
          className="relative group/bubble flex items-center gap-2"
        >
          {((isOwn && !isDeleted) || isAdmin) && onDelete && (
            <button 
              onClick={onDelete} 
              className="p-2 opacity-0 sm:opacity-0 group-hover/bubble:opacity-100 text-slate-500 hover:text-red-400 transition-all rounded-xl hover:bg-white/5 active:scale-90"
              title="O'chirish"
            >
              <Trash2 size={16} />
            </button>
          )}

          <div className={`
            px-4 py-3 rounded-[22px] text-[14px] leading-relaxed shadow-lg transition-all
            ${isOwn 
              ? 'bg-blue-600 text-white rounded-br-none' 
              : message.isAdminMessage 
                ? 'bg-blue-500/10 text-blue-100 rounded-tl-none border border-blue-500/20' 
                : 'bg-white/10 text-slate-100 rounded-tl-none border border-white/10 backdrop-blur-md'}
          `}>
            {isDeleted && isAdmin && (
              <div className="text-[9px] font-black text-red-400 uppercase mb-2 border-b border-white/10 pb-1 flex items-center justify-between">
                <span>O'chirildi (Admin ko'rmoqda)</span>
                {message.deletedByNames && <span className="opacity-60 lowercase">by {message.deletedByNames}</span>}
              </div>
            )}
            {message.type === 'image' ? (
              <div className="flex flex-col gap-2">
                <img 
                  src={message.text} 
                  alt="Shared" 
                  className="max-w-full rounded-xl max-h-72 object-cover cursor-pointer hover:opacity-90 transition-opacity" 
                  onClick={() => window.open(message.text, '_blank')}
                />
                <span className="text-[10px] opacity-50 flex items-center gap-1 font-bold">
                  <ImageIcon size={10} /> Rasm yuborildi
                </span>
              </div>
            ) : message.type === 'gif' ? (
              <div className="flex flex-col gap-2">
                <img 
                  src={message.text} 
                  alt="GIF" 
                  className="max-w-full rounded-xl max-h-72 object-cover border border-white/10"
                />
              </div>
            ) : message.type === 'voice' ? (
              <div className="flex items-center gap-4 min-w-[200px]">
                <button 
                  onClick={toggleAudio}
                  className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-all"
                >
                  {isPlaying ? <Pause size={16} fill="white" /> : <Play size={16} className="translate-x-0.5" fill="white" />}
                </button>
                <div className="flex-1 flex flex-col gap-1">
                  <div className="h-6 flex items-end gap-1 overflow-hidden h-[18px]">
                    {[...Array(20)].map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-[2px] bg-white/40 rounded-full transition-all ${isPlaying ? 'animate-pulse' : ''}`} 
                        style={{ height: `${20 + Math.random() * 80}%` }} 
                      />
                    ))}
                  </div>
                  <span className="text-[9px] font-bold opacity-60 uppercase tracking-widest flex items-center gap-1">
                    <Music size={10} /> Ovozli xabar
                  </span>
                </div>
                <audio ref={audioRef} src={message.text} className="hidden" />
              </div>
            ) : (
              <div className="whitespace-pre-wrap break-words">{message.text}</div>
            )}
          </div>
        </motion.div>
        
        <span className={`mt-1 text-[9px] font-black text-slate-500 opacity-0 group-hover:opacity-100 transition-all uppercase tracking-widest`}>
          {timeString}
        </span>
      </div>
    </motion.div>
  );
};
