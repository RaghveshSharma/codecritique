import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Community from './pages/Community';
import Settings from './pages/Settings';
import Saved from './pages/Saved';
import { VaultProvider } from './context/VaultContext';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <VaultProvider>
        <BrowserRouter>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#18181b', // zinc-900
                color: '#f4f4f5', // zinc-50
                border: '1px solid #27272a' // zinc-800
              }
            }}
          />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/community" element={<Community />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </BrowserRouter>
      </VaultProvider>
    </AuthProvider>
  );
}

export default App;
