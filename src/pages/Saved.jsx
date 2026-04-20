import { useState, useMemo } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import { useVault } from '../context/VaultContext';
import { FiFileText, FiTrash2, FiBookmark, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Saved() {
  const { savedSnippets, unsaveSnippet } = useVault();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  const filteredSnippets = useMemo(() => {
    return savedSnippets.filter(snippet => {
      const titleMatch = snippet.title?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
      const langMatch = snippet.language?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
      const matchesSearch = titleMatch || langMatch;
      
      const matchesTab = activeTab === 'All' || snippet.category === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [savedSnippets, searchQuery, activeTab]);

  const handleUnsave = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Are you sure you want to remove this from your Collections?')) {
      unsaveSnippet(id);
    }
  };

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Code copied to clipboard');
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <MainLayout withSidebar>
      <div className="h-full flex flex-col pb-10 max-w-5xl mx-auto w-full">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-zinc-50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <FiBookmark />
              </div>
              Collections
            </h1>
            <p className="text-zinc-400 mt-2">
              Snippets you have saved from the community feed.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl p-2 flex flex-col md:flex-row items-center justify-between mb-8 sticky top-[73px] z-10 shadow-sm gap-2 md:gap-0">
          <div className="flex-1 flex items-center gap-3 px-4 py-2 border-b md:border-b-0 md:border-r border-zinc-800 w-full md:mr-4">
            <FiSearch className="text-zinc-400 justify-shrink-0 text-lg" />
            <input 
              type="text" 
              placeholder="Search concepts, algorithms, or languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-0 text-sm"
            />
          </div>
          <div className="flex bg-zinc-950 p-1 rounded-lg w-full md:w-auto overflow-x-auto shrink-0 justify-start md:justify-end">
            {['All', 'DSA', 'Dev'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-md font-medium text-sm transition-all duration-200 ${
                  activeTab === tab 
                    ? 'bg-zinc-800 text-white shadow-md' 
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
        
        {filteredSnippets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSnippets.map(file => (
              <div 
                key={file.id} 
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 hover:border-indigo-500/30 transition-all duration-300 group flex flex-col h-auto min-h-[220px]"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col gap-1 w-full pr-4">
                    <div className="flex items-center gap-2 font-semibold text-zinc-100 truncate">
                      <FiFileText className="text-indigo-400 flex-shrink-0" />
                      <span className="truncate">{file.title}</span>
                    </div>
                    {/* Add Original Author if it exists */}
                    <div className="text-xs text-zinc-500 flex items-center gap-1">
                      By <span className="font-medium text-zinc-400">{file.authorName || 'Anonymous'}</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={(e) => handleUnsave(e, file.id)}
                    className="text-zinc-500 hover:text-red-400 hover:bg-zinc-950 rounded-md transition-all duration-200 p-1.5 opacity-0 group-hover:opacity-100 flex-shrink-0"
                    title="Remove from Collections"
                  >
                    <FiTrash2 />
                  </button>
                </div>

                {file.description && (
                  <p className="text-xs text-zinc-300 mb-3 line-clamp-2 leading-relaxed">
                    {file.description}
                  </p>
                )}
                
                <div 
                  onClick={() => handleCopy(file.codeSnippet)}
                  className="text-xs text-zinc-400 mb-auto font-mono bg-[#0f111a] p-3 rounded border border-zinc-800/50 cursor-pointer hover:border-indigo-500/50 transition-colors relative"
                  title="Click to copy code"
                >
                  <pre className="line-clamp-4 overflow-hidden whitespace-pre-wrap font-inherit">
                    {file.codeSnippet}
                  </pre>
                  <div className="absolute inset-x-0 bottom-0 py-2 bg-gradient-to-t from-[#0f111a] to-transparent pointer-events-none"></div>
                </div>

                <div className="flex justify-between items-center mt-4 pt-3 border-t border-zinc-800/60 text-xs">
                  <span className="px-2 py-1 bg-zinc-800 text-zinc-300 rounded-md font-medium">
                    {file.language}
                  </span>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <span className="px-2 py-1 bg-zinc-800/50 rounded-md truncate max-w-[80px]">
                      {file.category}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 bg-zinc-900/50 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-950 flex items-center justify-center text-zinc-500 mb-4 border border-zinc-800">
              <FiBookmark className="text-2xl" />
            </div>
            <p className="text-xl font-medium mb-2 text-zinc-300">
              {savedSnippets.length === 0 ? "No snippets saved yet." : "No snippets match your search."}
            </p>
            <p className="text-sm text-zinc-500 max-w-md">
              {savedSnippets.length === 0 
                ? "Head over to the Community feed and click the Save button on any interesting code you find to bookmark it here."
                : "Try clear your search query or switching categories."}
            </p>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
