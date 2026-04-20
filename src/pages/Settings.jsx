import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { useAuth } from '../context/AuthContext';
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.displayName || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // If not logged in, redirect
  if (!user) {
    navigate('/login');
    return null;
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (username.trim() === user.displayName) {
      toast('No changes to save');
      return;
    }
    
    setLoading(true);
    try {
      const cleanUsername = username.trim().toLowerCase();
      
      // 1. Verify Uniqueness
      const newRef = doc(db, 'usernames', cleanUsername);
      const snap = await getDoc(newRef);
      if (snap.exists() && snap.id !== user.displayName?.toLowerCase()) {
        throw new Error('This username is already taken');
      }

      // 2. Update Firebase Auth Profile
      await updateProfile(user, { displayName: username.trim() });

      // 3. Update Usernames Map in Firestore
      if (user.displayName) {
        // Delete old username reservation if it was set
        await deleteDoc(doc(db, 'usernames', user.displayName.toLowerCase()));
      }
      // Set new username reservation
      await setDoc(newRef, { uid: user.uid, email: user.email, updatedAt: new Date().toISOString() });

      toast.success('Username successfully updated!');
      // Note: Updating past snippets requires a Firebase Cloud Function or a batch update script.
      // For this implementation, we just update the profile and new snippets will use the new name.
    } catch (err) {
      toast.error(err.message || 'Failed to update username');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !password) return;
    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, password);
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setPassword('');
    } catch (err) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        toast.error('The current password you entered is incorrect.');
      } else {
        toast.error(err.message || 'Failed to update password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto py-10 h-full flex flex-col">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-zinc-50 tracking-tight">Account Settings</h1>
          <p className="text-zinc-400 mt-2 text-lg">Manage your identity and security.</p>
        </div>

        <div className="space-y-8">
          {/* Profile Settings */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-100 mb-4">Profile</h2>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Username</label>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="flex-1 px-4 py-2 bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                  />
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="px-6 py-2 bg-zinc-800 text-zinc-100 rounded-lg font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Security Settings */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-100 mb-4">Security</h2>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">Current Password</label>
                <input 
                  type="password" 
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="Verify current password"
                  className="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition mb-4 xl:w-2/3" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">New Password</label>
                <div className="flex flex-col sm:flex-row gap-4 xl:w-2/3">
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Enter new password"
                    className="flex-1 px-4 py-2 bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                  />
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="px-6 py-2 bg-zinc-800 text-zinc-100 rounded-lg font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50"
                  >
                    Update
                  </button>
                </div>
              </div>
            </form>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
