import { Link } from 'react-router-dom';
import { FiFolder, FiGlobe, FiSettings, FiPlus, FiHash, FiTrash2, FiBookmark } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useVault } from '../../context/VaultContext';
import { useState } from 'react';

export default function Sidebar({ isOpen }) {
  const { folders, activeFolderId, setActiveFolderId, addFolder, deleteFolder } = useVault();
  const [isAdding, setIsAdding] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const handleAddFolder = (e) => {
    e.preventDefault();
    if (newFolderName.trim()) {
      addFolder(newFolderName);
      setNewFolderName('');
      setIsAdding(false);
    }
  };

  return (
    <aside 
      className={`fixed top-[73px] bottom-0 left-0 z-40 w-64 bg-[#0a0a0a] border-r border-zinc-800 h-[calc(100vh-73px)] flex flex-col pt-6 md:sticky md:top-[73px] md:relative flex-shrink-0 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0 shadow-2xl shadow-purple-900/10' : '-translate-x-full md:translate-x-0'
      }`}
    >
      <div className="px-4 pb-4 flex-1 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Nav</p>
        <nav className="space-y-1 mb-8">
          <Link to="/community" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 rounded-md font-medium transition-colors">
            <FiGlobe className="text-lg" />
            Community feed
          </Link>
          <Link to="/saved" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 rounded-md font-medium transition-colors">
            <FiBookmark className="text-lg" />
            Saved Snippets
          </Link>
        </nav>

        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">My Vault</p>
          <button onClick={() => setIsAdding(!isAdding)} className="text-zinc-500 hover:text-purple-400 transition-colors">
            <FiPlus />
          </button>
        </div>

        {isAdding && (
          <form onSubmit={handleAddFolder} className="mb-2">
            <input 
              type="text" 
              autoFocus
              className="w-full text-sm px-3 py-1.5 bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none placeholder-zinc-500"
              placeholder="Folder name..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onBlur={() => setIsAdding(false)}
            />
          </form>
        )}

        <nav className="space-y-1">
          {folders.map(folder => (
            <div key={folder.id} className="relative group">
              <button
                onClick={() => setActiveFolderId(folder.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md font-medium text-sm transition-colors ${
                  activeFolderId === folder.id 
                    ? 'bg-purple-600 text-white shadow-sm' 
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3 truncate pr-6">
                  <FiFolder className={activeFolderId === folder.id ? 'text-white flex-shrink-0' : 'text-zinc-500 flex-shrink-0'} />
                  <span className="truncate">{folder.name}</span>
                </div>
              </button>
              {/* Only allow deleting if it's not the default "React Hooks" folder (id='1') or you can allow deleting anything */}
              {folder.id !== '1' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Are you sure you want to delete this folder and drop its contents?')) {
                      deleteFolder(folder.id);
                    }
                  }}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zinc-300 hover:text-red-400 rounded-md transition-opacity bg-black/40 backdrop-blur-sm ${activeFolderId === folder.id ? 'opacity-100 text-white hover:text-red-300' : 'opacity-0 group-hover:opacity-100 text-zinc-500'}`}
                  title="Delete folder"
                >
                  <FiTrash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-zinc-800">
        <Link to="/settings" className="flex items-center gap-3 px-3 py-2 text-zinc-500 hover:text-zinc-100 font-medium w-full text-left transition-colors rounded-md hover:bg-zinc-900">
          <FiSettings className="text-lg" />
          Settings
        </Link> 
      </div>
    </aside>
  );
}
