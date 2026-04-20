import { useState } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import CodeEditorModal from '../components/Editor/CodeEditorModal';
import { useVault } from '../context/VaultContext';
import { FiPlus, FiFileText, FiTrash2, FiGlobe, FiLock, FiActivity } from 'react-icons/fi';

export default function Dashboard() {
  const { folders, files, activeFolderId, deleteFile } = useVault();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingFile, setEditingFile] = useState(null);

  const activeFolder = folders.find(f => f.id === activeFolderId);
  const folderFiles = files.filter(f => f.id && f.folderId === activeFolderId);

  // Vault Insights Calculations
  const totalSnippets = files.length;
  const publicSnippets = files.filter(f => f.isPublic).length;
  const languages = files.reduce((acc, f) => {
    if(f.language) acc[f.language] = (acc[f.language] || 0) + 1;
    return acc;
  }, {});
  const topLanguage = Object.entries(languages).sort((a,b) => b[1]-a[1])[0]?.[0] || 'N/A';

  const openNewFileModal = () => {
    setEditingFile(null);
    setIsEditorOpen(true);
  };

  const openEditFileModal = (file) => {
    setEditingFile(file);
    setIsEditorOpen(true);
  };

  const handleDelete = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this snippet?')) {
      deleteFile(id);
    }
  };

  return (
    <MainLayout withSidebar>
      <div className="h-full flex flex-col">
        <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-zinc-50">{activeFolder ? activeFolder.name : 'My Vault'}</h1>
            <p className="text-zinc-400 mt-1">
              {folderFiles.length} {folderFiles.length === 1 ? 'file' : 'files'} in this folder.
            </p>
          </div>
          <button 
            onClick={openNewFileModal}
            disabled={!activeFolderId}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-500 hover:-translate-y-0.5 transition-all duration-300 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiPlus />
            New File
          </button>
        </div>

        {/* Vault Insights Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <FiFileText className="text-xl" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Total Snippets</p>
              <p className="text-2xl font-bold text-zinc-100">{totalSnippets}</p>
            </div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400">
              <FiGlobe className="text-xl" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Public Snippets</p>
              <p className="text-2xl font-bold text-zinc-100">{publicSnippets}</p>
            </div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400">
              <FiActivity className="text-xl" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Top Language</p>
              <p className="text-2xl font-bold text-zinc-100 capitalize">{topLanguage}</p>
            </div>
          </div>
        </div>
        
        {folderFiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {folderFiles.map(file => (
              <div 
                key={file.id} 
                onClick={() => openEditFileModal(file)}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 hover:border-indigo-500/30 transition-all duration-300 cursor-pointer group flex flex-col h-40"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2 font-semibold text-zinc-100 truncate">
                    <FiFileText className="text-indigo-400 flex-shrink-0" />
                    <span className="truncate">{file.title}</span>
                  </div>
                  <button 
                    onClick={(e) => handleDelete(e, file.id)}
                    className="text-zinc-500 hover:text-red-400 hover:bg-zinc-950 rounded-md transition-all duration-200 p-1.5 opacity-0 group-hover:opacity-100"
                    title="Delete snippet"
                  >
                    <FiTrash2 />
                  </button>
                </div>
                
                <div className="text-xs text-zinc-400 mb-auto line-clamp-2 font-mono bg-[#0f111a] p-2 rounded border border-zinc-800/50">
                  {file.codeSnippet}
                </div>

                <div className="flex justify-between items-center mt-3 pt-3 border-t border-zinc-800/60 text-xs">
                  <span className="px-2 py-1 bg-zinc-800 text-zinc-300 rounded-md font-medium">
                    {file.language}
                  </span>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="px-2 py-1 bg-zinc-800/50 rounded-md truncate max-w-[80px]">
                      {file.category}
                    </span>
                    {file.isPublic ? <FiGlobe className="text-green-400" title="Public" /> : <FiLock title="Private" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 bg-zinc-900/50 border-2 border-dashed border-zinc-800 rounded-xl flex items-center justify-center p-8">
            <div className="text-center text-zinc-500">
              <p className="text-lg font-medium mb-1 text-zinc-400">Vault feels empty...</p>
              <p className="text-sm">Click "New File" to add your first code snippet here.</p>
            </div>
          </div>
        )}

      </div>

      <CodeEditorModal 
        isOpen={isEditorOpen} 
        onClose={() => setIsEditorOpen(false)} 
        folderId={activeFolderId}
        existingFile={editingFile}
      />
    </MainLayout>
  );
}
