import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function SLACountdown({ deadline, createdAt, isCompleted, compact = false }) {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOverdue: false,
    percentElapsed: 0
  });

  useEffect(() => {
    if (!deadline) return;

    function updateTimer() {
      const now = new Date().getTime();
      const target = new Date(deadline).getTime();
      const start = createdAt ? new Date(createdAt).getTime() : target - (24 * 3600 * 1000);
      
      const totalWindow = target - start;
      const elapsed = now - start;
      const remaining = target - now;

      const percent = totalWindow > 0 ? Math.min(100, Math.max(0, Math.round((elapsed / totalWindow) * 100))) : 0;

      if (remaining <= 0) {
        const overdueMs = Math.abs(remaining);
        const hours = Math.floor(overdueMs / (1000 * 60 * 60));
        const minutes = Math.floor((overdueMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((overdueMs % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds, isOverdue: true, percentElapsed: 100 });
      } else {
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds, isOverdue: false, percentElapsed: percent });
      }
    }

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [deadline, createdAt]);

  if (isCompleted) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        SLA Fulfilled
      </span>
    );
  }

  if (compact) {
    if (timeLeft.isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 animate-pulse">
          <AlertTriangle className="w-3 h-3 text-rose-600" />
          Overdue +{timeLeft.hours}h {timeLeft.minutes}m
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${
        timeLeft.percentElapsed > 75 
          ? 'text-amber-700 bg-amber-50 border-amber-200' 
          : 'text-slate-700 bg-slate-50 border-slate-200'
      }`}>
        <Clock className="w-3 h-3" />
        {timeLeft.hours}h {timeLeft.minutes}m left
      </span>
    );
  }

  return (
    <div className={`p-3 rounded-lg border text-sm ${
      timeLeft.isOverdue 
        ? 'bg-rose-50 border-rose-200 text-rose-900' 
        : timeLeft.percentElapsed > 75 
          ? 'bg-amber-50 border-amber-200 text-amber-900' 
          : 'bg-blue-50/50 border-blue-200 text-blue-950'
    }`}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 font-semibold">
          {timeLeft.isOverdue ? (
            <>
              <AlertTriangle className="w-4 h-4 text-rose-600 animate-bounce" />
              <span>SLA Target Breached</span>
            </>
          ) : (
            <>
              <Clock className="w-4 h-4 text-blue-600" />
              <span>SLA Target Countdown</span>
            </>
          )}
        </div>
        <span className="font-mono text-xs font-bold">
          {timeLeft.isOverdue ? `+${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s Overdue` : `${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s remaining`}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-white/80 rounded-full h-2 overflow-hidden border border-slate-200">
        <div
          className={`h-full transition-all duration-500 ${
            timeLeft.isOverdue 
              ? 'bg-rose-600' 
              : timeLeft.percentElapsed > 75 
                ? 'bg-amber-500' 
                : 'bg-blue-600'
          }`}
          style={{ width: `${Math.min(100, timeLeft.percentElapsed)}%` }}
        />
      </div>
      <div className="flex justify-between text-[11px] text-slate-500 mt-1">
        <span>Window consumed: {timeLeft.percentElapsed}%</span>
        <span>Target: {deadline ? new Date(deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</span>
      </div>
    </div>
  );
}
