import React from 'react';

interface SchoolLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const SchoolLogo: React.FC<SchoolLogoProps> = ({
  className = '',
  size = 'md',
  showText = false,
}) => {
  const sizeMap = {
    xs: 'w-6 h-7',
    sm: 'w-8 h-9',
    md: 'w-10 h-12',
    lg: 'w-16 h-20',
    xl: 'w-24 h-28',
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        className={`${sizeMap[size]} flex-shrink-0 drop-shadow-sm`}
        viewBox="0 0 300 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Shield Clip Path */}
          <clipPath id="shieldClip">
            <path d="M10 20 C80 5, 220 5, 290 20 C290 120, 295 240, 150 350 C5 240, 10 120, 10 20 Z" />
          </clipPath>

          {/* Text Path for FRIENDSHIP */}
          <path
            id="friendshipArc"
            d="M 55 160 A 95 95 0 0 1 245 160"
            fill="none"
          />

          {/* Banner Text Path */}
          <path
            id="bannerArc"
            d="M 45 285 Q 150 335 255 285"
            fill="none"
          />

          {/* Gradients */}
          <linearGradient id="pinkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="skyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
        </defs>

        {/* Outer Shield Outline */}
        <path
          d="M10 20 C80 5, 220 5, 290 20 C290 120, 295 240, 150 350 C5 240, 10 120, 10 20 Z"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="6"
        />

        {/* Shield Contents Clipped */}
        <g clipPath="url(#shieldClip)">
          {/* Background: Red and White Stripes */}
          <rect x="10" y="0" width="30" height="360" fill="#dc2626" />
          <rect x="40" y="0" width="30" height="360" fill="#ffffff" />
          <rect x="70" y="0" width="30" height="360" fill="#1e1b4b" />
          <rect x="100" y="0" width="30" height="360" fill="#ffffff" />
          <rect x="130" y="0" width="40" height="360" fill="#dc2626" />
          <rect x="170" y="0" width="30" height="360" fill="#ffffff" />
          <rect x="200" y="0" width="30" height="360" fill="#1e1b4b" />
          <rect x="230" y="0" width="30" height="360" fill="#ffffff" />
          <rect x="260" y="0" width="30" height="360" fill="#dc2626" />

          {/* Top Right Blue Canton with 4 White Stars */}
          <rect x="175" y="0" width="125" height="110" fill="#1e1b4b" />
          <g fill="#ffffff">
            {/* Star 1 */}
            <polygon points="195,30 198,38 206,38 200,43 202,51 195,46 188,51 190,43 184,38 192,38" />
            {/* Star 2 */}
            <polygon points="220,30 223,38 231,38 225,43 227,51 220,46 213,51 215,43 209,38 217,38" />
            {/* Star 3 */}
            <polygon points="245,30 248,38 256,38 250,43 252,51 245,46 238,51 240,43 234,38 242,38" />
            {/* Star 4 */}
            <polygon points="270,30 273,38 281,38 275,43 277,51 270,46 263,51 265,43 259,38 267,38" />
          </g>

          {/* Central Circular Emblem */}
          <circle cx="150" cy="180" r="115" fill="#f472b6" stroke="#ffffff" strokeWidth="6" />
          <circle cx="150" cy="180" r="92" fill="#1e1b4b" stroke="#fbcfe8" strokeWidth="4" />

          {/* Curving Text: FRIENDSHIP */}
          <text fill="#1e1b4b" fontSize="26" fontWeight="900" letterSpacing="4" fontFamily="sans-serif">
            <textPath href="#friendshipArc" startOffset="50%" textAnchor="middle">
              FRIENDSHIP
            </textPath>
          </text>

          {/* Lamp of Knowledge / Friendship Lamp (ตะเกียงปัญญา) */}
          <g transform="translate(150, 155)">
            {/* Leaf/Flame sprout */}
            <path d="M-55 -28 C-65 -40, -45 -48, -48 -30 Z" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2" />
            
            {/* Lamp Lid & Body */}
            <ellipse cx="-5" cy="-22" rx="28" ry="14" fill="#ffffff" stroke="#1e1b4b" strokeWidth="3" />
            <circle cx="-5" cy="-30" r="5" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2.5" />
            
            {/* Main Teapot/Lamp Belly */}
            <path
              d="M -60 -12 C -65 18, -40 28, -5 28 C 30 28, 55 18, 50 -12 C 30 -5, -40 -5, -60 -12 Z"
              fill="#ffffff"
              stroke="#1e1b4b"
              strokeWidth="4"
            />
            {/* Lamp Handle */}
            <path
              d="M 35 -10 C 65 -15, 68 20, 32 15"
              fill="none"
              stroke="#ffffff"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M 35 -10 C 65 -15, 68 20, 32 15"
              fill="none"
              stroke="#1e1b4b"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Lamp Base Stand */}
            <path d="M -30 28 L 20 28 L 24 33 L -34 33 Z" fill="#ffffff" stroke="#1e1b4b" strokeWidth="3" />
          </g>

          {/* Open Book Graphic (หนังสือเปิด) */}
          <g transform="translate(150, 222)">
            {/* Left Page */}
            <path d="M-45 -18 C-25 -22, -5 -16, 0 -10 L0 24 C-5 18, -25 12, -45 16 Z" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2.5" />
            {/* Right Page */}
            <path d="M45 -18 C25 -22, 5 -16, 0 -10 L0 24 C5 18, 25 12, 45 16 Z" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2.5" />
            {/* Book Spine Center */}
            <line x1="0" y1="-10" x2="0" y2="24" stroke="#1e1b4b" strokeWidth="2" />
            {/* Text lines in book */}
            <line x1="-38" y1="-10" x2="-8" y2="-6" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
            <line x1="-38" y1="-2" x2="-8" y2="2" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
            <line x1="-38" y1="6" x2="-8" y2="10" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
            
            <line x1="8" y1="-6" x2="38" y2="-10" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
            <line x1="8" y1="2" x2="38" y2="-2" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
            <line x1="8" y1="10" x2="38" y2="6" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3,3" />
          </g>

          {/* Yellow Banner (ริบบิ้นสีเหลือง) */}
          <path
            d="M 20 255 L 45 285 L 20 315 Q 150 365 280 315 L 255 285 L 280 255 Q 150 305 20 255 Z"
            fill="url(#goldGradient)"
            stroke="#1e1b4b"
            strokeWidth="3"
          />

          {/* Banner Text in Thai (บ้านตลาดเขตมิตรภาพที่ ๑๐๕) */}
          <text
            fill="#1e1b4b"
            fontSize="17"
            fontWeight="800"
            fontFamily="'Sarabun', 'Prompt', sans-serif"
          >
            <textPath href="#bannerArc" startOffset="50%" textAnchor="middle">
              บ้านตลาดเขตมิตรภาพที่ ๑๐๕
            </textPath>
          </text>
        </g>
      </svg>

      {showText && (
        <div className="leading-tight text-left">
          <h2 className="font-bold text-sm text-slate-800 tracking-tight">
            รร.บ้านตลาดเขตมิตรภาพที่ 105
          </h2>
          <p className="text-[11px] text-pink-600 font-semibold">
            สีประจำโรงเรียน: ชมพู - ฟ้า
          </p>
        </div>
      )}
    </div>
  );
};
