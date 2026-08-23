import React from 'react';

const SkeletonLoader = ({ type = 'card', count = 3 }) => {
  const items = Array.from({ length: count });

  if (type === 'table') {
    return (
      <div className="w-full space-y-3 animate-pulse">
        {items.map((_, i) => (
          <div key={i} className="h-14 bg-slate-900/80 rounded-xl border border-slate-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
      {items.map((_, i) => (
        <div key={i} className="glass-card rounded-2xl p-4 space-y-4 border border-slate-800">
          <div className="h-48 bg-slate-900 rounded-xl" />
          <div className="h-5 bg-slate-900 rounded w-3/4" />
          <div className="h-4 bg-slate-900 rounded w-1/2" />
          <div className="h-10 bg-slate-900 rounded-xl" />
        </div>
      ))}
    </div>
  );
};

export default SkeletonLoader;
