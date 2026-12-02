import React from 'react';

export default function PriorityBadge({ priority, score, showScore = true, size = 'md' }) {
  const p = (priority || 'medium').toLowerCase();

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 font-bold'
  };

  if (p === 'critical') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses[size]}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
        <span className="font-bold">Critical</span>
        {showScore && score !== undefined && <span className="opacity-75 font-mono">({score})</span>}
      </span>
    );
  }

  if (p === 'high') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${sizeClasses[size]}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
        <span>High</span>
        {showScore && score !== undefined && <span className="opacity-75 font-mono">({score})</span>}
      </span>
    );
  }

  if (p === 'medium') {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 ${sizeClasses[size]}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
        <span>Medium</span>
        {showScore && score !== undefined && <span className="opacity-75 font-mono">({score})</span>}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses[size]}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
      <span>Low</span>
      {showScore && score !== undefined && <span className="opacity-75 font-mono">({score})</span>}
    </span>
  );
}
