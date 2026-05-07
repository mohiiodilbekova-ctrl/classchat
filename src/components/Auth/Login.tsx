import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, Mail, Lock, User, Loader2, Sparkles } from 'lucide-react';
import { registerWithEmail, loginWithEmail, updateUserProfile } from '../../lib/firebase';

export const Login: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!fullName) throw new Error("Iltimos, ismingizni kiriting");
        const userCredential = await registerWithEmail(email, password);
        await updateUserProfile(fullName);
        
        // Explicitly create/update Firestore document to ensure full name is saved
        const { doc, setDoc } = await import('firebase/firestore');
        const { db } = await import('../../lib/firebase');
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          displayName: fullName,
          email: email,
          photoURL: '',
          lastSeen: new Date().toISOString(),
          isAdmin: false
        }, { merge: true });
        
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      console.error('Auth Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email orqali kirish o\'chirilgan.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Ushbu email allaqachon ro\'yxatdan o\'tgan.');
      } else if (err.code === 'auth/weak-password') {
        setError('Parol juda oddiy (kamida 6 ta belgi bo\'lishi kerak).');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Email yoki parol noto\'g\'ri.');
      } else {
        setError(err.message || 'Xatolik yuz berdi');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      <div className="animated-bg" />
      
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] -z-1" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px] -z-1" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[420px] w-full glass rounded-[40px] p-8 md:p-10 shadow-2xl relative"
      >
        <div className="text-center mb-10">
          <motion.div 
            whileHover={{ rotate: 10, scale: 1.1 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-[28px] text-white shadow-[0_0_30px_rgba(37,99,235,0.3)] mb-6"
          >
            <GraduationCap size={44} />
          </motion.div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2 flex items-center justify-center gap-2">
            Online Sinf <Sparkles className="text-blue-400 w-5 h-5" />
          </h1>
          <p className="text-slate-400 font-medium text-sm">
            {isRegister ? 'Yangi o\'quvchi profilini yaratish' : 'Sinfdoshlar davrasiga xush kelibsiz!'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-5 text-left">
          <AnimatePresence mode="wait">
            {isRegister && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">To'liq ismingiz</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors">
                    <User size={18} />
                  </div>
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={isRegister}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-600"
                    placeholder="Masalan: Ali Valiyev"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Email manzilingiz</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors">
                <Mail size={18} />
              </div>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-600"
                placeholder="student@maktab.uz"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Parolingiz</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors">
                <Lock size={18} />
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-600"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[11px] leading-relaxed text-red-400 font-bold bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-center"
            >
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-900/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 group"
          >
            {loading ? <Loader2 className="animate-spin" /> : (
              <>
                {isRegister ? "Ro'yxatdan o'tish" : 'Kirish'}
                <motion.div animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                   →
                </motion.div>
              </>
            )}
          </button>
        </form>

        <button 
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
          }}
          className="w-full mt-8 text-xs font-bold text-slate-500 hover:text-blue-400 transition-colors flex items-center justify-center gap-2"
        >
          {isRegister ? "Sizda akkaunt bormi? Kirish" : "Akkauntingiz yo'qmi? Yangi ochish"}
        </button>
      </motion.div>
    </div>
  );
};
