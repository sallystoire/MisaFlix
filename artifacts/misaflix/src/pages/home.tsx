import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Flower2, Tv, Users, Play, ArrowRight, X } from 'lucide-react';
import { useListRooms, useCreateRoom } from '@workspace/api-client-react';
import { Link } from 'wouter';

function CreateRoomModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [, setLocation] = useLocation();
  const [roomName, setRoomName] = useState('');
  const [username, setUsername] = useState('');
  
  const createRoom = useCreateRoom();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName || !username) return;
    
    createRoom.mutate({
      data: {
        name: roomName,
        hostName: username,
        isPublic: true,
      }
    }, {
      onSuccess: (room) => {
        // We'll pass the username as a state or query param, or they can just set it again in the room
        sessionStorage.setItem('misaflix_username', username);
        setLocation(`/room/${room.code}`);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-bold text-white mb-2">Créer une salle</h2>
        <p className="text-muted-foreground text-sm mb-6">Préparez-vous à regarder avec vos amis.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1.5">Nom de la salle</label>
            <input 
              type="text"
              required
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
              placeholder="Soirée Anime..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1.5">Votre pseudo</label>
            <input 
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
              placeholder="sally..."
            />
          </div>
          <button 
            type="submit"
            disabled={createRoom.isPending}
            className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25 disabled:opacity-50 mt-4"
          >
            {createRoom.isPending ? 'Création...' : 'Lancer la salle'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: rooms = [], isLoading } = useListRooms();
  const [roomCode, setRoomCode] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      setLocation(`/room/${roomCode.trim()}`);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col container mx-auto px-4 py-8 lg:py-12 gap-16">
      
      {/* Hero Section */}
      <section className="relative w-full rounded-[2rem] overflow-hidden bg-gradient-to-br from-[#1c1a2e] to-card border border-white/5 shadow-2xl p-8 md:p-12 lg:p-16 flex flex-col lg:flex-row items-center gap-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-50" />
        
        <div className="flex-1 relative z-10 space-y-6 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-semibold shadow-[0_0_15px_rgba(255,77,133,0.15)] mb-2">
            <Flower2 className="w-4 h-4" />
            MisaFlix — 美咲フリックス
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
            Regardons ensemble.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">Restez synchronisés.</span>
          </h1>
          
          <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
            Connectez votre Discord, lancez une salle et streamez vos animes, séries et films préférés en parfaite synchronisation.
          </p>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-3.5 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,77,133,0.3)] whitespace-nowrap"
            >
              Commencer
            </button>
            <form onSubmit={handleJoinByCode} className="relative flex-1 w-full max-w-sm">
              <input 
                type="text" 
                placeholder="CODE DE SALLE..." 
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3.5 text-white font-mono placeholder-white/30 focus:outline-none focus:border-white/30 pr-14"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 bottom-2 aspect-square bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-white transition-colors"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Device Art Mockup */}
        <div className="flex-1 w-full max-w-md relative z-10 flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-8 duration-1000">
          <div className="relative w-64 h-[28rem] rounded-[2.5rem] bg-[#0d0d14] border-4 border-[#1f1f2e] shadow-2xl overflow-hidden flex flex-col shadow-primary/20">
            {/* Top notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1f1f2e] rounded-b-xl z-20"></div>
            
            {/* Screen Content */}
            <div className="flex-1 flex flex-col p-4 pt-10 relative">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
              <div className="w-full aspect-video bg-black/60 rounded-xl flex items-center justify-center border border-white/5 mb-4 shadow-inner relative overflow-hidden group">
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                     <Tv className="w-6 h-6 text-primary" />
                   </div>
                </div>
              </div>
              <div className="space-y-3 flex-1">
                <div className="w-3/4 h-4 bg-white/10 rounded-full"></div>
                <div className="w-1/2 h-3 bg-white/5 rounded-full"></div>
                <div className="mt-8 space-y-2">
                  <div className="w-full h-10 bg-white/5 rounded-lg flex items-center px-3">
                    <div className="w-6 h-6 rounded-full bg-primary/20 mr-3"></div>
                    <div className="w-1/3 h-2 bg-white/10 rounded-full"></div>
                  </div>
                  <div className="w-full h-10 bg-white/5 rounded-lg flex items-center px-3">
                    <div className="w-6 h-6 rounded-full bg-white/10 mr-3"></div>
                    <div className="w-1/2 h-2 bg-white/10 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Floating decorative elements */}
          <div className="absolute -top-6 -right-6 w-20 h-20 bg-purple-500/20 blur-2xl rounded-full" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-primary/20 blur-2xl rounded-full" />
        </div>
      </section>

      {/* Live Rooms Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white tracking-tight">Salles en direct</h2>
          <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse" />
            {rooms.length} Active{rooms.length !== 1 ? 's' : ''}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 rounded-2xl bg-white/5 border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-white/5 rounded-2xl bg-card/30">
            <span className="text-4xl mb-4">🌸</span>
            <h3 className="text-xl font-bold text-white mb-2">Aucune salle active</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">Soyez le premier à lancer une soirée streaming !</p>
            <Link href="/browse" className="px-6 py-2.5 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition-colors">
              Explorer le catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map(room => (
              <Link key={room.id} href={`/room/${room.code}`}>
                <div className="group rounded-2xl bg-card border border-white/5 overflow-hidden hover:border-primary/30 transition-all hover:-translate-y-1 shadow-lg hover:shadow-primary/10 cursor-pointer flex flex-col h-full">
                  <div className="aspect-video bg-black relative flex-shrink-0">
                    {room.currentMediaPoster ? (
                      <img src={room.currentMediaPoster} alt={room.currentMediaTitle || "Media"} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-black">
                        <Tv className="w-10 h-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-xs font-medium text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {room.viewerCount}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center text-white transform scale-90 group-hover:scale-100 transition-transform shadow-[0_0_15px_rgba(255,77,133,0.5)]">
                        <Play className="w-5 h-5 ml-1" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between bg-card">
                    <div>
                      <h3 className="font-bold text-lg text-white mb-1 truncate">{room.name}</h3>
                      <p className="text-sm text-primary mb-3 truncate font-medium">Hôte: {room.hostName}</p>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <span className="truncate">
                        {room.currentMediaTitle ? `Regarde: ${room.currentMediaTitle}` : "Rien n'est en cours de lecture"}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <CreateRoomModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
