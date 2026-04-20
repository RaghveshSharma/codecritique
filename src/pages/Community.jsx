import { useState, useMemo, useEffect } from 'react';
import { FiSearch, FiFilter, FiLoader } from 'react-icons/fi';
import MainLayout from '../components/Layout/MainLayout';
import ReviewCard from '../components/Feedback/ReviewCard';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Community() {
  const { user } = useAuth();
  const [globalFiles, setGlobalFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const filesRef = collection(db, 'files');
    // Fetch all files marked as public
    const qPublic = query(filesRef, where('isPublic', '==', true));
    
    const unsubscribe = onSnapshot(qPublic, (snapshot) => {
      const fetched = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // If the logged in user is the author, mark as "You"
          author: user && data.userId === user.uid ? 'You' : (data.authorName || 'Community Member')
        };
      });
      
      // Sort client-side (newest first) to avoid needing a composite index immediately
      fetched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setGlobalFiles(fetched);
      setLoadingFiles(false);
    }, (error) => {
      console.error("Error fetching community files:", error);
      toast.error("Failed to load community feed");
      setLoadingFiles(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Apply search and category filters using useMemo
  const filteredFeed = useMemo(() => {
    return globalFiles.filter(item => {
      const title = item.title || '';
      const language = item.language || '';
      const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            language.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [globalFiles, searchQuery, activeCategory]);

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto h-full flex flex-col pb-10">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-zinc-50 tracking-tight">Community Feed</h1>
          <p className="text-zinc-400 mt-2 text-lg">Discover code, review peers, and share your snippets.</p>
        </div>
        
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10 bg-zinc-900 p-4 rounded-xl shadow-sm border border-zinc-800">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-lg" />
            <input 
              type="text" 
              placeholder="Search concepts, algorithms, or languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-zinc-100 placeholder-zinc-500"
            />
          </div>
          <div className="flex bg-zinc-950 p-1.5 rounded-lg shrink-0 overflow-x-auto">
            {['All', 'DSA', 'Dev'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-md font-medium transition-all outline-none whitespace-nowrap ${
                  activeCategory === cat ? 'bg-zinc-800 shadow-sm text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Feed List */}
        <div className="space-y-8 pb-10">
          {loadingFiles ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
              <FiLoader className="animate-spin text-4xl mb-4 text-indigo-500" />
              <p>Loading snippets...</p>
            </div>
          ) : filteredFeed.length > 0 ? (
            filteredFeed.map(snippet => (
              <ReviewCard key={snippet.id} snippet={snippet} />
            ))
          ) : (
            <div className="text-center py-20 bg-zinc-900 border border-zinc-800 rounded-xl shadow-sm">
              <div className="w-16 h-16 bg-zinc-950 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-800">
                <FiFilter className="text-2xl text-zinc-500" />
              </div>
              <h3 className="text-lg font-medium text-zinc-100 mb-1">No snippets found</h3>
              <p className="text-zinc-500">Try adjusting your search criteria or be the first to share one!</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
