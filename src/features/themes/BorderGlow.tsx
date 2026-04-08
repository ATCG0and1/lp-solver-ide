import React from 'react';
import { useSettingsStore } from '../../stores/settingsStore';

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
}

export const BorderGlow: React.FC<BorderGlowProps> = ({ children, className = '' }) => {
  const themeId = useSettingsStore((state: any) => state.themeId);

  if (themeId !== 'quantum-prism') {
    // In normal mode, don't generate any extra DOM structures, just pass children
    return <>{children}</>;
  }

  // In God-Tier mode, wrap with a tracking border gradient
  // The ::before pseudo-element in CSS will use the mouse coordinates
  return (
    <div className={`relative group h-full w-full ${className}`}>
      {/* 
        The underlying glowing border layer. 
        We use group-hover so the glow reveals brilliantly.
        The CSS will leverage var(--mouse-x) and var(--mouse-y) for the radial mask.
      */}
      <div 
        className="absolute inset-0 pointer-events-none rounded-[inherit] holographic-edge-layer transition-opacity duration-500 opacity-20 group-hover:opacity-100 z-10"
        aria-hidden="true" 
      />
      {children}
    </div>
  );
};
