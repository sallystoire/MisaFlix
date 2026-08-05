import { Link } from 'wouter';
import { Tv } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-xl shadow-primary/10">
        <Tv className="w-12 h-12 text-primary/80" />
      </div>
      <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">404 - Not Found</h1>
      <p className="text-lg text-muted-foreground max-w-md mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link href="/" className="px-8 py-3 bg-secondary text-secondary-foreground font-medium rounded-full hover:bg-secondary/80 transition-colors shadow-lg shadow-secondary/20">
        Back to Home
      </Link>
    </div>
  );
}
