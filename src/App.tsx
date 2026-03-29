import { useState, useEffect } from 'react';
import { Terminal, Shield, Users, MessageSquare } from 'lucide-react';
import { WebProxy } from './components/WebProxy';
import { Chatroom } from './components/Chatroom';
import { BioDatabase } from './components/BioDatabase';
import { SystemLog } from './components/SystemLog';
import { auth, signInWithGoogle, logout } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export default function App() {
  const [activeModule, setActiveModule] = useState<'proxy' | 'chat' | 'bios'>('proxy');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="flex h-screen w-full bg-black text-[#39FF14] font-mono crt relative">
      {/* Left Sidebar - Navigation */}
      <nav className="w-64 border-r border-[#39FF14] flex flex-col p-4 z-10 bg-black/90">
        <div className="mb-8 flex items-center gap-2">
          <Terminal className="w-8 h-8" />
          <h1 className="text-xl font-bold tracking-widest">ANTIBLOCK</h1>
        </div>

        <div className="flex-1 flex flex-col gap-4">
          <button
            onClick={() => setActiveModule('proxy')}
            className={`flex items-center gap-3 p-2 text-left hover:bg-[#39FF14]/20 transition-colors ${activeModule === 'proxy' ? 'bg-[#39FF14]/20 border-l-4 border-[#39FF14]' : ''}`}
          >
            <Shield className="w-5 h-5" />
            <span>BYPASS PROXY</span>
          </button>
          <button
            onClick={() => setActiveModule('chat')}
            className={`flex items-center gap-3 p-2 text-left hover:bg-[#39FF14]/20 transition-colors ${activeModule === 'chat' ? 'bg-[#39FF14]/20 border-l-4 border-[#39FF14]' : ''}`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>ENCRYPTED CHAT</span>
          </button>
          <button
            onClick={() => setActiveModule('bios')}
            className={`flex items-center gap-3 p-2 text-left hover:bg-[#39FF14]/20 transition-colors ${activeModule === 'bios' ? 'bg-[#39FF14]/20 border-l-4 border-[#39FF14]' : ''}`}
          >
            <Users className="w-5 h-5" />
            <span>AGENT BIOS</span>
          </button>
        </div>

        <div className="mt-auto pt-4 border-t border-[#39FF14]/50">
          {user ? (
            <div className="flex flex-col gap-2">
              <span className="text-xs opacity-70 truncate">ID: {user.uid}</span>
              <button onClick={logout} className="text-sm hover:text-red-500 text-left">
                [ DISCONNECT ]
              </button>
            </div>
          ) : (
            <button onClick={signInWithGoogle} className="text-sm hover:text-white text-left animate-pulse">
              [ AUTHENTICATE ]
            </button>
          )}
        </div>
      </nav>

      {/* Center - Main Viewport */}
      <main className="flex-1 flex flex-col relative z-10 bg-black/80 overflow-hidden">
        <div className="p-2 border-b border-[#39FF14]/30 text-xs opacity-70 flex justify-between">
          <span>TERMINAL // {activeModule.toUpperCase()}</span>
          <span>STATUS: ONLINE</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {activeModule === 'proxy' && <WebProxy />}
          {activeModule === 'chat' && <Chatroom user={user} />}
          {activeModule === 'bios' && <BioDatabase user={user} />}
        </div>
      </main>

      {/* Right Sidebar - System Status Log */}
      <aside className="w-72 border-l border-[#39FF14] p-4 z-10 bg-black/90 flex flex-col">
        <h2 className="text-sm font-bold border-b border-[#39FF14]/50 pb-2 mb-4">SYSTEM LOG</h2>
        <SystemLog />
      </aside>
    </div>
  );
}
