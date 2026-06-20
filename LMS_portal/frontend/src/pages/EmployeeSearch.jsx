import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Pagination from '../components/Pagination';
import { Search, Users, ShieldAlert, Trash2 } from 'lucide-react';

const EmployeeSearch = () => {
  const [employees, setEmployees] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 5;

  const fetchEmployees = async (search = '', page = 1) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getEmployees(search, page, itemsPerPage);
      setEmployees(data.employees || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.total || 0);
      setCurrentPage(data.currentPage || page);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to search employees.');
    } finally {
      setLoading(false);
    }
  };

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEmployees(searchQuery, 1);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handlePageChange = (page) => {
    fetchEmployees(searchQuery, page);
  };

  const handleDelete = async (employeeId, employeeName) => {
    if (window.confirm(`Are you sure you want to delete ${employeeName}? This will also delete all their leave requests.`)) {
      try {
        setError('');
        setSuccess('');
        await api.deleteEmployee(employeeId);
        setSuccess(`Successfully deleted employee "${employeeName}".`);
        const isLastItemOnPage = employees.length === 1 && currentPage > 1;
        const pageToLoad = isLastItemOnPage ? currentPage - 1 : currentPage;
        fetchEmployees(searchQuery, pageToLoad);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Failed to delete employee.');
      }
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-main)' }}>
            Search Employees
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Search active profiles and view overall leave balance records.
          </p>
        </div>

        {/* Search Input Box */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search size={16} style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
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
            <h3>Retrieving employee accounts...</h3>
          </div>
        ) : employees.length > 0 ? (
          <>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee Details</th>
                    <th>Account Role</th>
                    <th>Casual Leave Bal.</th>
                    <th>Medical Leave Bal.</th>
                    <th>Paid Leave Bal.</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp._id}>
                      <td className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        #{emp._id.slice(-6).toUpperCase()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '600' }}>{emp.name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{emp.email}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{
                          textTransform: 'uppercase',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          color: emp.role === 'admin' ? 'var(--primary-dark)' : 'var(--text-muted)'
                        }}>
                          {emp.role}
                        </span>
                      </td>
                      <td className="mono" style={{ textAlign: 'center', fontWeight: '500' }}>
                        {emp.role === 'admin' ? '—' : `${emp.leaveBalances?.casual ?? 0} / 12`}
                      </td>
                      <td className="mono" style={{ textAlign: 'center', fontWeight: '500' }}>
                        {emp.role === 'admin' ? '—' : `${emp.leaveBalances?.medical ?? 0} / 8`}
                      </td>
                      <td className="mono" style={{ textAlign: 'center', fontWeight: '500' }}>
                        {emp.role === 'admin' ? '—' : `${emp.leaveBalances?.paid ?? 0} / 15`}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(emp._id, emp.name)}
                          style={{
                            padding: '0.35rem 0.5rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'transparent',
                            color: 'var(--danger)',
                            border: '1.5px solid rgba(220, 38, 38, 0.2)',
                            borderRadius: '6px',
                            minHeight: 'auto'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--danger-bg)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                          title="Delete Employee"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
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
              <h3 style={{ fontWeight: '600', color: 'var(--text-main)' }}>No matching employees</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                We couldn't find any user profiles matching "{searchQuery}".
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeSearch;
