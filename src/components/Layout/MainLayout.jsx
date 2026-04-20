import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function MainLayout({ children, withSidebar = false }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <div className="min-h-screen flex flex-col bg-black text-zinc-50 font-sans">
      <Navbar onMenuClick={withSidebar ? () => setIsSidebarOpen(!isSidebarOpen) : null} />
      <div className="flex flex-1 relative overflow-hidden w-full">
        {withSidebar && <Sidebar isOpen={isSidebarOpen} />}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 h-[calc(100vh-73px)] overflow-y-auto">
          {children}
        </main>
        
        {/* Mobile Sidebar Backdrop */}
        {withSidebar && isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}
      </div>
    </div>
  );
}
