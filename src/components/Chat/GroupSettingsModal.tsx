import React, { useState } from 'react';
import { X, Save, Camera, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSettings: { name: string; avatar: string };
}

export const GroupSettingsModal: React.FC<ModalProps> = ({ isOpen, onClose, currentSettings }) => {
  const [name, setName] = useState(currentSettings.name);
  const [avatar, setAvatar] = useState(currentSettings.avatar);
  const [loading, setLoading] = useState(false);

  // Sync state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setName(currentSettings.name);
      setAvatar(currentSettings.avatar);
    }
  }, [isOpen, currentSettings]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatar(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'settings', 'group'), {
        name: name.trim(),
        avatar: avatar,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      onClose();
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'settings/group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md glass overflow-hidden rounded-[32px] shadow-2xl"
          >
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-white tracking-tight">Guruh Sozlamalari</h2>
                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 transition-all">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-[32px] bg-blue-600/20 border-2 border-dashed border-blue-500/30 flex items-center justify-center overflow-hidden">
                      {avatar ? (
                        <img src={avatar} alt="Group Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <Camera size={32} className="text-blue-500/50" />
                      )}
                    </div>
                    <label className="absolute inset-0 flex items-center justify-center bg-blue-600/60 opacity-0 group-hover:opacity-100 transition-all cursor-pointer rounded-[32px]">
                      <Camera size={24} className="text-white" />
                      <input type="file" onChange={handleAvatarChange} className="hidden" accept="image/*" />
                    </label>
                  </div>
                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Guruh Rasmi</span>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Guruh Nomi</label>
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sinf nomini kiriting..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading || !name.trim()}
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  <span>Saqlash</span>
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
