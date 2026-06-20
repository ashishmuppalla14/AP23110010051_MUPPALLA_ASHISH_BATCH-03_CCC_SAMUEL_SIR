import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { api } from '../services/api';
import Pagination from '../components/Pagination';
import { History, Calendar } from 'lucide-react';

const LeaveHistory = () => {
  const { user } = useContext(AuthContext);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  const fetchHistory = async (page) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getLeaveHistory(page, itemsPerPage);
      setLeaves(data.leaves || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.total || 0);
      setCurrentPage(data.currentPage || page);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to retrieve leave history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHistory(currentPage);
    }
  }, [user, currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Helper to format days duration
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
          Leave History
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Review all your submitted leave requests and their statuses.
        </p>
      </div>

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

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--primary)' }}>
            <h3>Loading history...</h3>
          </div>
        ) : leaves.length > 0 ? (
          <>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Leave Category</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Duration</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Admin Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave._id}>
                      <td style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                        {leave.leaveType}
                      </td>
                      <td className="mono">{new Date(leave.startDate).toLocaleDateString()}</td>
                      <td className="mono">{new Date(leave.endDate).toLocaleDateString()}</td>
                      <td className="mono">{getDuration(leave.startDate, leave.endDate)}</td>
                      <td>
                        <div style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={leave.reason}>
                          {leave.reason}
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${leave.status}`}>
                          {leave.status}
                        </span>
                      </td>
                      <td style={{ color: leave.remarks ? 'var(--text-main)' : 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {leave.remarks || 'No remarks provided'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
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
            <History size={48} color="var(--primary-light)" />
            <div>
              <h3 style={{ fontWeight: '600', color: 'var(--text-main)' }}>No leave records</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                You have not submitted any leave applications yet.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveHistory;
