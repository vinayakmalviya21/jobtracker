import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationApi } from '../api/applicationApi';
import { ApplicationForm } from '../components/applications/ApplicationForm';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ArrowLeft } from 'lucide-react';

export function ApplicationFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditMode) {
      async function loadApp() {
        try {
          const app = await applicationApi.getApplicationById(id);
          setInitialValues(app);
        } catch (err) {
          setError('Failed to load application data. It may not exist.');
        } finally {
          setLoading(false);
        }
      }
      loadApp();
    }
  }, [id, isEditMode]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');

    try {
      if (isEditMode) {
        await applicationApi.updateApplication(id, formData);
      } else {
        await applicationApi.createApplication(formData);
      }
      navigate('/applications');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save application';
      setError(msg);
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading application..." />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {isEditMode ? `Edit Application: ${initialValues?.companyName}` : 'New Job Application'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isEditMode ? 'Update interview dates, status, or referral details' : 'Track an application submitted to a company'}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <ApplicationForm
        initialValues={initialValues || {}}
        onSubmit={handleSubmit}
        isSubmitting={submitting}
        submitLabel={isEditMode ? 'Save Changes' : 'Create Application'}
      />
    </div>
  );
}
