import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { api } from '../services/api';
import { FilePlus, AlertCircle, CheckCircle, Info } from 'lucide-react';

const ApplyLeave = () => {
  const { user, updateLeaveBalances } = useContext(AuthContext);
  const navigate = useNavigate();

  const [leaveType, setLeaveType] = useState('casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to calculate days between two dates
  const calculateDays = (start, end) => {
    if (!start || !end) return 0;
    const sDate = new Date(start);
    const eDate = new Date(end);
    const diffTime = eDate - sDate;
    if (diffTime < 0) return 0;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive
    return diffDays;
  };

  const selectedBalance = user?.leaveBalances?.[leaveType] ?? 0;
  const requestedDays = calculateDays(startDate, endDate);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Field Validations
    if (!startDate || !endDate || !reason) {
      setError('Please fill in all the fields.');
      return;
    }

    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (sDate < today) {
      setError('Start date cannot be in the past.');
      return;
    }

    if (eDate < sDate) {
      setError('End date cannot be prior to start date.');
      return;
    }

    if (requestedDays > selectedBalance) {
      setError(`Insufficient leave balance. You requested ${requestedDays} days, but you only have ${selectedBalance} days available.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await api.applyLeave({
        leaveType,
        startDate,
        endDate,
        reason
      });

      setSuccess('Leave application submitted successfully! Redirecting to history...');
      // Update local state balances
      if (result.userBalances) {
        updateLeaveBalances(result.userBalances);
      }

      // Reset form
      setStartDate('');
      setEndDate('');
      setReason('');

      setTimeout(() => {
        navigate('/leave-history');
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to submit leave application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in" style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-main)' }}>
          Apply for Leave
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Select your leave category, set the dates, and submit for approval.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div style={{
          backgroundColor: 'var(--danger-bg)',
          border: `1px solid var(--danger)`,
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem 1rem',
          color: 'var(--danger)',
          fontSize: '0.85rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: 'var(--success-bg)',
          border: `1px solid var(--success)`,
          borderRadius: 'var(--radius-md)',
          padding: '0.75rem 1rem',
          color: 'var(--success)',
          fontSize: '0.85rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <CheckCircle size={16} />
          <span>{success}</span>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          {/* Leave Type Select */}
          <div className="form-group">
            <label className="form-label" htmlFor="leave-type">Leave Category</label>
            <select
              id="leave-type"
              className="form-control"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              disabled={isSubmitting}
            >
              <option value="casual">Casual Leave ({user?.leaveBalances?.casual ?? 0} left)</option>
              <option value="medical">Medical Leave ({user?.leaveBalances?.medical ?? 0} left)</option>
              <option value="paid">Paid Leave ({user?.leaveBalances?.paid ?? 0} left)</option>
            </select>
          </div>

          {/* Date Picker Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="start-date">Start Date</label>
              <input
                id="start-date"
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="end-date">End Date</label>
              <input
                id="end-date"
                type="date"
                className="form-control"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Leave Duration Info */}
          {requestedDays > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--info-bg)',
              border: `1px solid var(--info)`,
              color: 'var(--info)',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
              marginBottom: '1.25rem'
            }}>
              <Info size={16} />
              <span>
                You are requesting <strong className="mono">{requestedDays}</strong> day(s) of leave (from {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}).
              </span>
            </div>
          )}

          {/* Reason TextArea */}
          <div className="form-group">
            <label className="form-label" htmlFor="reason">Reason for Leave</label>
            <textarea
              id="reason"
              className="form-control"
              placeholder="Provide a detailed explanation for your leave request..."
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={isSubmitting}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Submission buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-cta"
              disabled={isSubmitting}
            >
              <FilePlus size={16} />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Request'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeave;
