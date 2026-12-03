import React from 'react';
import { APPLICATION_STATUSES } from '../../utils/constants';

export function StatusBadge({ status }) {
  const match = APPLICATION_STATUSES.find((s) => s.value === status);
  const color = match ? match.color : 'bg-slate-50 text-slate-700 border-slate-200';
  const label = match ? match.label : status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${color}`}>
      {label}
    </span>
  );
}
