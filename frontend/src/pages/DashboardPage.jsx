import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/dashboardApi';
import { applicationApi } from '../api/applicationApi';
import { StatCard } from '../components/common/StatCard';
import { ApplicationTable } from '../components/applications/ApplicationTable';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { formatDate } from '../utils/formatters';
import {
  Briefcase,
  FileCheck2,
  CalendarCheck,
  Award,
  XCircle,
  PlusCircle,
  Calendar,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [sumData, appsData] = await Promise.all([
        dashboardApi.getSummary(),
        applicationApi.getApplications(),
      ]);
      setSummary(sumData);
      setRecentApps(appsData.slice(0, 5));
    } catch (err) {
      setError('Failed to load dashboard metrics. Ensure backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await applicationApi.deleteApplication(deleteTarget.id);
      setDeleteTarget(null);
      fetchDashboardData();
    } catch (err) {
      alert('Failed to delete application.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading dashboard metrics..." />;

  if (error) {
    return (
      <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner with Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 sm:p-6 text-white shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Your Job Search Headquarters</h2>
          <p className="text-blue-100 text-xs sm:text-sm mt-1">
            Real-time pipeline statistics calculated directly from your active applications.
          </p>
        </div>
        <Link
          to="/applications/new"
          className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 hover:bg-blue-50 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shrink-0 shadow-sm w-full sm:w-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Application</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
        <StatCard
          title="Total"
          value={summary?.totalApplications ?? 0}
          icon={TrendingUp}
          colorClass="text-slate-700 bg-slate-100"
        />
        <StatCard
          title="Applied"
          value={summary?.applied ?? 0}
          icon={Briefcase}
          colorClass="text-blue-600 bg-blue-50"
        />
        <StatCard
          title="Assessment"
          value={summary?.assessment ?? 0}
          icon={FileCheck2}
          colorClass="text-amber-600 bg-amber-50"
        />
        <StatCard
          title="Interview"
          value={summary?.interview ?? 0}
          icon={CalendarCheck}
          colorClass="text-purple-600 bg-purple-50"
        />
        <StatCard
          title="Selected"
          value={summary?.selected ?? 0}
          icon={Award}
          colorClass="text-emerald-600 bg-emerald-50"
        />
        <StatCard
          title="Rejected"
          value={summary?.rejected ?? 0}
          icon={XCircle}
          colorClass="text-rose-600 bg-rose-50"
        />
      </div>

      {/* Upcoming Interviews & Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Interviews Card */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Upcoming Interviews</h3>
            </div>
            <span className="text-xs bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded-full border border-purple-200">
              {summary?.upcomingInterviews?.length || 0}
            </span>
          </div>

          {summary?.upcomingInterviews?.length > 0 ? (
            <div className="space-y-3">
              {summary.upcomingInterviews.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg hover:border-purple-300 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">{item.companyName}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{item.jobRole}</p>
                    </div>
                    <span className="text-xs font-semibold text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded">
                      {formatDate(item.interviewDate)}
                    </span>
                  </div>
                  <div className="mt-2 text-right">
                    <Link
                      to={`/applications/${item.id}`}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      View notes →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium">No upcoming interviews scheduled</p>
              <p className="text-xs text-slate-400 mt-1">Set an interview date on any application to see it here.</p>
            </div>
          )}
        </div>

        {/* Recent Applications Card */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Recent Applications</h3>
              <Link
                to="/applications"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View all ({summary?.totalApplications || 0}) <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentApps.length > 0 ? (
              <ApplicationTable
                applications={recentApps}
                onDelete={(app) => setDeleteTarget(app)}
              />
            ) : (
              <EmptyState
                title="No job applications logged yet"
                description="Start tracking your job search by adding your first application."
                action={
                  <Link
                    to="/applications/new"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Add First Application
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Application"
        message={`Are you sure you want to delete your application for ${deleteTarget?.companyName}? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
