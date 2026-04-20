import { useState } from 'react';
import { FiSend } from 'react-icons/fi';

export default function FeedbackForm({ onAddComment }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onAddComment(text);
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-sm shrink-0">
        You
      </div>
      <div className="flex-1 relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a constructive review..."
          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:ring-indigo-500 outline-none resize-none min-h-[80px]"
        />
        <button 
          type="submit"
          disabled={!text.trim()}
          className="absolute bottom-2 right-2 p-1.5 bg-indigo-600 text-white rounded-md disabled:opacity-50 hover:bg-indigo-500 transition-colors"
        >
          <FiSend />
        </button>
      </div>
    </form>
  );
}
