import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationApi } from '../api/applicationApi';
import { ApplicationTable } from '../components/applications/ApplicationTable';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { APPLICATION_STATUSES } from '../utils/constants';
import { PlusCircle, Search, Filter, RotateCcw } from 'lucide-react';

export function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchApplications = async (searchParam = search, statusParam = status) => {
    try {
      setLoading(true);
      const data = await applicationApi.getApplications({
        search: searchParam,
        status: statusParam,
      });
      setApplications(data);
    } catch (err) {
      alert('Failed to fetch applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchApplications(search, status);
  };

  const handleStatusFilter = (newStatus) => {
    setStatus(newStatus);
    fetchApplications(search, newStatus);
  };

  const handleReset = () => {
    setSearch('');
    setStatus('');
    fetchApplications('', '');
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await applicationApi.deleteApplication(deleteTarget.id);
      setDeleteTarget(null);
      fetchApplications(search, status);
    } catch (err) {
      alert('Failed to delete application.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Job Applications</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage, filter, and track all your target companies</p>
        </div>
        <Link
          to="/applications/new"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-sm w-full sm:w-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Application</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company or role (press Enter)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
        </form>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <select
              value={status}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="w-full sm:w-auto pl-3 pr-8 py-2 border border-slate-300 rounded-lg text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="">All Statuses</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {(search || status) && (
            <button
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
              title="Reset Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Applications Content */}
      {loading ? (
        <LoadingSpinner text="Fetching job applications..." />
      ) : applications.length > 0 ? (
        <ApplicationTable
          applications={applications}
          onDelete={(app) => setDeleteTarget(app)}
        />
      ) : (
        <EmptyState
          title={search || status ? 'No matching applications' : 'No applications found'}
          description={
            search || status
              ? 'Try modifying your search keywords or status filter.'
              : 'Add your first job application to get started.'
          }
          action={
            search || status ? (
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg"
              >
                Clear Filters
              </button>
            ) : (
              <Link
                to="/applications/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700"
              >
                <PlusCircle className="w-4 h-4" /> Add Application
              </Link>
            )
          }
        />
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Job Application"
        message={`Are you sure you want to permanently delete the application for ${deleteTarget?.companyName}?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
