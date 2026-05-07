import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './components/Auth/Login';
import { ChatInterface } from './components/Chat/ChatInterface';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, Loader2 } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();

  return (
    <div className="relative min-h-screen">
      <div className="animated-bg" />
      
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex flex-col items-center justify-center z-50"
          >
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-blue-500 mb-6 bg-white/10 p-6 rounded-[32px] backdrop-blur-xl border border-white/10 shadow-2xl"
            >
              <GraduationCap size={64} />
            </motion.div>
            <div className="flex flex-col items-center gap-2">
              <p className="text-white font-black text-2xl tracking-tighter uppercase italic">Sinf Chat</p>
              <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
                <Loader2 size={14} className="animate-spin" />
                Kirish...
              </div>
            </div>
          </motion.div>
        ) : user ? (
          <motion.div
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-screen"
          >
            <ChatInterface />
          </motion.div>
        ) : (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Login />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
