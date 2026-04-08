import { motion } from 'framer-motion';

export const CrimsonMatrix = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-50 bg-[#050000]">
      
      {/* 1. Deep Red Vignette */}
      <div className="absolute inset-0 w-full h-full shadow-[inset_0_0_150px_rgba(255,0,0,0.15)]" />

      {/* 2. Interactive Terminal Scanlines */}
      <div 
        className="absolute inset-[0%] origin-center opacity-30"
        style={{
          backgroundImage: 'linear-gradient(transparent 50%, rgba(255, 0, 0, 0.1) 50%)',
          backgroundSize: '100% 4px',
          maskImage: 'radial-gradient(100vmax circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,1) 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(100vmax circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,1) 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
        }}
      >
      </div>

      {/* 3. Falling Binary / Code Rain */}
      <div className="absolute inset-0 preserve-3d">
        {[...Array(40)].map((_, i) => {
          const char = Math.random() > 0.5 ? '1' : '0';
          return (
            <motion.div
              key={'bin-'+i}
              className="absolute text-red-600/60 font-mono text-xs font-bold font-glow"
              style={{
                left: Math.random() * 100 + '%',
                top: -20,
              }}
              animate={{
                y: [0, 800],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear",
                delay: 1,
              }}
            >
              {char}
            </motion.div>
          );
        })}
      </div>

      {/* 4. Mouse-tracking Laser Spotlight */}
      <div 
        className="absolute inset-0 mix-blend-screen opacity-50"
        style={{
          background: 'radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255, 0, 0, 0.15) 0%, transparent 80%)'
        }}
      />
    </div>
  );
};
