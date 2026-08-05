import React, { useEffect, useState, useRef } from 'react';
import { useRoute } from 'wouter';
import { useGetRoom } from '@workspace/api-client-react';
import { io, Socket } from 'socket.io-client';
import { Users, Send, Play, Pause, SkipForward, Tv, Share2, Copy } from 'lucide-react';

interface ChatMessage {
  id: string;
  userName: string;
  message: string;
  timestamp: string;
}

export default function Room() {
  const [, params] = useRoute('/room/:code');
  const code = params?.code || '';
  
  const { data: room, isLoading, isError } = useGetRoom(code, {
    query: { enabled: !!code }
  });

  const [username, setUsername] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [tempName, setTempName] = useState('');
  
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [viewers, setViewers] = useState(1);
  
  // Dummy player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem('misaflix_username');
    if (saved) {
      setUsername(saved);
      setHasJoined(true);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!hasJoined || !code) return;

    // Connect socket
    const newSocket = io({ path: '/api/socket.io' });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join-room', { roomCode: code, userName: username });
    });

    newSocket.on('chat-message', (data: { roomCode: string; userName: string; message: string; timestamp: string }) => {
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        userName: data.userName,
        message: data.message,
        timestamp: data.timestamp
      }]);
    });

    newSocket.on('viewer-count', (count: number) => {
      setViewers(count);
    });

    newSocket.on('video-sync', (data: { event: 'play'|'pause'|'seek', currentTime: number }) => {
      if (data.event === 'play') setIsPlaying(true);
      if (data.event === 'pause') setIsPlaying(false);
      if (data.event === 'seek') setProgress(data.currentTime);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [hasJoined, code, username]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempName.trim()) return;
    sessionStorage.setItem('misaflix_username', tempName.trim());
    setUsername(tempName.trim());
    setHasJoined(true);
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !socket) return;
    socket.emit('chat-message', {
      roomCode: code,
      userName: username,
      message: chatInput.trim(),
      timestamp: new Date().toISOString()
    });
    setChatInput('');
  };

  const handlePlayPause = () => {
    if (!socket) return;
    const newState = !isPlaying;
    setIsPlaying(newState);
    socket.emit('video-sync', {
      roomCode: code,
      event: newState ? 'play' : 'pause',
      currentTime: progress
    });
  };

  const handleSeek = () => {
    if (!socket) return;
    const newProgress = Math.min(progress + 10, 100);
    setProgress(newProgress);
    socket.emit('video-sync', {
      roomCode: code,
      event: 'seek',
      currentTime: newProgress
    });
  };

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center">
      <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
    </div>;
  }

  if (isError || !room) {
    return <div className="flex-1 flex flex-col items-center justify-center">
      <h2 className="text-2xl font-bold text-white mb-2">Salle introuvable</h2>
      <p className="text-muted-foreground">La salle n'existe pas ou a été fermée.</p>
    </div>;
  }

  if (!hasJoined) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="bg-card border border-white/10 p-8 rounded-2xl w-full max-w-sm shadow-2xl text-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/30">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Rejoindre {room.name}</h2>
          <p className="text-muted-foreground text-sm mb-6">Hôte: {room.hostName}</p>
          
          <form onSubmit={handleJoin} className="space-y-4 text-left">
            <div>
              <label className="block text-sm font-medium text-white mb-1.5">Votre pseudo</label>
              <input 
                type="text"
                required
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary/50"
                placeholder="Ex: sally"
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
            >
              Rejoindre
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col lg:flex-row h-full max-h-[calc(100vh-4rem-4rem)] p-4 gap-4 overflow-hidden">
      {/* Video Area */}
      <div className="flex-1 flex flex-col min-h-[40vh] lg:min-h-0 bg-black rounded-2xl border border-white/10 overflow-hidden relative shadow-2xl">
        <div className="absolute inset-0 flex items-center justify-center">
          {room.currentMediaPoster ? (
             <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
               <img src={room.currentMediaPoster} className="absolute inset-0 w-full h-full object-cover blur-md opacity-30" alt="" />
               <img src={room.currentMediaPoster} className="h-full object-contain relative z-10" alt={room.currentMediaTitle || 'Media'} />
             </div>
          ) : (
            <div className="flex flex-col items-center text-white/30">
              <Tv className="w-20 h-20 mb-4" />
              <span className="text-lg font-medium">{room.name}</span>
              <span className="text-sm">En attente d'un média...</span>
            </div>
          )}
        </div>
        
        {/* Dummy Player Controls Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 pt-12 flex flex-col justify-end opacity-0 hover:opacity-100 transition-opacity">
          
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-white/20 rounded-full mb-4 cursor-pointer overflow-hidden relative">
            <div 
              className="absolute left-0 top-0 bottom-0 bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={handlePlayPause}
                className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
              </button>
              <button 
                onClick={handleSeek}
                className="text-white hover:text-primary transition-colors"
              >
                <SkipForward className="w-6 h-6" />
              </button>
              
              <div className="text-white font-medium ml-2">
                {room.currentMediaTitle || room.name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Sidebar */}
      <div className="w-full lg:w-80 xl:w-96 flex flex-col bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shrink-0">
        
        {/* Sidebar Header */}
        <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-white leading-none mb-1">{room.name}</h3>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                {viewers} en ligne
              </span>
              <span>Hôte: {room.hostName}</span>
            </div>
          </div>
          <button 
            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white transition-colors"
            title="Copier le lien"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
            }}
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth hide-scrollbar flex flex-col">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground text-sm opacity-60">
              <Tv className="w-8 h-8 mb-2" />
              <p>Bienvenue dans la salle !</p>
              <p>Discutez avec vos amis ici.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.userName === username;
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-[10px] text-muted-foreground mb-1 px-1">
                    {msg.userName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className={`px-4 py-2 rounded-2xl max-w-[85%] break-words text-sm ${
                    isMe 
                      ? 'bg-primary text-white rounded-tr-sm' 
                      : 'bg-white/10 text-white rounded-tl-sm border border-white/5'
                  }`}>
                    {msg.message}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-white/10 bg-white/5 shrink-0">
          <form onSubmit={sendChat} className="relative">
            <input 
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Envoyer un message..."
              className="w-full bg-black/40 border border-white/10 rounded-full pl-4 pr-12 py-2.5 text-sm text-white placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
            />
            <button 
              type="submit"
              disabled={!chatInput.trim()}
              className="absolute right-1 top-1 bottom-1 aspect-square rounded-full bg-primary flex items-center justify-center text-white hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary transition-colors shadow-lg shadow-primary/20"
            >
              <Send className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
