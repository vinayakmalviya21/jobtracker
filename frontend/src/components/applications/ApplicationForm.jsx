import React, { useState } from 'react';
import { JOB_TYPES, APPLICATION_STATUSES } from '../../utils/constants';

export function ApplicationForm({ initialValues = {}, onSubmit, isSubmitting = false, submitLabel = 'Save Application' }) {
  const [formData, setFormData] = useState({
    companyName: initialValues.companyName || '',
    jobRole: initialValues.jobRole || '',
    jobLocation: initialValues.jobLocation || '',
    jobType: initialValues.jobType || 'FULL_TIME',
    applicationDate: initialValues.applicationDate || new Date().toISOString().split('T')[0],
    status: initialValues.status || 'APPLIED',
    interviewDate: initialValues.interviewDate || '',
    notes: initialValues.notes || '',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.companyName.trim()) errs.companyName = 'Company name is required';
    if (!formData.jobRole.trim()) errs.jobRole = 'Job role is required';
    if (!formData.applicationDate) errs.applicationDate = 'Application date is required';
    if (!formData.jobType) errs.jobType = 'Job type is required';
    if (!formData.status) errs.status = 'Status is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      interviewDate: formData.interviewDate ? formData.interviewDate : null,
      jobLocation: formData.jobLocation ? formData.jobLocation : null,
      notes: formData.notes ? formData.notes : null,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5 sm:space-y-6 max-w-2xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Company Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Company Name *
          </label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            placeholder="e.g. Google, Microsoft, Startup"
            className={`w-full px-3.5 py-2 border rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              errors.companyName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-blue-600'
            }`}
          />
          {errors.companyName && <p className="text-xs text-rose-500 mt-1">{errors.companyName}</p>}
        </div>

        {/* Job Role */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Job Role *
          </label>
          <input
            type="text"
            name="jobRole"
            value={formData.jobRole}
            onChange={handleChange}
            placeholder="e.g. SDE-1, Software Engineer"
            className={`w-full px-3.5 py-2 border rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              errors.jobRole ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-blue-600'
            }`}
          />
          {errors.jobRole && <p className="text-xs text-rose-500 mt-1">{errors.jobRole}</p>}
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Location
          </label>
          <input
            type="text"
            name="jobLocation"
            value={formData.jobLocation}
            onChange={handleChange}
            placeholder="e.g. Bangalore, Remote, Hybrid"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Job Type */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Job Type *
          </label>
          <select
            name="jobType"
            value={formData.jobType}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
          >
            {JOB_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Application Date */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Application Date *
          </label>
          <input
            type="date"
            name="applicationDate"
            value={formData.applicationDate}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.applicationDate && <p className="text-xs text-rose-500 mt-1">{errors.applicationDate}</p>}
        </div>

        {/* Status */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Status *
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Interview Date */}
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Upcoming Interview Date (Optional)
          </label>
          <input
            type="date"
            name="interviewDate"
            value={formData.interviewDate}
            onChange={handleChange}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Notes */}
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Notes / Referral Details
          </label>
          <textarea
            name="notes"
            rows="3"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add referral contacts, recruiter comments, interview round preparation tips..."
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg text-sm transition-colors shadow-sm"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
