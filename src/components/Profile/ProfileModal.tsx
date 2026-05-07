import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Camera, Save, Loader2 } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const { user, profile } = useAuth();
  const [name, setName] = useState(profile?.displayName || user?.displayName || '');
  const [photo, setPhoto] = useState(profile?.photoURL || user?.photoURL || '');
  const [saving, setSaving] = useState(false);

  // Sync state if profile changes while modal is closed
  React.useEffect(() => {
    if (!isOpen) {
      setName(profile?.displayName || user?.displayName || '');
      setPhoto(profile?.photoURL || user?.photoURL || '');
    }
  }, [isOpen, profile, user]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: name,
        photoURL: photo,
        lastSeen: new Date().toISOString()
      });
      onClose();
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md glass rounded-[40px] overflow-hidden shadow-2xl"
          >
            <div className="p-8 md:p-10">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl font-black text-white">Profil Sozlamalari</h2>
                <button onClick={onClose} className="p-2 text-slate-400 hover:bg-white/5 rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col items-center mb-10">
                <div className="relative group cursor-pointer">
                  <div className="w-28 h-28 rounded-[32px] bg-white/5 flex items-center justify-center text-blue-400 overflow-hidden border-2 border-white/10 shadow-2xl">
                    {photo ? <img src={photo} className="w-full h-full object-cover" /> : <User size={48} />}
                  </div>
                  <label className="absolute inset-0 bg-blue-600/60 opacity-0 group-hover:opacity-100 transition-all rounded-[32px] flex items-center justify-center text-white cursor-pointer">
                    <Camera size={32} />
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                  </label>
                </div>
                <p className="mt-4 text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">O'quvchi Rasmi</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">To'liq Ism</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all text-sm font-bold text-white placeholder:text-slate-600"
                    placeholder="Ism va familiyangizni kiriting"
                  />
                </div>
              </div>

              <button 
                onClick={handleSave}
                disabled={saving}
                className="w-full mt-10 bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {saving ? <Loader2 className="animate-spin" /> : <><Save size={20} /> Yangilash</>}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
