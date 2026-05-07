import React from 'react';
import { GraduationCap, BookOpen, Clock, LogOut, ArrowRight, Star, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { formatLastSeen } from '../../lib/dateUtils';

interface SidebarProps {
  onLeave: () => void;
  onGroupSettings?: () => void;
  isAdmin: boolean;
  members: any[];
  groupName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onLeave, onGroupSettings, isAdmin, members, groupName }) => {
  return (
    <div className="flex flex-col h-full p-6 text-white overflow-hidden">
      <div className="flex-none mb-10">
        <div className="flex items-center gap-4 mb-10">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20"
          >
            <GraduationCap size={28} />
          </motion.div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-white mb-1 leading-none">{groupName || 'Sinf'}</h2>
            <p className="text-[9px] text-blue-400 font-bold uppercase tracking-[0.2em] opacity-80">Online Sinf Chat</p>
          </div>
        </div>

        <nav className="space-y-2">
          <SidebarLink icon={<Star size={18} />} label="Asosiy Chat" active />
          {isAdmin && (
            <SidebarLink 
              icon={<Settings size={18} />} 
              label="Guruh Sozlamalari" 
              onClick={() => onGroupSettings?.()}
            />
          )}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar mb-6 px-1">
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Azolar</h3>
          <span className="text-[9px] bg-white/5 text-slate-400 px-2 py-0.5 rounded-full border border-white/5">{members.length}</span>
        </div>
        
        <div className="space-y-1">
          {members.map(member => {
            const status = formatLastSeen(member.lastSeen);
            const isOnline = status === 'Onlayn';
            return (
              <div key={member.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all group">
                <div className="relative">
                  {member.photoURL ? (
                    <img src={member.photoURL} alt={member.displayName} className="w-8 h-8 rounded-lg object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all" />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-bold text-slate-400 uppercase">
                      {member.displayName?.charAt(0) || 'O'}
                    </div>
                  )}
                  {isOnline && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full">
                      <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75" />
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-300 break-words leading-tight">{member.displayName}</p>
                  {!isOnline && (
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">{status}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-none space-y-4">
        <button 
          onClick={onLeave}
          className="w-full flex items-center gap-4 px-5 py-4 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-2xl transition-all font-bold text-sm"
        >
          <LogOut size={20} />
          <span>Sinfdan chiqish</span>
        </button>
      </div>
    </div>
  );
};

const SidebarLink: React.FC<{ icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`
    w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all text-sm font-bold
    ${active 
      ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/10' 
      : 'text-slate-500 hover:bg-white/5 hover:text-white'}
  `}>
    {icon}
    {label}
  </button>
);
