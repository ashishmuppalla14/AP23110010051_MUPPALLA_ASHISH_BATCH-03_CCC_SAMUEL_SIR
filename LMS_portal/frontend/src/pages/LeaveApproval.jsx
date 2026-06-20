import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Pagination from '../components/Pagination';
import { Check, X, ShieldAlert, AlertCircle, MessageSquare } from 'lucide-react';

const LeaveApproval = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  // Selected row for inline review
  const [activeReviewId, setActiveReviewId] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const fetchPendingLeaves = async (page) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getPendingLeaves(page, itemsPerPage);
      setLeaves(data.leaves || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.total || 0);
      setCurrentPage(data.currentPage || page);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch pending leave applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingLeaves(currentPage);
  }, [currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setActiveReviewId(null);
  };

  const handleReviewClick = (leaveId) => {
    if (activeReviewId === leaveId) {
      setActiveReviewId(null);
      setRemarks('');
    } else {
      setActiveReviewId(leaveId);
      setRemarks('');
    }
  };

  const handleAction = async (leaveId, action) => {
    setError('');
    setSuccess('');
    setIsSubmittingAction(true);
    try {
      await api.actionLeave(leaveId, action, remarks);
      setSuccess(`Request successfully ${action === 'approve' ? 'approved' : 'rejected'}!`);
      setActiveReviewId(null);
      setRemarks('');
      
      // Reload current page (or adjust if no items left on page)
      fetchPendingLeaves(currentPage);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to complete review action.');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const getDuration = (start, end) => {
    const sDate = new Date(start);
    const eDate = new Date(end);
    const diffTime = Math.abs(eDate - sDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return `${diffDays} Day${diffDays > 1 ? 's' : ''}`;
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-main)' }}>
          Leave Approvals
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Review, comment, and action pending leave applications.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div style={{
          backgroundColor: 'var(--danger-bg)',
          border: `1px solid var(--danger)`,
          color: 'var(--danger)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem',
          marginBottom: '1.25rem'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: 'var(--success-bg)',
          border: `1px solid var(--success)`,
          color: 'var(--success)',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem',
          marginBottom: '1.25rem'
        }}>
          {success}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--primary)' }}>
            <h3>Loading pending leaves...</h3>
          </div>
        ) : leaves.length > 0 ? (
          <>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Category</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Duration</th>
                    <th>Reason</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => {
                    const isReviewing = activeReviewId === leave._id;
                    return (
                      <React.Fragment key={leave._id}>
                        {/* Primary info row */}
                        <tr style={{ backgroundColor: isReviewing ? 'var(--bg-main)' : '' }}>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: '600' }}>{leave.employeeId?.name || 'Unknown'}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{leave.employeeId?.email}</span>
                            </div>
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{leave.leaveType}</td>
                          <td className="mono">{new Date(leave.startDate).toLocaleDateString()}</td>
                          <td className="mono">{new Date(leave.endDate).toLocaleDateString()}</td>
                          <td className="mono">{getDuration(leave.startDate, leave.endDate)}</td>
                          <td>
                            <div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                              {leave.reason}
                            </div>
                          </td>
                          <td>
                            <button
                              className={`btn btn-sm ${isReviewing ? 'btn-secondary' : 'btn-primary'}`}
                              onClick={() => handleReviewClick(leave._id)}
                            >
                              <MessageSquare size={14} />
                              <span>{isReviewing ? 'Cancel' : 'Review'}</span>
                            </button>
                          </td>
                        </tr>

                        {/* Inline Review Drawer Row */}
                        {isReviewing && (
                          <tr>
                            <td colSpan={7} style={{ backgroundColor: 'var(--bg-main)', padding: '1.25rem 2rem border-top: 1px dashed var(--border-color)' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '600px' }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                                  <strong>Leave Request Details:</strong>
                                  <div style={{ marginTop: '0.25rem', padding: '0.5rem 0.75rem', backgroundColor: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                                    <em>"{leave.reason}"</em>
                                  </div>
                                </div>

                                <div className="form-group" style={{ marginBottom: 0 }}>
                                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Admin Remarks (Comments)</label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter reason for approval or rejection..."
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    disabled={isSubmittingAction}
                                    style={{ backgroundColor: 'white' }}
                                  />
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                  <button
                                    onClick={() => handleAction(leave._id, 'approve')}
                                    className="btn btn-primary btn-sm"
                                    disabled={isSubmittingAction}
                                    style={{ backgroundColor: 'var(--success)' }}
                                  >
                                    <Check size={14} />
                                    <span>{isSubmittingAction ? 'Processing...' : 'Approve Leave'}</span>
                                  </button>
                                  <button
                                    onClick={() => handleAction(leave._id, 'reject')}
                                    className="btn btn-danger btn-sm"
                                    disabled={isSubmittingAction}
                                  >
                                    <X size={14} />
                                    <span>{isSubmittingAction ? 'Processing...' : 'Reject Leave'}</span>
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4rem 2rem',
            textAlign: 'center',
            gap: '1rem'
          }}>
            <ShieldAlert size={48} color="var(--primary-light)" />
            <div>
              <h3 style={{ fontWeight: '600', color: 'var(--text-main)' }}>No pending reviews</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                All submitted leave applications have been reviewed.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveApproval;
