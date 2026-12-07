import React from 'react';

interface GuppyLogoProps {
  className?: string;
  variant?: 'dark' | 'light';
}

/**
 * Custom Delta-Tail Guppy Fish SVG emblem.
 * Strictly uses the 3-color GuppyHub palette: Abyssal Navy (#0B2538), Coral (#DF4A2E), Pearl (#FFFFFF).
 */
export const GuppyLogo: React.FC<GuppyLogoProps> = ({
  className = 'w-9 h-9',
  variant = 'dark',
}) => {
  const bodyColor = variant === 'dark' ? '#0B2538' : '#FFFFFF';
  const eyeColor = variant === 'dark' ? '#FFFFFF' : '#0B2538';

  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GuppyHub Emblem"
    >
      {/* Flowing Delta Caudal Tail (Coral Guppy Accent) */}
      <path
        d="M23 24L4 8C2.5 13 2 18.5 2 24C2 29.5 2.5 35 4 40L23 24Z"
        fill="#DF4A2E"
      />
      {/* Dorsal Fin (Coral Accent) */}
      <path
        d="M27 17C29 10 35 7 40 9C38 13 35 16 32 18L27 17Z"
        fill="#DF4A2E"
        opacity="0.9"
      />
      {/* Sleek Guppy Body */}
      <path
        d="M21 24C25 18 34 15 44 16C52 17 58 20.5 61 24C58 27.5 52 31 44 32C34 33 25 30 21 24Z"
        fill={bodyColor}
      />
      {/* Ventral Fin */}
      <path
        d="M34 31L27 38C31 38 35 36 38 32L34 31Z"
        fill={bodyColor}
        opacity="0.85"
      />
      {/* Eye */}
      <circle cx="51.5" cy="22.5" r="2.2" fill={eyeColor} />
      <circle cx="52.2" cy="22.2" r="0.9" fill="#DF4A2E" />
    </svg>
  );
};
