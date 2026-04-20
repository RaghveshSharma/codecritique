import { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const VaultContext = createContext();

export function useVault() {
  return useContext(VaultContext);
}

export function VaultProvider({ children }) {
  const { user } = useAuth();
  
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [savedSnippets, setSavedSnippets] = useState([]);
  const [activeFolderId, setActiveFolderId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync with Firestore whenever user changes
  useEffect(() => {
    if (!user || !db) {
      setFolders([]);
      setFiles([]);
      setSavedSnippets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let unsubFolders;
    let unsubFiles;
    let unsubSaves;

    try {
      const foldersRef = collection(db, 'folders');
      const qFolders = query(foldersRef, where('userId', '==', user.uid));
      unsubFolders = onSnapshot(qFolders, (snapshot) => {
        const fetchedFolders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setFolders(fetchedFolders);
        if (fetchedFolders.length > 0 && !activeFolderId) {
          setActiveFolderId(fetchedFolders[0].id);
        }
      });

      const filesRef = collection(db, 'files');
      // For now we load all user files. For scalability, we might want to paginate, but vault sizes are usually fine.
      const qFiles = query(filesRef, where('userId', '==', user.uid));
      unsubFiles = onSnapshot(qFiles, (snapshot) => {
        const fetchedFiles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setFiles(fetchedFiles);
      });

      const savesRef = collection(db, 'saves');
      const qSaves = query(savesRef, where('userId', '==', user.uid));
      unsubSaves = onSnapshot(qSaves, (snapshot) => {
        const fetchedSaves = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSavedSnippets(fetchedSaves);
        setLoading(false);
      });
    } catch (err) {
      console.error("Firestore sync error:", err);
      setLoading(false);
    }

    return () => {
      if (unsubFolders) unsubFolders();
      if (unsubFiles) unsubFiles();
      if (unsubSaves) unsubSaves();
    };
  }, [user]);

  const addFolder = async (name) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'folders'), {
        name,
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      toast.success('Folder created');
    } catch (err) {
      console.error("Error adding folder", err);
      toast.error('Failed to create folder');
    }
  };

  const deleteFolder = async (id) => {
    if (!user) return;
    try {
      // Note: A robust system would also run a batch delete for all files in this folder.
      await deleteDoc(doc(db, 'folders', id));
      if (activeFolderId === id) setActiveFolderId(null);
      toast.success('Folder deleted');
    } catch (err) {
      console.error("Error deleting folder", err);
      toast.error('Failed to delete folder');
    }
  };

  const addFile = async (folderId, fileData) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'files'), {
        ...fileData,
        folderId,
        userId: user.uid,
        authorName: user.displayName || user.email.split('@')[0], // Add authorName based on profile
        createdAt: new Date().toISOString() // Using ISO string for easier sorting client-side
      });
      toast.success('Snippet added');
    } catch (err) {
      console.error("Error adding file", err);
      toast.error('Failed to add snippet');
    }
  };

  const updateFile = async (id, updatedData) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'files', id), updatedData);
      toast.success('Snippet updated');
    } catch (err) {
      console.error("Error updating file", err);
      toast.error('Failed to update snippet');
    }
  };

  const deleteFile = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'files', id));
      toast.success('Snippet deleted');
    } catch (err) {
      console.error("Error deleting file", err);
      toast.error('Failed to delete snippet');
    }
  };

  const togglePublic = async (id) => {
    if (!user) return;
    try {
      const file = files.find(f => f.id === id);
      if (file) {
        await updateDoc(doc(db, 'files', id), { isPublic: !file.isPublic });
        toast.success(file.isPublic ? 'Snippet is now private' : 'Snippet is now public');
      }
    } catch (err) {
      console.error("Error toggling public status", err);
      toast.error('Failed to update visibility');
    }
  };

  const saveSnippet = async (snippet) => {
    if (!user) return;
    try {
      // Create a direct copy (clone style) in 'saves'
      await addDoc(collection(db, 'saves'), {
        originalSnippetId: snippet.id,
        userId: user.uid,
        title: snippet.title,
        language: snippet.language,
        category: snippet.category,
        codeSnippet: snippet.codeSnippet,
        description: snippet.description || '',
        authorName: snippet.author || snippet.authorName || 'Anonymous', // the author of original
        savedAt: new Date().toISOString()
      });
      toast.success('Snippet added to Collections!');
    } catch (err) {
      console.error("Error saving snippet", err);
      toast.error('Failed to save collection');
    }
  };

  const unsaveSnippet = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'saves', id));
      toast.success('Snippet removed from Collections');
    } catch (err) {
      console.error("Error unsaving snippet", err);
      toast.error('Failed to unsave');
    }
  };

  const value = {
    folders,
    files,
    activeFolderId,
    setActiveFolderId,
    addFolder,
    deleteFolder,
    addFile,
    updateFile,
    deleteFile,
    togglePublic,
    savedSnippets,
    saveSnippet,
    unsaveSnippet,
    loading
  };

  return (
    <VaultContext.Provider value={value}>
      {children}
    </VaultContext.Provider>
  );
}
