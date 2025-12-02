import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

export const Header: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <header className="w-full bg-white border-b-4 border-brand-green shadow-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-brand-purple"></div>
      <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col items-center justify-center text-center">
        
        {/* Logo - Updated to use Image with Fallback */}
        <div className="relative mb-4 group cursor-pointer transition-transform hover:scale-105">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-brand-purple flex items-center justify-center shadow-xl border-4 border-white ring-2 ring-brand-purple/20 z-10 relative overflow-hidden group-hover:ring-brand-green transition-all duration-300 text-white">
                {!imgError ? (
                   <img 
                     src="logo.png" 
                     alt="Beco do Açaí" 
                     className="w-full h-full object-contain p-1 filter drop-shadow-sm"
                     onError={() => setImgError(true)}
                   />
                ) : (
                   <div className="flex flex-col items-center justify-center animate-in fade-in duration-500 select-none">
                      <Leaf className="w-10 h-10 sm:w-12 sm:h-12 mb-1 text-brand-green fill-current" />
                      <span className="text-3xl sm:text-4xl font-black tracking-tighter leading-none text-white">BECO</span>
                      <span className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-white/80">Do Açaí</span>
                   </div>
                )}
            </div>
            
            {/* Decorative Outer Ring */}
            <div className="absolute -inset-4 border-2 border-brand-green/30 rounded-full scale-90 group-hover:scale-100 transition-transform duration-500"></div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-purple uppercase tracking-tighter mb-1 drop-shadow-sm">
          Beco do Açaí
        </h1>
        <p className="text-brand-green font-bold text-sm sm:text-base tracking-widest uppercase bg-stone-100 px-4 py-1 rounded-full border border-stone-200">
          O Verdadeiro Sabor
        </p>
      </div>
    </header>
  );
};