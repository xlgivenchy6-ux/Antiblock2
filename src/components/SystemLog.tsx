import { useState, useEffect, useRef } from 'react';

export function SystemLog() {
  const [logs, setLogs] = useState<string[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Generate fake hex data
    const generateHex = () => {
      const chars = '0123456789ABCDEF';
      let hex = '';
      for (let i = 0; i < 16; i++) {
        hex += chars[Math.floor(Math.random() * chars.length)];
        if (i % 2 !== 0 && i < 15) hex += ' ';
      }
      return hex;
    };

    const interval = setInterval(() => {
      setLogs(prev => {
        const newLogs = [...prev, `0x${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0').toUpperCase()} ${generateHex()}`];
        if (newLogs.length > 50) return newLogs.slice(newLogs.length - 50);
        return newLogs;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex-1 overflow-y-auto text-[10px] leading-tight opacity-70 font-mono break-all">
      {logs.map((log, i) => (
        <div key={i}>{log}</div>
      ))}
      <div ref={logEndRef} />
    </div>
  );
}
