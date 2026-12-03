import React from 'react';

export const BjtLabLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 32,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Chamfered precision instrument badge */}
      <path
        d="M6 2H30L34 6V30L30 34H6L2 30V6L6 2Z"
        fill="#14171C"
        stroke="#FF5A1F"
        strokeWidth="1.75"
      />
      {/* Subtle internal ring */}
      <circle cx="19" cy="18" r="10.5" stroke="#2D3542" strokeWidth="1.25" />

      {/* Base lead & vertical base bar */}
      <line x1="6" y1="18" x2="14.5" y2="18" stroke="#F1F5F9" strokeWidth="2" strokeLinecap="round" />
      <line x1="14.5" y1="11.5" x2="14.5" y2="24.5" stroke="#F1F5F9" strokeWidth="2.75" strokeLinecap="round" />

      {/* Collector lead */}
      <line x1="14.5" y1="14.5" x2="24" y2="9" stroke="#F1F5F9" strokeWidth="2" strokeLinecap="round" />
      <line x1="24" y1="9" x2="24" y2="5.5" stroke="#F1F5F9" strokeWidth="2" strokeLinecap="round" />

      {/* Emitter lead */}
      <line x1="14.5" y1="21.5" x2="24" y2="27" stroke="#F1F5F9" strokeWidth="2" strokeLinecap="round" />
      <line x1="24" y1="27" x2="24" y2="30.5" stroke="#F1F5F9" strokeWidth="2" strokeLinecap="round" />

      {/* Electric orange NPN emitter arrow */}
      <polygon points="19.5,27.2 24.5,27.3 22.3,22.8" fill="#FF5A1F" />

      {/* Terminal probe accent dot */}
      <circle cx="6.5" cy="18" r="1.6" fill="#3B7197" />
    </svg>
  );
};
