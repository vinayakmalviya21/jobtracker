import React from 'react';
import { FolderOpen } from 'lucide-react';

export function EmptyState({ title = 'No records found', description = 'There are no items to display.', action }) {
  return (
    <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center flex flex-col items-center justify-center">
      <div className="p-3 bg-slate-100 rounded-full text-slate-400 mb-3">
        <FolderOpen className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-700">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mt-1">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
