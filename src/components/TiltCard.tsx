import { useState, type MouseEvent, type ReactNode } from 'react';
import { computeCardTilt } from '../utils/contact';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}

export function TiltCard({ children, className = '', maxDeg = 6 }: TiltCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const next = computeCardTilt(
      e.clientX - rect.left,
      e.clientY - rect.top,
      rect.width,
      rect.height,
      maxDeg
    );
    setTilt({ ...next, active: true });
  };

  const handleLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{
        transform: tilt.active
          ? `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(0)`
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)',
      }}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(212, 168, 83, 0.14), transparent 65%)`,
        }}
      />
    </div>
  );
}
