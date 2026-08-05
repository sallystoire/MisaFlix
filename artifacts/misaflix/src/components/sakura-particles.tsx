import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';

export function SakuraParticles() {
  const [petals, setPetals] = useState<Array<{ id: number; left: string; delay: string; duration: string; swayDuration: string; scale: number; opacity: number; shape: string }>>([]);

  useEffect(() => {
    // Generate petals only on client to avoid hydration mismatch
    const generatedPetals = Array.from({ length: 30 }).map((_, i) => {
      const isFlower = Math.random() > 0.7; // 30% chance to be a full flower shape instead of a single petal
      return {
        id: i,
        left: `${Math.random() * 100}vw`,
        delay: `${Math.random() * 15}s`,
        duration: `${10 + Math.random() * 15}s`,
        swayDuration: `${3 + Math.random() * 5}s`,
        scale: 0.3 + Math.random() * 0.7,
        opacity: 0.3 + Math.random() * 0.5,
        shape: isFlower ? 'flower' : 'petal',
      };
    });
    setPetals(generatedPetals);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true" style={{ zIndex: 1 }}>
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="sakura-petal text-pink-300 flex items-center justify-center"
          style={
            {
              left: petal.left,
              animationDelay: `${petal.delay}, ${petal.delay}`,
              animationDuration: `${petal.duration}, ${petal.swayDuration}`,
              '--sakura-scale': petal.scale,
              '--sakura-opacity': petal.opacity,
            } as React.CSSProperties
          }
        >
          {petal.shape === 'flower' ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C12 2 9 6 6 8C3 10 2 13 4 15C6 17 9 16 12 14C15 16 18 17 20 15C22 13 21 10 18 8C15 6 12 2 12 2Z" />
              <path d="M12 22C12 22 9 18 6 16C3 14 2 11 4 9C6 7 9 8 12 10C15 8 18 7 20 9C22 11 21 14 18 16C15 18 12 22 12 22Z" opacity="0.8" />
            </svg>
          ) : (
            <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor">
              <path d="M11 2C11 2 8 8 2 12C-1 14 0 16 2 15C5 13.5 10 9 12 4C13 1 11 2 11 2Z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
