import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Edit2, Trash2, Calendar, MapPin } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, formatEnum } from '../../utils/formatters';

export function ApplicationTable({ applications = [], onDelete, onStatusChange }) {
  if (!applications.length) return null;

  return (
    <div>
      {/* Mobile Card View (< md) */}
      <div className="md:hidden space-y-3">
        {applications.map((app) => (
          <div
            key={app.id}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <Link
                  to={`/applications/${app.id}`}
                  className="font-bold text-slate-900 text-base hover:text-blue-600 transition-colors block truncate"
                >
                  {app.companyName}
                </Link>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
                  <span className="font-medium text-slate-600">{app.jobRole}</span>
                  {app.jobLocation && (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="flex items-center gap-0.5 truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{app.jobLocation}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-500">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Job Type</span>
                <span className="font-medium text-slate-700 block truncate">{formatEnum(app.jobType)}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Applied Date</span>
                <span className="font-medium text-slate-700 block">{formatDate(app.applicationDate)}</span>
              </div>
            </div>

            {app.interviewDate && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-50 px-2.5 py-1 rounded border border-purple-200">
                <Calendar className="w-3.5 h-3.5" />
                <span>Interview: {formatDate(app.interviewDate)}</span>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
              <Link
                to={`/applications/${app.id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View</span>
              </Link>
              <Link
                to={`/applications/${app.id}/edit`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </Link>
              <button
                onClick={() => onDelete(app)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View (>= md) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Company & Role</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Applied Date</th>
                <th className="py-3.5 px-4">Interview</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{app.companyName}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>{app.jobRole}</span>
                      {app.jobLocation && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {app.jobLocation}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {formatEnum(app.jobType)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {formatDate(app.applicationDate)}
                  </td>
                  <td className="py-3.5 px-4">
                    {app.interviewDate ? (
                      <div className="inline-flex items-center gap-1 text-xs font-medium text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                        <Calendar className="w-3 h-3" />
                        {formatDate(app.interviewDate)}
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        to={`/applications/${app.id}`}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/applications/${app.id}/edit`}
                        className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        title="Edit Application"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => onDelete(app)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
