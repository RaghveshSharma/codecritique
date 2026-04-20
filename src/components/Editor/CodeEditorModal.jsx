import { useState, useEffect } from 'react';
import EditorComponent from 'react-simple-code-editor';
const Editor = EditorComponent.default || EditorComponent;
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import { FiX, FiGlobe, FiLock } from 'react-icons/fi';
import { useVault } from '../../context/VaultContext';

export default function CodeEditorModal({ isOpen, onClose, folderId, existingFile = null }) {
  const { addFile, updateFile, deleteFile } = useVault();
  
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [category, setCategory] = useState('Dev');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  // Load prism languages asynchronously to prevent static import crashes on Vite
  useEffect(() => {
    const loadLanguages = async () => {
      try {
        await import('prismjs/components/prism-javascript');
        await import('prismjs/components/prism-python');
        await import('prismjs/components/prism-java');
        await import('prismjs/components/prism-cpp');
        await import('prismjs/components/prism-css');
      } catch (err) {
        console.warn("Failed to load some syntax languages", err);
      }
    };
    loadLanguages();
  }, []);

  useEffect(() => {
    if (existingFile) {
      setTitle(existingFile.title || '');
      setLanguage(existingFile.language || 'javascript');
      setCategory(existingFile.category || 'Dev');
      setCode(existingFile.codeSnippet || '');
      setDescription(existingFile.description || '');
      setIsPublic(existingFile.isPublic || false);
    } else {
      setTitle('');
      setLanguage('javascript');
      setCategory('Dev');
      setCode('// Write your code here...');
      setDescription('');
      setIsPublic(false);
    }
  }, [existingFile, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!title.trim()) return alert("Title is required");
    
    const fileData = {
      title,
      language,
      category,
      description,
      codeSnippet: code,
      isPublic
    };

    if (existingFile) {
      updateFile(existingFile.id, fileData);
    } else {
      addFile(folderId, fileData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
          <div className="flex items-center gap-4 flex-1">
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Snippet Title *(Required)..."
              className="text-xl font-bold bg-transparent border-none focus:ring-0 outline-none text-zinc-50 placeholder-zinc-500 w-1/2"
            />
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
            <FiX className="text-2xl" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3 border-b border-zinc-800 flex items-center gap-4 bg-zinc-900 text-sm">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 py-1.5 pl-3 pr-8 outline-none"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="css">CSS</option>
          </select>

          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 py-1.5 pl-3 pr-8 outline-none"
          >
            <option value="Dev">Development</option>
            <option value="DSA">Data Structures & Algo</option>
          </select>

          <div className="ml-auto flex items-center gap-2">
            {existingFile && (
              <button 
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this snippet?')) {
                    deleteFile(existingFile.id);
                    onClose();
                  }
                }}
                className="px-3 py-1.5 rounded-md font-medium text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2 border border-transparent hover:border-red-500/20"
                title="Delete this snippet"
              >
                Delete
              </button>
            )}
            <button 
              onClick={() => setIsPublic(!isPublic)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md font-medium transition-colors ${isPublic ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-zinc-800 text-zinc-400 border border-zinc-700'}`}
              title="Toggle Public visibility"
            >
              {isPublic ? <FiGlobe /> : <FiLock />}
              {isPublic ? 'Public' : 'Private'}
            </button>
            <button 
              onClick={handleSave}
              disabled={!title.trim()}
              className={`px-4 py-1.5 rounded-md font-medium transition ${
                !title.trim() 
                  ? 'bg-zinc-800 cursor-not-allowed text-zinc-500' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
              title={!title.trim() ? "Title is required" : "Save Snippet"}
            >
              {existingFile ? 'Update' : 'Save'}
            </button>
          </div>
        </div>

        {/* Description Area */}
        <div className="bg-zinc-950 px-6 py-3 border-b border-zinc-800">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a problem statement or brief description (optional)..."
            className="w-full bg-transparent border-none focus:ring-0 outline-none text-zinc-300 text-sm placeholder-zinc-600 resize-none"
            rows={2}
          ></textarea>
        </div>

        {/* Editor Area */}
        <div className="flex-1 overflow-auto bg-[#0f111a]">
          <Editor
            value={code}
            onValueChange={code => setCode(code)}
            highlight={code => Prism.highlight(code, Prism.languages[language] || Prism.languages.javascript || Prism.languages.extend('javascript', {}), language)}
            padding={24}
            style={{
              fontFamily: '"Fira Code", "JetBrains Mono", monospace',
              fontSize: 14,
              color: '#c5c8c6',
              minHeight: '100%'
            }}
            className="outline-none"
          />
        </div>

      </div>
    </div>
  );
}
