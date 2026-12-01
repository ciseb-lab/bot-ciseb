import React from 'react';

interface CisebLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'color';
}

export const CisebLogo: React.FC<CisebLogoProps> = ({
  className = 'h-14 w-auto',
  variant = 'light',
}) => {
  const isLight = variant === 'light';

  const strokeColor = isLight ? '#00aaff' : '#005BAC';
  const subtitleColor = isLight ? '#E0F2FE' : '#005BAC';
  const starColor = isLight ? '#005BAC' : '#00aaff';
  const dividerColor = isLight ? 'rgba(0, 170, 255, 0.6)' : 'rgba(0, 91, 172, 0.75)';

  const brigendsFont = "'Brigends Expanded', 'Brigends', 'Syne', 'Orbitron', 'Montserrat', sans-serif";
  const arialFont = 'Arial, Helvetica, sans-serif';

  const gradId = `cisebTextGrad_${variant}`;
  const glowId = `cisebLogoGlow_${variant}`;
  const textColor = isLight ? `url(#${gradId})` : '#005BAC';

  return (
    <svg
      viewBox="0 0 640 228"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo CISEB - Centro de Inovação e Sustentabilidade da Educação Básica"
    >
      <defs>
        {isLight && (
          <>
            <filter id={glowId} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="2.5"
                floodColor="#005BAC"
                floodOpacity="0.45"
              />
            </filter>

            <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#cceeff" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Main Title: CISEB in Brigends Expanded */}
      <g filter={isLight ? `url(#${glowId})` : undefined}>
        <text
          x="323"
          y="114"
          textAnchor="middle"
          fill={textColor}
          stroke={textColor}
          strokeWidth="1.5"
          paintOrder="stroke fill"
          fontFamily={brigendsFont}
          fontSize="106"
          fontWeight="900"
          letterSpacing="-3"
        >
          CISEB
        </text>
      </g>

      {/* Divider with central Star */}
      <g transform="translate(0, 136)">
        <line
          x1="65"
          y1="0"
          x2="300"
          y2="0"
          stroke={dividerColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        <polygon
          points="320,-7 322.5,-1.5 328.5,-1.5 323.5,2 325.5,7.5 320,4 314.5,7.5 316.5,2 311.5,-1.5 317.5,-1.5"
          fill={starColor}
          stroke={strokeColor}
          strokeWidth="0.75"
        />

        <line
          x1="340"
          y1="0"
          x2="575"
          y2="0"
          stroke={dividerColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Subtitles in ARIAL */}
      <text
        x="321"
        y="174"
        textAnchor="middle"
        fill={subtitleColor}
        stroke={subtitleColor}
        strokeWidth="0.6"
        paintOrder="stroke fill"
        fontFamily={arialFont}
        fontSize="22.5"
        fontWeight="900"
        letterSpacing="0.3"
      >
        CENTRO DE INOVAÇÃO E SUSTENTABILIDADE
      </text>

      <text
        x="322"
        y="202"
        textAnchor="middle"
        fill={subtitleColor}
        stroke={subtitleColor}
        strokeWidth="0.6"
        paintOrder="stroke fill"
        fontFamily={arialFont}
        fontSize="22.5"
        fontWeight="900"
        letterSpacing="0.5"
      >
        DA EDUCAÇÃO BÁSICA
      </text>
    </svg>
  );
};
