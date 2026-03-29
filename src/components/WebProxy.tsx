import React, { useState } from 'react';
import { Terminal } from 'lucide-react';

export function WebProxy() {
  const [inputUrl, setInputUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let url = inputUrl.trim();
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    setActiveUrl(url);
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center gap-2 border border-[#39FF14] p-2 bg-black/50">
        <Terminal className="w-5 h-5 text-[#39FF14]" />
        <form onSubmit={handleSubmit} className="flex-1">
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="ENTER TARGET URL (e.g. example.com)"
            className="w-full bg-transparent border-none outline-none text-[#39FF14] placeholder-[#39FF14]/50 font-mono focus:ring-0"
            autoFocus
          />
        </form>
      </div>

      <div className="flex-1 border border-[#39FF14]/50 relative bg-white/5">
        {activeUrl ? (
          <iframe
            src={`/api/proxy?url=${encodeURIComponent(activeUrl)}`}
            className="w-full h-full border-none"
            title="Proxy View"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-50">
            <span className="animate-pulse">[ AWAITING TARGET ]</span>
          </div>
        )}
      </div>
    </div>
  );
}
