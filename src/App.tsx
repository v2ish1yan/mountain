import { useStore } from './store';
import { Earth3D } from './components/Earth3D';
import { Map2D } from './components/Map2D';
import { DetailsPopup } from './components/DetailsPopup';
import { Controls } from './components/Controls';
import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const { viewMode } = useStore();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0F172A] font-sans selection:bg-emerald-500/30">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-[#0F172A] to-[#0F172A]" />
      
      <AnimatePresence mode="wait">
        {viewMode === '3d' ? (
          <motion.div 
            key="3d"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 z-10"
          >
            <Suspense fallback={
              <div className="absolute inset-0 flex items-center justify-center text-emerald-500 font-mono tracking-widest animate-pulse">
                INITIALIZING SATELLITE LINK...
              </div>
            }>
              <Canvas camera={{ position: [0, 0, 15], fov: 45 }}>
                <Earth3D />
              </Canvas>
            </Suspense>
          </motion.div>
        ) : (
          <motion.div 
            key="2d"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 z-10"
          >
            <Map2D />
          </motion.div>
        )}
      </AnimatePresence>

      <Controls />
      
      {/* Details Popup Overlay */}
      <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center">
        <DetailsPopup />
      </div>

      {/* Header Overlay */}
      <header className="absolute top-0 left-0 w-full p-8 z-40 pointer-events-none flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-bold text-white tracking-tighter drop-shadow-lg uppercase font-mono">
            GEO<span className="text-emerald-500">PEAK</span>
          </h1>
          <p className="text-emerald-400/80 font-mono text-xs tracking-[0.3em] uppercase">Global Summit Explorer</p>
        </div>
      </header>
    </div>
  );
}

export default App;