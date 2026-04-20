import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMenu, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to log out?")) {
      try {
        await logout();
        toast.success('Successfully logged out');
        navigate('/');
      } catch (error) {
        toast.error('Failed to log out');
      }
    }
  };

  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `font-medium py-1 border-b-2 transition-all duration-200 ${
      isActive 
        ? 'text-purple-400 border-purple-500' 
        : 'text-zinc-400 border-transparent hover:text-zinc-100 hover:border-zinc-700'
    }`;
  };

  return (
    <nav className="bg-[#050505]/95 backdrop-blur-md border-b border-zinc-800 px-4 md:px-6 py-4 flex flex-col w-full sticky top-0 z-50">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          {onMenuClick && (
            <button onClick={onMenuClick} className="md:hidden p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors" aria-label="Toggle Sidebar">
              <FiMenu className="text-2xl" />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xl bg-purple-600 shadow-md">
              C
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-100 hidden sm:block">CodeCritique</span>
          </Link>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className={getLinkClass('/')}>Home</Link>
          <Link to="/community" className={getLinkClass('/community')}>Community</Link>
          {!user ? (
            <Link to="/login" className={getLinkClass('/login')}>Login</Link>
          ) : (
            <button onClick={handleLogout} className="text-zinc-400 hover:text-zinc-100 transition-colors font-medium cursor-pointer">
              Logout
            </button>
          )}
          <Link to={user ? "/dashboard" : "/login"} className="px-5 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-500 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
            Go to Vault
          </Link>
        </div>

        {/* Mobile Dropdown Menu Toggle */}
        <button 
          className="md:hidden p-1 text-zinc-300 hover:text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <FiX className="text-2xl" /> : (!onMenuClick ? <FiMenu className="text-2xl" /> : <div className="text-sm font-medium border border-zinc-800 rounded px-2 text-zinc-400 py-1">Menu</div>)}
        </button>
      </div>

      {/* Mobile Dropdown Panel */}
      {isMobileMenuOpen && (
        <div className="md:hidden pt-4 pb-2 mt-4 border-t border-zinc-800 flex flex-col gap-4">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={getLinkClass('/')}>Home</Link>
          <Link to="/community" onClick={() => setIsMobileMenuOpen(false)} className={getLinkClass('/community')}>Community</Link>
          {!user ? (
            <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className={getLinkClass('/login')}>Login</Link>
          ) : (
            <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="text-left py-1 text-zinc-400 hover:text-zinc-100 transition-colors font-medium">
              Logout
            </button>
          )}
          <Link to={user ? "/dashboard" : "/login"} onClick={() => setIsMobileMenuOpen(false)} className="w-full text-center py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-500 transition-colors">
            Go to Vault
          </Link>
        </div>
      )}
    </nav>
  );
}
