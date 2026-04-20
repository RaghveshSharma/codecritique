import { FiX, FiFolder } from 'react-icons/fi';
import { useVault } from '../../context/VaultContext';

export default function ForkModal({ isOpen, onClose, snippet }) {
  const { folders, addFile } = useVault();

  if (!isOpen || !snippet) return null;

  const handleFork = (folderId) => {
    // Strip ids and ownership
    const fileData = {
      title: snippet.title,
      language: snippet.language,
      category: snippet.category,
      codeSnippet: snippet.codeSnippet,
      description: snippet.description || '',
      isPublic: false
    };

    addFile(folderId, fileData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
          <h3 className="text-xl font-bold text-zinc-50 tracking-tight">Save to Collection</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer">
            <FiX className="text-2xl" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {folders.length === 0 ? (
            <div className="text-center py-6 text-zinc-500">
              <p>You don't have any folders yet.</p>
              <p className="text-sm mt-1">Create one in your Dashboard first.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {folders.map(folder => (
                <button
                  key={folder.id}
                  onClick={() => handleFork(folder.id)}
                  className="w-full flex items-center gap-3 p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 hover:border-zinc-700 transition-all outline-none group text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                    <FiFolder className="text-lg" />
                  </div>
                  <span className="font-semibold text-zinc-200 group-hover:text-white transition-colors">{folder.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
