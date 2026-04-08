import { useMemo } from 'react';
import { motion } from 'framer-motion';

export type QuantumCosmosState = 'idle' | 'solving' | 'success';

interface QuantumCosmosProps {
  activeState?: QuantumCosmosState;
}

interface FloatingParticleSpec {
  size: number;
  left: string;
  top: string;
  opacity: number;
  riseDistance: number;
  duration: number;
  delay: number;
}

interface HexParticleSpec {
  size: number;
  left: string;
  driftX: number;
  duration: number;
  delay: number;
  rotationDelta: number;
}

const FLOATING_PARTICLE_COUNT = 30;
const HEX_PARTICLE_COUNT = 15;

const COSMOS_VISUALS: Record<
  QuantumCosmosState,
  {
    base: string;
    primaryGlow: string;
    secondaryGlow: string;
    tertiaryGlow: string;
    scanTint: string;
    spotlight: string;
    particle: string;
    particleShadow: string;
    hexBorder: string;
    gridLine: string;
    pulseDuration: number;
    scanDuration: number;
    motionMultiplier: number;
  }
> = {
  idle: {
    base: '#020108',
    primaryGlow: 'rgba(88, 28, 135, 0.22)',
    secondaryGlow: 'rgba(14, 165, 233, 0.14)',
    tertiaryGlow: 'rgba(16, 185, 129, 0.12)',
    scanTint: 'rgba(236, 72, 153, 0.12)',
    spotlight: 'rgba(139, 92, 246, 0.15)',
    particle: 'rgba(34, 211, 238, 0.9)',
    particleShadow: 'rgba(34, 211, 238, 0.82)',
    hexBorder: 'rgba(217, 70, 239, 0.28)',
    gridLine: 'rgba(14, 165, 233, 0.3)',
    pulseDuration: 9,
    scanDuration: 6,
    motionMultiplier: 1,
  },
  solving: {
    base: '#130307',
    primaryGlow: 'rgba(239, 68, 68, 0.34)',
    secondaryGlow: 'rgba(234, 179, 8, 0.28)',
    tertiaryGlow: 'rgba(249, 115, 22, 0.2)',
    scanTint: 'rgba(239, 68, 68, 0.22)',
    spotlight: 'rgba(248, 113, 113, 0.23)',
    particle: 'rgba(251, 191, 36, 0.95)',
    particleShadow: 'rgba(248, 113, 113, 0.78)',
    hexBorder: 'rgba(251, 146, 60, 0.38)',
    gridLine: 'rgba(249, 115, 22, 0.34)',
    pulseDuration: 4,
    scanDuration: 2.4,
    motionMultiplier: 0.64,
  },
  success: {
    base: '#021315',
    primaryGlow: 'rgba(16, 185, 129, 0.32)',
    secondaryGlow: 'rgba(6, 182, 212, 0.22)',
    tertiaryGlow: 'rgba(45, 212, 191, 0.2)',
    scanTint: 'rgba(45, 212, 191, 0.18)',
    spotlight: 'rgba(45, 212, 191, 0.2)',
    particle: 'rgba(52, 211, 153, 0.9)',
    particleShadow: 'rgba(56, 189, 248, 0.65)',
    hexBorder: 'rgba(110, 231, 183, 0.4)',
    gridLine: 'rgba(45, 212, 191, 0.3)',
    pulseDuration: 5.2,
    scanDuration: 3.2,
    motionMultiplier: 0.78,
  },
};

function createFloatingParticleSpecs(count: number): FloatingParticleSpec[] {
  return Array.from({ length: count }, () => ({
    size: Math.random() * 3 + 1,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    opacity: Math.random() * 0.5 + 0.35,
    riseDistance: Math.random() * 200 + 100,
    duration: Math.random() * 10 + 5,
    delay: Math.random() * 10,
  }));
}

function createHexParticleSpecs(count: number): HexParticleSpec[] {
  return Array.from({ length: count }, (_, index) => ({
    size: Math.random() * 20 + 5,
    left: `${Math.random() * 100}%`,
    driftX: Math.sin(index) * 50,
    duration: Math.random() * 8 + 8,
    delay: Math.random() * 15,
    rotationDelta: Math.random() * 90,
  }));
}

export const QuantumCosmos = ({ activeState = 'idle' }: QuantumCosmosProps) => {
  const floatingParticles = useMemo(
    () => createFloatingParticleSpecs(FLOATING_PARTICLE_COUNT),
    [],
  );
  const hexParticles = useMemo(
    () => createHexParticleSpecs(HEX_PARTICLE_COUNT),
    [],
  );
  const visuals = COSMOS_VISUALS[activeState];
  const viewportHeight = typeof window === 'undefined' ? 1080 : window.innerHeight;

  return (
    <div
      className={`quantum-cosmos quantum-cosmos-state-${activeState} fixed inset-0 overflow-hidden pointer-events-none -z-50 perspective-[1000px] transition-[background-color] duration-700`}
      data-cosmos-state={activeState}
      style={{ backgroundColor: visuals.base }}
    >
      
      {/* 1. Deep Space Abyssal Glow (replaces the flat blobs) */}
      <div className="quantum-cosmos-fluid absolute inset-0 w-full h-full transition-all duration-700">
        <div 
          className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] rounded-full blur-[100px]"
          style={{
            backgroundColor: visuals.primaryGlow,
            animation: `quantum-pulse ${visuals.pulseDuration}s ease-in-out infinite`,
          }}
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-[50vw] h-[50vw] rounded-full blur-[120px]"
          style={{
            backgroundColor: visuals.secondaryGlow,
            animation: `quantum-pulse ${visuals.pulseDuration + 1.5}s ease-in-out infinite reverse`,
          }}
        />
        <div
          className="absolute -bottom-[10vh] left-[20vw] w-[45vw] h-[45vw] rounded-full blur-[130px]"
          style={{
            backgroundColor: visuals.tertiaryGlow,
            animation: `quantum-pulse ${visuals.pulseDuration + 2.4}s ease-in-out infinite`,
          }}
        />
      </div>

      {/* 2. Interactive Holographic Blueprint Grid */}
      {/* It uses the global --mouse-x and --mouse-y from usePointerGlow to illuminate the grid directly behind the cursor */}
      <div 
        className="absolute inset-[-100%] origin-center"
        style={{
          transform: 'rotateX(60deg) translateY(-100px) translateZ(-200px)',
          backgroundImage: `linear-gradient(${visuals.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${visuals.gridLine} 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(100vmax circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,1) 0%, rgba(255,255,255,0.05) 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(100vmax circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,1) 0%, rgba(255,255,255,0.05) 40%, transparent 100%)',
        }}
      >
        {/* Animated Grid Scanline */}
        <div 
          className="quantum-cosmos-grid-scan absolute inset-0 h-[200px]"
          style={{
            background: `linear-gradient(to bottom, transparent, ${visuals.scanTint}, transparent)`,
            animation: `scan ${visuals.scanDuration}s linear infinite`,
          }}
        />
      </div>

      {/* 3. Floating Digital Particles */}
      <div className="absolute inset-0">
        {floatingParticles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: particle.left,
              top: particle.top,
              opacity: particle.opacity,
              backgroundColor: visuals.particle,
              boxShadow: `0 0 10px 2px ${visuals.particleShadow}`,
            }}
            animate={{
              y: [0, -particle.riseDistance],
              opacity: [0, particle.opacity, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: particle.duration * visuals.motionMultiplier,
              repeat: Infinity,
              ease: "linear",
              delay: particle.delay,
            }}
          />
        ))}
        {/* Hexagonal falling flakes */}
        {hexParticles.map((particle, i) => (
          <motion.div
            key={`hex-${i}`}
            className="absolute border"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: particle.left,
              top: -20,
              borderColor: visuals.hexBorder,
              opacity: 0,
              transform: 'rotate(45deg)',
            }}
            animate={{
              y: [0, viewportHeight + 120],
              x: [0, particle.driftX],
              opacity: [0, 0.4, 0],
              rotate: [45, 180 + particle.rotationDelta],
            }}
            transition={{
              duration: particle.duration * visuals.motionMultiplier,
              repeat: Infinity,
              ease: "linear",
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      {/* 4. Mouse-tracking Spotlight for top level UI depth */}
      <div 
        className="quantum-cosmos-spotlight absolute inset-0 mix-blend-screen opacity-40 transition-transform duration-100"
        style={{
          background: `radial-gradient(800px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${visuals.spotlight} 0%, transparent 80%)`,
        }}
      />
    </div>
  );
};
