import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signup = async (email, password, username) => {
    if (!auth || !db) throw new Error("Firebase is not initialized. Check your .env file.");
    if (!username || username.trim() === '') throw new Error("Username is required.");
    
    // Check if username already exists
    const cleanUsername = username.trim().toLowerCase();
    const usernameRef = doc(db, 'usernames', cleanUsername);
    const usernameSnap = await getDoc(usernameRef);
    if (usernameSnap.exists()) {
      throw new Error(`Username '${username}' is already taken.`);
    }

    // Create user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = userCredential.user;

    // Set displayName
    await updateProfile(newUser, { displayName: username.trim() });

    // Store username mapping
    await setDoc(usernameRef, { uid: newUser.uid, email: newUser.email, createdAt: new Date().toISOString() });
    
    // Auth observer will pick up the user, but let's refresh locally to ensure displayName is immediate
    setUser({ ...newUser, displayName: username.trim() });

    return userCredential;
  };

  const login = (email, password) => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Check your .env file.");
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    if (!auth) return Promise.resolve();
    return signOut(auth);
  };

  const value = {
    user,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
