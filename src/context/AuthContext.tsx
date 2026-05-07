import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, deleteDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  isAdmin: boolean;
  leave: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  profile: null,
  loading: true, 
  isAdmin: false,
  leave: async () => {} 
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const leave = async () => {
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid));
        await auth.signOut();
      } catch (e) {
        console.error("Leave error:", e);
        await auth.signOut();
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setUser(firebaseUser);
          
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          
          let userDoc;
          try {
            userDoc = await getDoc(userDocRef);
          } catch (e) {
            console.error("User doc fetch error:", e);
          }

          if (userDoc && !userDoc.exists()) {
            await setDoc(userDocRef, {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'Yangi O\'quvchi',
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL || '',
              lastSeen: new Date().toISOString(),
              isAdmin: false
            }, { merge: true });
          }

          const unsubDoc = onSnapshot(userDocRef, (docSnap) => {
            const data = docSnap.exists() ? docSnap.data() : null;
            if (data) {
              setProfile(data);
              setIsAdmin(data?.isAdmin || firebaseUser.email === 'mahidaodilbekova@gmail.com');
            } else if (userDoc.exists()) {
              // Only sign out if the user previously existed but is now gone (kicked)
              auth.signOut();
            }
          });

          // Update lastSeen every 60 seconds
          const heartbeat = setInterval(async () => {
             try {
               await setDoc(userDocRef, { lastSeen: new Date().toISOString() }, { merge: true });
             } catch (e) {
               console.error("Heartbeat error:", e);
             }
          }, 60000);

          setLoading(false);
          return () => {
            unsubDoc();
            clearInterval(heartbeat);
          };
        } else {
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          setLoading(false);
        }
      } catch (error) {
        console.error("Auth context error:", error);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, leave }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
