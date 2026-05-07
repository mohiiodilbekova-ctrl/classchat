import React from 'react';
import { UserMinus, ShieldCheck, UserX } from 'lucide-react';
import { motion } from 'motion/react';
import { formatLastSeen } from '../../lib/dateUtils';

interface MembersListProps {
  members: any[];
  onKick?: (uid: string) => void;
}

export const MembersList: React.FC<MembersListProps> = ({ members, onKick }) => {
  return (
    <div className="flex flex-col h-full text-white">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="font-black text-white uppercase tracking-widest text-[11px]">Sinfdoshlar</h3>
        <span className="bg-white/10 text-slate-400 px-3 py-1 rounded-full text-[10px] font-black">{members.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="space-y-2">
          {members.map(member => {
            const status = formatLastSeen(member.lastSeen);
            const isOnline = status === 'Onlayn';
            
            return (
              <motion.div 
                layout
                key={member.id}
                className="group flex items-center justify-between p-3 hover:bg-white/5 rounded-2xl transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative flex-shrink-0">
                    {member.photoURL ? (
                      <img src={member.photoURL} alt={member.displayName} className="w-11 h-11 rounded-xl object-cover ring-2 ring-white/5" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-black text-sm uppercase border border-blue-500/20">
                        {member.displayName?.charAt(0) || 'O'}
                      </div>
                    )}
                    {isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-3 border-slate-900 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white flex items-center flex-wrap gap-1.5 break-words">
                      {member.displayName}
                      {member.isAdmin && <ShieldCheck size={14} className="text-blue-500 flex-shrink-0" />}
                    </h4>
                    <p className={`text-[10px] font-bold uppercase tracking-tighter ${isOnline ? 'text-green-500' : 'text-slate-600'}`}>
                      {status}
                    </p>
                  </div>
                </div>

                {onKick && !member.isAdmin && (
                  <button 
                    onClick={() => onKick(member.id)}
                    className="p-2.5 text-slate-500 hover:text-red-400 transition-all rounded-xl hover:bg-red-500/10 active:scale-95"
                    title="Guruhdan chetlatish"
                  >
                    <UserX size={18} />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
