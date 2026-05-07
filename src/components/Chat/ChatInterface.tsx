import React, { useState, useEffect, useRef } from 'react';
import { 
  collection, 
  query, 
  orderBy,
  where,
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  updateDoc,
  serverTimestamp,
  limit
} from 'firebase/firestore';
import { db, logout } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';
import { MessageItem } from './MessageItem';
import { MessageInput } from './MessageInput';
import { Sidebar } from './Sidebar';
import { MembersList } from './MembersList';
import { ProfileModal } from '../Profile/ProfileModal';
import { GroupSettingsModal } from './GroupSettingsModal';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Settings, PanelLeftOpen, PanelRightOpen, Sparkles, Wifi, Camera } from 'lucide-react';

export const ChatInterface: React.FC = () => {
  const { user, profile, isAdmin, leave } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [groupSettings, setGroupSettings] = useState<any>({ name: '10-A Sinf', avatar: '', clearedAt: null });
  const [showSettings, setShowSettings] = useState(false);
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [membersOpen, setMembersOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Group Settings Subscription
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'group'), (docSnap) => {
      if (docSnap.exists()) {
        setGroupSettings(docSnap.data() as any);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    // Simple query without range filter to avoid index issues and optimistic update bugs
    const q = query(
      collection(db, 'messages'), 
      orderBy('createdAt', 'asc'), 
      limit(500)
    );
    
    const unsub = onSnapshot(q, (s) => {
      const allMsgs = s.docs.map(d => ({ id: d.id, ...d.data() }));
      
      // Filter messages client-side based on clearedAt date
      if (groupSettings.clearedAt) {
        const clearedAtDate = new Date(groupSettings.clearedAt).getTime();
        setMessages(allMsgs.filter((m: any) => {
          // If createdAt is missing (local estimate), show it anyway
          if (!m.createdAt) return true;
          const msgDate = m.createdAt.toDate?.()?.getTime() || new Date(m.createdAt).getTime();
          return msgDate > clearedAtDate;
        }));
      } else {
        setMessages(allMsgs);
      }
    }, (e) => handleFirestoreError(e, OperationType.GET, 'messages'));
    
    return () => unsub();
  }, [user, groupSettings.clearedAt]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users'), orderBy('lastSeen', 'desc'));
    const unsub = onSnapshot(q, (s) => {
      const allMembers = s.docs.map(d => ({ id: d.id, ...d.data() }));
      setMembers(allMembers);
    }, (e) => handleFirestoreError(e, OperationType.GET, 'users'));
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const updatePresence = async () => {
      try {
        await setDoc(doc(db, 'users', user.uid), { 
          lastSeen: new Date().toISOString(),
          status: 'online'
        }, { merge: true });
      } catch (e) { console.error(e); }
    };
    const interval = setInterval(updatePresence, 30000);
    updatePresence();
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  const sendMessage = async (text: string, type: 'text' | 'image' | 'voice' | 'gif' = 'text', metadata?: any) => {
    if (!user || (!text.trim() && type === 'text')) return;
    try {
      await addDoc(collection(db, 'messages'), {
        text,
        type,
        senderId: user.uid,
        senderName: profile?.displayName || user.displayName || 'O\'quvchi',
        senderPhoto: profile?.photoURL || user.photoURL || '',
        createdAt: serverTimestamp(),
        isAdminMessage: isAdmin,
        ...(metadata || {})
      });
    } catch (e) { handleFirestoreError(e, OperationType.WRITE, 'messages'); }
  };

  const deleteMessage = async (id: string, originalText: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'messages', id), {
        isDeleted: true,
        deletedByNames: profile?.displayName || user.displayName || 'O\'quvchi',
        deletedByEmail: user.email,
        deletedAt: serverTimestamp()
      });
    } catch (e) { handleFirestoreError(e, OperationType.UPDATE, `messages/${id}`); }
  };

  const kickMember = async (uid: string, name: string) => {
    if (!isAdmin) return;
    if (confirm(`${name}ni guruhdan chiqarib yubormoqchimisiz?`)) {
      try { 
          await deleteDoc(doc(db, 'users', uid)); 
      } catch (e) { handleFirestoreError(e, OperationType.DELETE, `users/${uid}`); }
    }
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans relative">
      <div className="animated-bg" />
      
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            className="h-full glass-dark z-30 overflow-hidden hidden md:block w-72"
          >
            <Sidebar 
              onLeave={() => leave()} 
              isAdmin={isAdmin} 
              onGroupSettings={() => setShowGroupSettings(true)}
              members={members}
              groupName={groupSettings.name}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0 md:p-4">
        <div className="flex-1 flex flex-col glass rounded-none md:rounded-[32px] overflow-hidden relative shadow-2xl">
          
          <header className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/5 backdrop-blur-3xl sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2.5 hover:bg-white/10 rounded-xl text-slate-400 transition-all active:scale-95 hidden md:block"
              >
                <PanelLeftOpen size={20} className={sidebarOpen ? '' : 'rotate-180'} />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-400 border border-blue-500/20 overflow-hidden group/avatar relative">
                  {groupSettings.avatar ? (
                    <img src={groupSettings.avatar} className="w-full h-full object-cover" />
                  ) : (
                    <Camera size={18} />
                  )}
                </div>
                <div>
                  <h1 className="font-black text-white tracking-tight flex items-center gap-2">
                    {groupSettings.name} <Sparkles className="text-blue-400 w-4 h-4" />
                  </h1>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <span className="flex h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                      <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-25" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                      {members.filter(m => m.lastSeen && (new Date().getTime() - new Date(m.lastSeen).getTime() < 120000)).length} online • {members.length} a'zo
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowSettings(true)}
                className="p-2.5 text-slate-300 hover:text-blue-400 hover:bg-white/10 rounded-xl transition-all active:scale-95"
              >
                <Settings size={22} />
              </button>
              <button 
                onClick={() => setMembersOpen(!membersOpen)}
                className="p-2.5 text-slate-300 hover:text-blue-400 hover:bg-white/10 rounded-xl transition-all active:scale-95 hidden lg:block"
                title="A'zolar ro'yxati"
              >
                <PanelRightOpen size={22} className={membersOpen ? '' : 'rotate-180'} />
              </button>
              <button 
                onClick={() => leave()}
                className="p-2.5 text-red-400 hover:bg-red-500/10 rounded-xl transition-all active:scale-95 md:hidden"
              >
                <LogOut size={22} />
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 space-y-8 custom-scrollbar scroll-smooth">
            <AnimatePresence mode="popLayout">
              {messages.map((msg, idx) => (
                <MessageItem 
                  key={msg.id} 
                  message={msg} 
                  isOwn={msg.senderId === user?.uid}
                  onDelete={(isAdmin || (msg.senderId === user?.uid && !msg.isDeleted)) ? () => deleteMessage(msg.id, msg.text) : undefined}
                  showAvatar={idx === 0 || messages[idx-1].senderId !== msg.senderId}
                  isAdmin={isAdmin}
                />
              ))}
            </AnimatePresence>
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 py-20">
                <Wifi size={64} className="mb-4 text-blue-400 animate-pulse" />
                <p className="text-white font-bold text-xl">Xabarlar kutilmoqda...</p>
                <p className="text-slate-400 text-sm mt-2">Suhbatni boshlash uchun nimanidir yozing!</p>
              </div>
            )}
          </div>

          <MessageInput onSend={sendMessage} />
        </div>
      </main>

      <AnimatePresence>
        {membersOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full glass-dark z-30 overflow-hidden hidden lg:block"
          >
            <MembersList members={members} onKick={isAdmin ? (uid) => {
              const m = members.find(x => x.id === uid);
              kickMember(uid, m?.displayName || '');
            } : undefined} />
          </motion.div>
        )}
      </AnimatePresence>

      <ProfileModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      <GroupSettingsModal 
        isOpen={showGroupSettings} 
        onClose={() => setShowGroupSettings(false)} 
        currentSettings={groupSettings}
      />
    </div>
  );
};
