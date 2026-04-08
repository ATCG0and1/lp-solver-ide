import { motion } from 'framer-motion';

export const EtherealSnow = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-50 bg-[#F5F7FA]">
      
      {/* 1. Base Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#E1EAF6] via-[#F5F7FA] to-[#E8F0FE] opacity-80" />

      {/* 2. Soft Glowing Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#AECDF3] rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob" />
      <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-[#B5E1E6] rounded-full mix-blend-multiply filter blur-[140px] opacity-40 animate-blob animation-delay-2000" />
      <div className="absolute bottom-[-10%] left-[20%] w-[60%] h-[60%] bg-[#DCE4F2] rounded-full mix-blend-multiply filter blur-[150px] opacity-30 animate-blob animation-delay-4000" />

      {/* 3. Frost / Ambient Dust */}
      <div className="absolute inset-0 preserve-3d">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={'mote-'+i}
            className="absolute rounded-full bg-white/70 shadow-[0_0_8px_4px_rgba(255,255,255,0.4)]"
            style={{
              width: Math.random() * 4 + 2 + 'px',
              height: Math.random() * 4 + 2 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
            }}
            animate={{
              y: [0, -50 + Math.random() * 100],
              x: [0, -30 + Math.random() * 60],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: Math.random() * 8 + 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 5
            }}
          />
        ))}
      </div>
    </div>
  );
};
