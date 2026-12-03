import React from 'react';

export function StatCard({ title, value, icon: Icon, colorClass = 'text-blue-600 bg-blue-50' }) {
  return (
    <div className="bg-white rounded-xl p-3 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow transition-shadow">
      <div className="flex items-center justify-between gap-1.5">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">{title}</p>
          <h3 className="text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 sm:mt-1">{value}</h3>
        </div>
        {Icon && (
          <div className={`p-2 sm:p-3 rounded-lg shrink-0 ${colorClass}`}>
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
