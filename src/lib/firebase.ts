import { 
    initializeApp 
  } from 'firebase/app';
  import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signOut,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged,
    User
  } from 'firebase/auth';
  import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
  import firebaseConfig from '../../firebase-applet-config.json';

  const app = initializeApp(firebaseConfig);
  
  // Initialize Services
  export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  export const auth = getAuth(app);
  export const googleProvider = new GoogleAuthProvider();
  
  // Auth Helpers
  export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
  export const registerWithEmail = (email: string, pass: string) => createUserWithEmailAndPassword(auth, email, pass);
  export const loginWithEmail = (email: string, pass: string) => signInWithEmailAndPassword(auth, email, pass);
  export const logout = () => signOut(auth);
  export const updateUserProfile = (name: string, photoURL?: string) => {
    if (auth.currentUser) return updateProfile(auth.currentUser, { displayName: name, photoURL: photoURL });
  };
  
  export default app;
