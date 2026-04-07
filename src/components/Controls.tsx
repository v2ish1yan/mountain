import { useStore } from '../store';
import { Globe, Map as MapIcon } from 'lucide-react';

export function Controls() {
  const { viewMode, setViewMode } = useStore();

  return (
    <div className="absolute bottom-8 right-8 z-40 flex flex-col gap-4">
      <div className="bg-[#0F172A]/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] flex flex-col gap-2">
        <button
          onClick={() => setViewMode('3d')}
          className={`p-4 rounded-xl transition-all duration-300 flex flex-col items-center gap-2 ${
            viewMode === '3d' 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
              : 'text-white/50 hover:bg-white/5 hover:text-white border border-transparent'
          }`}
        >
          <Globe size={24} />
          <span className="text-xs font-medium tracking-wider">3D 地球</span>
        </button>
        
        <div className="w-full h-px bg-white/10" />
        
        <button
          onClick={() => setViewMode('2d')}
          className={`p-4 rounded-xl transition-all duration-300 flex flex-col items-center gap-2 ${
            viewMode === '2d' 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
              : 'text-white/50 hover:bg-white/5 hover:text-white border border-transparent'
          }`}
        >
          <MapIcon size={24} />
          <span className="text-xs font-medium tracking-wider">2D 地图</span>
        </button>
      </div>
    </div>
  );
}