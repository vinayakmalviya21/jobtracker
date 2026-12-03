import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { applicationApi } from '../api/applicationApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate, formatEnum } from '../utils/formatters';
import {
  Building2,
  MapPin,
  Calendar,
  Briefcase,
  FileText,
  Clock,
  ArrowLeft,
  Edit2,
  Trash2,
} from 'lucide-react';

export function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    async function loadDetails() {
      try {
        setLoading(true);
        const data = await applicationApi.getApplicationById(id);
        setApplication(data);
      } catch (err) {
        setError('Application not found or you do not have permission to view it.');
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdatingStatus(true);
      const updated = await applicationApi.updateStatus(id, newStatus);
      setApplication(updated);
    } catch (err) {
      alert('Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    try {
      await applicationApi.deleteApplication(id);
      navigate('/applications');
    } catch (err) {
      alert('Failed to delete application.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading application details..." />;

  if (error || !application) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">
          {error}
        </div>
        <Link to="/applications" className="inline-flex items-center gap-1.5 text-blue-600 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to applications
        </Link>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            to={`/applications/${application.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" /> Edit
          </Link>
          <button
            onClick={() => setIsDeleting(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Banner */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="p-2.5 sm:p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
              <Building2 className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{application.companyName}</h2>
              <p className="text-slate-600 font-medium text-sm mt-0.5">{application.jobRole}</p>
            </div>
          </div>
          <div className="flex flex-col sm:items-end gap-1.5">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Status</label>
            <select
              value={application.status}
              disabled={updatingStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 sm:p-6 bg-slate-50/50 border-b border-slate-100 text-sm">
          <div>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1 mb-1">
              <MapPin className="w-3.5 h-3.5" /> Location
            </span>
            <span className="font-semibold text-slate-800">{application.jobLocation || 'Not specified'}</span>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1 mb-1">
              <Briefcase className="w-3.5 h-3.5" /> Employment Type
            </span>
            <span className="font-semibold text-slate-800">{formatEnum(application.jobType)}</span>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5" /> Applied Date
            </span>
            <span className="font-semibold text-slate-800">{formatDate(application.applicationDate)}</span>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1 mb-1">
              <Clock className="w-3.5 h-3.5 text-purple-600" /> Interview Date
            </span>
            <span className="font-semibold text-purple-700">
              {application.interviewDate ? formatDate(application.interviewDate) : 'Not scheduled'}
            </span>
          </div>
        </div>

        {/* Notes & Logs Section */}
        <div className="p-4 sm:p-6 space-y-4">
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <FileText className="w-4 h-4" /> Application Notes & Interview Prep
            </h4>
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200/80 text-sm text-slate-700 whitespace-pre-wrap min-h-[100px]">
              {application.notes ? application.notes : <span className="text-slate-400 italic">No notes added.</span>}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Created: {formatDate(application.createdAt)}</span>
            <span>Last Updated: {formatDate(application.updatedAt)}</span>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleting}
        title="Delete Job Application"
        message={`Are you sure you want to delete ${application.companyName}? All associated interview dates and notes will be permanently removed.`}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleting(false)}
      />
    </div>
  );
}
