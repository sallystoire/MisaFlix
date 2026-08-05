import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Tv, Globe, RefreshCcw, Search } from 'lucide-react';
import { SiDiscord } from 'react-icons/si';

export function Navbar() {
  const [location] = useLocation();
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-background/60 border-b border-white/5">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer" data-testid="link-home">
          <div className="bg-primary/20 p-2 rounded-xl group-hover:bg-primary/30 transition-colors">
            <Tv className="w-5 h-5 text-primary" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white group-hover:text-primary transition-colors">
            MisaFlix
          </span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-1">
          <Link href="/" className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${location === '/' ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`} data-testid="nav-home">
            Accueil
          </Link>
          <Link href="/browse" className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${location === '/browse' ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`} data-testid="nav-browse">
            Explorer
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button 
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-xs font-medium text-muted-foreground hover:text-white border border-white/5"
            onClick={() => setLanguage(lang => lang === 'fr' ? 'en' : 'fr')}
            data-testid="button-language"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="flex items-center gap-1.5">
              <span>{language === 'fr' ? '🇫🇷' : '🇬🇧'}</span>
              <span>{language === 'fr' ? 'Français' : 'English'}</span>
            </span>
          </button>
          
          <button className="p-2 rounded-full text-muted-foreground hover:text-white hover:bg-white/10 transition-colors" title="Refresh">
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="w-full border-t border-white/5 bg-background/80 py-8 relative z-10 mt-auto">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col md:flex-row items-center gap-2">
          <span className="text-primary font-medium">MisaFlix</span>
          <span className="hidden md:inline text-muted-foreground">•</span>
          <span className="text-sm text-muted-foreground">Créé et développé par sallystoire</span>
        </div>
        
        <a 
          href="https://discord.gg" 
          target="_blank" 
          rel="noreferrer"
          className="flex items-center gap-2 bg-[#5865F2]/10 text-[#5865F2] hover:bg-[#5865F2]/20 hover:text-white border border-[#5865F2]/20 px-4 py-2 rounded-full text-sm font-medium transition-colors"
        >
          <SiDiscord className="w-4 h-4" />
          Rejoindre le serveur
        </a>
      </div>
    </footer>
  );
}
