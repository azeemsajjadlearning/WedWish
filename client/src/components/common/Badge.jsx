import React from 'react';

export const Badge = ({ children, variant = 'champagne', className = '' }) => {
  const variants = {
    champagne: 'bg-champagne-100 text-burgundy-900 border-champagne-300',
    burgundy: 'bg-burgundy-100 text-burgundy-800 border-burgundy-300',
    emerald: 'bg-emerald-50 text-emerald-850 border-emerald-300',
    gold: 'bg-gradient-to-r from-champagne-400 to-champagne-500 text-white border-champagne-600 font-semibold',
    free: 'bg-neutral-100 text-neutral-700 border-neutral-300',
    premium: 'bg-champagne-200 text-burgundy-900 border-champagne-400 font-semibold',
    pro: 'bg-gradient-to-r from-burgundy-700 to-burgundy-900 text-champagne-200 border-champagne-500 font-semibold',
    available: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    claimed: 'bg-burgundy-50 text-burgundy-700 border-burgundy-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant] || variants.champagne} ${className}`}
    >
      {children}
    </span>
  );
};
