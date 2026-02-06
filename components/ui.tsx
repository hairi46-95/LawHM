import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-slate-900 rounded-xl shadow-lg border border-amber-500/10 ${className}`}>
    {children}
  </div>
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'outline' }> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-amber-500 text-black font-bold hover:bg-amber-400 shadow-lg shadow-amber-900/20 hover:shadow-amber-500/20",
    secondary: "bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700",
    danger: "bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-900/20",
    outline: "border border-amber-600 text-amber-500 hover:bg-amber-500/10"
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Badge: React.FC<{ status: string }> = ({ status }) => {
  let colorClass = "bg-slate-800 text-slate-400 border-slate-700";
  
  switch (status) {
    case 'Hadir':
    case 'Lulus':
      colorClass = "bg-emerald-950/50 text-emerald-400 border border-emerald-800/50";
      break;
    case 'Lewat':
    case 'Pending':
      colorClass = "bg-amber-950/50 text-amber-400 border border-amber-800/50";
      break;
    case 'Tidak Hadir':
    case 'Ditolak':
      colorClass = "bg-red-950/50 text-red-400 border border-red-800/50";
      break;
  }

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${colorClass}`}>
      {status}
    </span>
  );
};

export const Logo: React.FC<{ className?: string }> = ({ className = "h-12 w-auto" }) => (
  <svg viewBox="0 0 120 60" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
    
    {/* H - Yellow */}
    <path d="M10 10 V50 H22 V35 H42 V50 H54 V10 H42 V25 H22 V10 H10 Z" fill="url(#gold-grad)" filter="url(#glow)" />
    
    {/* M - White */}
    <path d="M60 10 V50 H72 V25 L82 45 L92 25 V50 H104 V10 H90 L82 30 L74 10 H60 Z" fill="#f8fafc" />
    
    {/* Swoosh 1 */}
    <path d="M5 45 Q 60 75 115 25" fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    
    {/* Swoosh 2 */}
    <path d="M115 15 Q 60 -15 5 35" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
  </svg>
);