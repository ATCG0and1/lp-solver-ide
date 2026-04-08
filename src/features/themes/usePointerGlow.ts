import { useEffect } from 'react';
import { useSettingsStore } from '../../stores/settingsStore';

const POINTER_GLOW_RADIUS_IDLE = 300;
const POINTER_GLOW_RADIUS_MAX = 480;
const POINTER_VELOCITY_NORMALIZER = 1.8;

/**
 * A global hook that tracks mouse position and injects it into CSS variables
 * so that our holographic panels can track the cursor position.
 */
export function usePointerGlow() {
  const themeId = useSettingsStore((state: any) => state.themeId);

  useEffect(() => {
    const variableHost = document.documentElement;

    const resetThemePointerVariables = () => {
      variableHost.style.removeProperty('--mouse-x');
      variableHost.style.removeProperty('--mouse-y');
      variableHost.style.removeProperty('--parallax-rotate-x');
      variableHost.style.removeProperty('--parallax-rotate-y');
      variableHost.style.removeProperty('--pointer-energy');
      variableHost.style.removeProperty('--pointer-glow-radius');
      variableHost.style.removeProperty('--pointer-depth');
    };

    const setDefaultThemePointerVariables = () => {
      const centerX = Math.round(window.innerWidth / 2);
      const centerY = Math.round(window.innerHeight / 2);

      variableHost.style.setProperty('--mouse-x', `${centerX}px`);
      variableHost.style.setProperty('--mouse-y', `${centerY}px`);
      variableHost.style.setProperty('--parallax-rotate-x', '0deg');
      variableHost.style.setProperty('--parallax-rotate-y', '0deg');
      variableHost.style.setProperty('--pointer-energy', '0');
      variableHost.style.setProperty('--pointer-depth', '0');
      variableHost.style.setProperty('--pointer-glow-radius', `${POINTER_GLOW_RADIUS_IDLE}px`);
    };

    // Only bind and compute these expensive mouse events if we're in the God-Tier theme
    if (themeId !== 'quantum-prism') {
      resetThemePointerVariables();
      return;
    }

    setDefaultThemePointerVariables();

    let lastClientX = window.innerWidth / 2;
    let lastClientY = window.innerHeight / 2;
    let lastTimestamp = performance.now();
    let pendingClientX = lastClientX;
    let pendingClientY = lastClientY;
    let hasPendingPointerEvent = false;
    let rafId: number | null = null;

    const applyPointerSignal = (clientX: number, clientY: number, now: number) => {
      const viewportWidth = Math.max(window.innerWidth, 1);
      const viewportHeight = Math.max(window.innerHeight, 1);
      const normalizedX = Math.max(-1, Math.min(1, (clientX / viewportWidth) * 2 - 1));
      const normalizedY = Math.max(-1, Math.min(1, (clientY / viewportHeight) * 2 - 1));
      const deltaTime = Math.max(now - lastTimestamp, 1);
      const velocityPxPerMs = Math.hypot(clientX - lastClientX, clientY - lastClientY) / deltaTime;
      const pointerEnergy = Math.min(1, velocityPxPerMs / POINTER_VELOCITY_NORMALIZER);
      const pointerDepth = Math.min(1, Math.hypot(normalizedX, normalizedY));
      const glowRadius =
        POINTER_GLOW_RADIUS_IDLE +
        (POINTER_GLOW_RADIUS_MAX - POINTER_GLOW_RADIUS_IDLE) * pointerEnergy;

      // Set variables globally so background and panel borders can consume the same pointer signal.
      variableHost.style.setProperty('--mouse-x', `${clientX}px`);
      variableHost.style.setProperty('--mouse-y', `${clientY}px`);
      variableHost.style.setProperty('--parallax-rotate-x', `${(-normalizedY * 0.35).toFixed(3)}deg`);
      variableHost.style.setProperty('--parallax-rotate-y', `${(normalizedX * 0.45).toFixed(3)}deg`);
      variableHost.style.setProperty('--pointer-energy', pointerEnergy.toFixed(3));
      variableHost.style.setProperty('--pointer-depth', pointerDepth.toFixed(3));
      variableHost.style.setProperty('--pointer-glow-radius', `${glowRadius.toFixed(1)}px`);

      lastClientX = clientX;
      lastClientY = clientY;
      lastTimestamp = now;
    };

    const flushPendingPointerSignal = (timestamp: number) => {
      rafId = null;
      if (!hasPendingPointerEvent) {
        return;
      }

      hasPendingPointerEvent = false;
      applyPointerSignal(pendingClientX, pendingClientY, timestamp);
    };

    const handlePointerMove = (e: MouseEvent) => {
      pendingClientX = e.clientX;
      pendingClientY = e.clientY;
      hasPendingPointerEvent = true;

      if (rafId !== null) {
        return;
      }

      rafId = window.requestAnimationFrame(flushPendingPointerSignal);
    };

    const handlePointerLeave = () => {
      variableHost.style.setProperty('--parallax-rotate-x', '0deg');
      variableHost.style.setProperty('--parallax-rotate-y', '0deg');
      variableHost.style.setProperty('--pointer-energy', '0');
      variableHost.style.setProperty('--pointer-depth', '0');
      variableHost.style.setProperty('--pointer-glow-radius', `${POINTER_GLOW_RADIUS_IDLE}px`);
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }

      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [themeId]);
}
