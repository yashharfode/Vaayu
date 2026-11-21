'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'good' | 'satisfactory' | 'moderate' | 'poor' | 'very_poor' | 'severe' | 'outline' | 'info';
}

export function Badge({ className, variant = 'info', children, ...props }: BadgeProps) {
  const variantStyles = {
    good: 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/50',
    satisfactory: 'bg-lime-950/80 text-lime-300 border border-lime-700/50',
    moderate: 'bg-amber-950/80 text-amber-300 border border-amber-700/50',
    poor: 'bg-orange-950/80 text-orange-300 border border-orange-700/50',
    very_poor: 'bg-red-950/80 text-red-300 border border-red-700/50',
    severe: 'bg-rose-950 text-rose-200 border-2 border-rose-600 font-bold animate-pulse',
    outline: 'border border-slate-700 text-slate-300 bg-slate-800/40',
    info: 'bg-cyan-950/60 text-cyan-300 border border-cyan-800/40',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide transition-colors',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
