import React from 'react';

export default function StatusBadge({ status, size = 'md' }) {
  const s = (status || 'submitted').toLowerCase();

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1 font-medium',
    lg: 'text-sm px-3 py-1 font-semibold'
  };

  const statusConfig = {
    'submitted': {
      bg: 'bg-slate-100 text-slate-700 border-slate-300',
      dot: 'bg-slate-400',
      label: 'Submitted'
    },
    'approved': {
      bg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      dot: 'bg-cyan-500',
      label: 'Approved'
    },
    'assigned': {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-500',
      label: 'Assigned'
    },
    'in progress': {
      bg: 'bg-blue-50 text-blue-700 border-blue-300',
      dot: 'bg-blue-600 animate-pulse',
      label: 'In Progress'
    },
    'on hold': {
      bg: 'bg-amber-50 text-amber-700 border-amber-300',
      dot: 'bg-amber-500',
      label: 'On Hold'
    },
    'completed': {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-300',
      dot: 'bg-emerald-600',
      label: 'Completed'
    },
    'rejected': {
      bg: 'bg-rose-50 text-rose-700 border-rose-300',
      dot: 'bg-rose-600',
      label: 'Rejected'
    }
  };

  const current = statusConfig[s] || statusConfig['submitted'];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${current.bg} ${sizeClasses[size]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`}></span>
      <span>{current.label}</span>
    </span>
  );
}
