import { useState, useEffect } from 'react';
import { FiMessageSquare, FiThumbsUp, FiShare2, FiTrash2, FiBookmark } from 'react-icons/fi';
import { db } from '../../config/firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { useVault } from '../../context/VaultContext';
import FeedbackForm from './FeedbackForm';

import toast from 'react-hot-toast';

export default function ReviewCard({ snippet }) {
  const { user } = useAuth();
  const { savedSnippets, saveSnippet, unsaveSnippet } = useVault();
  
  const [likes, setLikes] = useState(snippet.likes || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);

  const savedRecord = savedSnippets.find(s => s.originalSnippetId === snippet.id);
  const isSaved = !!savedRecord;

  useEffect(() => {
    // Sync Likes if snippet updates (mock logic for likes sync if we stored an array in Firestore)
    // For now we'll just handle comments strictly with Firestore
    if (!db) return;
    
    const q = query(collection(db, 'comments'), where('snippetId', '==', snippet.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      fetched.sort((a, b) => new Date(a.time) - new Date(b.time));
      setComments(fetched);
    });

    return () => unsubscribe();
  }, [snippet.id]);

  const handleLike = async () => {
    setIsLiked(!isLiked);
    const newLikes = isLiked ? likes - 1 : likes + 1;
    setLikes(newLikes);
    try {
      // Assuming you have access to update the snippet doc for global likes
      await updateDoc(doc(db, 'files', snippet.id), { likes: newLikes });
    } catch(err) {
      console.log("Could not sync like to firestore, rules might prevent it if not owner", err);
    }
  };

  const handleShare = async () => {
    try {
      const shareText = `Check out this ${snippet.language} snippet titled "${snippet.title}":\n\n${snippet.codeSnippet}`;
      await navigator.clipboard.writeText(shareText);
      toast.success('Snippet copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleAddComment = async (text) => {
    if (!user) return alert("Must be logged in to comment.");
    await addDoc(collection(db, 'comments'), {
      snippetId: snippet.id,
      text,
      author: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
      userId: user.uid,
      time: new Date().toISOString()
    });
  };

  const handleDeleteComment = async (commentId) => {
    if (!user) return;
    if (window.confirm('Are you sure you want to delete this comment?')) {
      await deleteDoc(doc(db, 'comments', commentId));
    }
  };

  return (
    <article className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Header */}
      <div className="p-5 border-b border-zinc-800 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
            {snippet.author?.[0] || 'U'}
          </div>
          <div>
            <h3 className="font-semibold text-zinc-100">{snippet.title}</h3>
            <p className="text-sm text-zinc-500 flex items-center gap-2">
              <span className="font-medium text-zinc-400">{snippet.author || 'Anonymous'}</span>
              <span>•</span>
              <span>{new Date(snippet.createdAt || Date.now()).toLocaleDateString()}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-semibold rounded-full">
            {snippet.language}
          </span>
          <span className="px-2.5 py-1 bg-zinc-800 text-zinc-400 text-xs font-semibold rounded-full">
            {snippet.category}
          </span>
        </div>
      </div>

      {/* Description */}
      {snippet.description && (
        <div className="px-5 py-3 border-b border-zinc-800 bg-zinc-900/50">
          <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{snippet.description}</p>
        </div>
      )}

      {/* Code Viewer */}
      <div className="bg-[#0f111a] p-5 overflow-x-auto border-b border-zinc-800">
        <pre className="text-sm text-zinc-300 font-mono">
          <code>{snippet.codeSnippet}</code>
        </pre>
      </div>

      {/* Actions */}
      <div className="px-5 py-3 border-t border-zinc-800 flex items-center gap-6">
        <button 
          onClick={handleLike}
          className={`flex items-center gap-2 text-sm font-medium transition-colors ${
            isLiked ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-200'
          }`}
        >
          <FiThumbsUp className={isLiked ? 'fill-indigo-400' : ''} />
          {likes} Likes
        </button>
        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer outline-none ${showComments ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-200'}`}
        >
          <FiMessageSquare />
          {comments.length} Comments
        </button>
        <div className="ml-auto flex items-center gap-4">
          <button 
            onClick={() => {
              if (isSaved) {
                unsaveSnippet(savedRecord.id);
              } else {
                saveSnippet(snippet);
              }
            }}
            className={`flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer outline-none ${
              isSaved ? 'text-indigo-400' : 'text-zinc-500 hover:text-indigo-400'
            }`}
            title="Save to your Collections"
          >
            <FiBookmark className={isSaved ? 'fill-indigo-400' : ''} />
            {isSaved ? 'Saved' : 'Save'}
          </button>
          <button 
            onClick={handleShare}
            className="flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer outline-none"
          >
            <FiShare2 />
            Share
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="px-5 pb-5 bg-zinc-950/50 border-t border-zinc-800 transition-all duration-300">
          <div className="space-y-4 pt-4">
            {comments.map(comment => (
              <div key={comment.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 shadow-sm flex items-center justify-center text-zinc-400 font-bold text-sm shrink-0">
                  {comment.author[0]}
                </div>
                <div className="flex-1 bg-zinc-900 border border-zinc-800 shadow-sm rounded-lg p-3">
                  <div className="flex justify-between items-baseline mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-zinc-100">{comment.author}</span>
                      <span className="text-xs text-zinc-500 font-medium">{comment.time}</span>
                    </div>
                    {user && comment.userId === user.uid && (
                      <button 
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-zinc-500 hover:text-red-400 p-1 rounded-md hover:bg-zinc-800 transition-colors"
                        title="Delete comment"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">{comment.text}</p>
                </div>
              </div>
            ))}
          </div>
          <FeedbackForm onAddComment={handleAddComment} />
        </div>
      )}
    </article>
  );
}
