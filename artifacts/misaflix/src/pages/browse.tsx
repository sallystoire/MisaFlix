import React, { useState } from 'react';
import { Search, Star, Play } from 'lucide-react';
import { useListCatalogue, CatalogueItemType, ListCatalogueType } from '@workspace/api-client-react';

export default function Browse() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedType, setSelectedType] = useState<ListCatalogueType | 'all'>('all');

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: catalogue = [], isLoading } = useListCatalogue({
    type: selectedType === 'all' ? undefined : selectedType,
    search: debouncedSearch || undefined,
  });

  const getBadgeColor = (type: CatalogueItemType) => {
    switch (type) {
      case 'anime': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'series': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'film': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      default: return 'bg-white/10 text-white border-white/20';
    }
  };

  const getBadgeText = (type: CatalogueItemType) => {
    switch (type) {
      case 'anime': return 'ANIME';
      case 'series': return 'SÉRIE';
      case 'film': return 'FILM';
      default: return type.toUpperCase();
    }
  };

  return (
    <div className="w-full flex-1 container mx-auto px-4 py-8 lg:py-12">
      
      {/* Header */}
      <div className="mb-10 space-y-4 text-center">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Explorer le catalogue</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Trouvez votre prochaine obsession à regarder entre amis.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <input
            type="text"
            className="w-full pl-11 pr-4 py-3 bg-black/40 border border-white/10 rounded-full text-white placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-inner"
            placeholder="Rechercher anime, séries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-2 md:pb-0 hide-scrollbar">
          {(['all', 'anime', 'series', 'film'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                selectedType === type 
                  ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                  : 'bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              {type === 'all' ? 'Tout' : type === 'series' ? 'Séries' : type === 'film' ? 'Films' : 'Anime'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
            <div key={i} className="aspect-[2/3] rounded-2xl bg-white/5 border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : catalogue.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Aucun résultat trouvé</h3>
          <p className="text-muted-foreground">Essayez de modifier vos filtres ou votre recherche.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {catalogue.map((item) => (
            <div key={item.id} className="group relative rounded-2xl overflow-hidden bg-card border border-white/5 hover:border-white/20 transition-all hover:-translate-y-1 shadow-lg hover:shadow-2xl cursor-pointer">
              <div className="aspect-[2/3] relative bg-black/50">
                <img 
                  src={item.posterUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
                
                {/* Badge top-left */}
                <div className={`absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold border backdrop-blur-md ${getBadgeColor(item.type)}`}>
                  {getBadgeText(item.type)}
                </div>

                {/* Hover Play Button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white transform scale-90 group-hover:scale-100 transition-transform shadow-[0_0_20px_rgba(255,77,133,0.6)]">
                    <Play className="w-5 h-5 ml-1" />
                  </div>
                </div>

                {/* Content bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="font-bold text-white leading-tight line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
                    <span>{item.year}</span>
                    <span className="flex items-center gap-1 bg-black/50 px-1.5 py-0.5 rounded border border-white/10 text-yellow-500">
                      <Star className="w-3 h-3 fill-current" />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
