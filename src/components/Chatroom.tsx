import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { User } from 'firebase/auth';

interface ChatMessage {
  id: string;
  text: string;
  sender: string;
  timestamp: string;
}

export function Chatroom({ user }: { user: User | null }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Connect to the same host that serves the page
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('chat_message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    newSocket.on('typing', (data: { sender: string; isTyping: boolean }) => {
      setTypingUsers((prev) => {
        const newSet = new Set(prev);
        if (data.isTyping) {
          newSet.add(data.sender);
        } else {
          newSet.delete(data.sender);
        }
        return newSet;
      });
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTyping = () => {
    if (!socket || !user) return;
    socket.emit('typing', { sender: user.displayName || 'Anonymous', isTyping: true });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing', { sender: user.displayName || 'Anonymous', isTyping: false });
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket || !user) return;

    socket.emit('chat_message', {
      text: input,
      sender: user.displayName || 'Anonymous',
    });
    setInput('');
    socket.emit('typing', { sender: user.displayName || 'Anonymous', isTyping: false });
  };

  if (!user) {
    return (
      <div className="h-full flex items-center justify-center border border-[#39FF14]/30">
        <span className="animate-pulse text-red-500">[ AUTHENTICATION REQUIRED FOR SECURE COMMS ]</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border border-[#39FF14]/30 bg-black/50 p-4">
      <div className="flex-1 overflow-y-auto mb-4 font-mono text-sm space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-4">
            <span className="opacity-50">[{new Date(msg.timestamp).toLocaleTimeString()}]</span>
            <span className="font-bold text-[#39FF14]/80">&lt;{msg.sender}&gt;</span>
            <span className="text-[#39FF14]">{msg.text}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {typingUsers.size > 0 && (
        <div className="text-xs opacity-70 mb-2 h-4">
          {Array.from(typingUsers).map((u, i) => (
            <span key={i} className="glitch mr-2 inline-block">
              {u} is typing...
            </span>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#39FF14]/30 pt-4">
        <span className="text-[#39FF14] font-bold">&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleTyping();
          }}
          className="flex-1 bg-transparent border-none outline-none text-[#39FF14] placeholder-[#39FF14]/30 font-mono focus:ring-0"
          placeholder="TRANSMIT MESSAGE..."
          autoFocus
        />
      </form>
    </div>
  );
}
