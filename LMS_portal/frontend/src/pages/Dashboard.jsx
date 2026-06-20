import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { api } from '../services/api';
import StatCard from '../components/StatCard';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Users, 
  TrendingUp, 
  CalendarDays,
  PlusCircle,
  ClipboardList
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    totalEmployees: 0,
    history: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (user?.role === 'admin') {
          // Admin details
          const statsRes = await api.getLeaveStats();
          
          setStats({
            pendingCount: statsRes.pendingCount || 0,
            approvedCount: statsRes.approvedCount || 0,
            rejectedCount: statsRes.rejectedCount || 0,
            totalEmployees: statsRes.totalEmployees || 0,
            history: statsRes.recentLeaves || []
          });
        } else if (user?.role === 'employee') {
          // Employee details
          const historyRes = await api.getLeaveHistory(1, 5);
          
          let pending = 0;
          let approved = 0;
          let rejected = 0;
          
          // Process statistics from user's history
          // In a real system, the server might return overall statistics,
          // but we can parse historyRes or load balances directly
          historyRes.leaves.forEach(l => {
            if (l.status === 'pending') pending++;
            else if (l.status === 'approved') approved++;
            else if (l.status === 'rejected') rejected++;
          });

          setStats({
            pendingCount: pending,
            approvedCount: approved,
            rejectedCount: rejected,
            totalEmployees: 0,
            history: historyRes.leaves || []
          });
        }
      } catch (err) {
        console.error("Error fetching dashboard statistics:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--primary)' }}>
        <h3>Loading dashboard details...</h3>
      </div>
    );
  }

  // Calculate leave percentages for employee
  const casualMax = 12;
  const medicalMax = 8;
  const paidMax = 15;

  const casualBal = user?.leaveBalances?.casual ?? 0;
  const medicalBal = user?.leaveBalances?.medical ?? 0;
  const paidBal = user?.leaveBalances?.paid ?? 0;

  const casualUsed = casualMax - casualBal;
  const medicalUsed = medicalMax - medicalBal;
  const paidUsed = paidMax - paidBal;

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Welcome Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-main)' }}>
            Welcome back, {user?.name}!
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            {user?.role === 'admin' 
              ? 'Here is an overview of company leave requests and employees.' 
              : 'Here is your leave summary, balances, and recent requests.'}
          </p>
        </div>

        {/* Action Button */}
        <div>
          {user?.role === 'employee' ? (
            <button className="btn btn-cta" onClick={() => navigate('/apply-leave')}>
              <PlusCircle size={18} />
              <span>Apply for Leave</span>
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => navigate('/approvals')}>
              <ClipboardList size={18} />
              <span>Review Requests</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        {user?.role === 'employee' ? (
          <>
            <StatCard 
              title="Casual Leave Balance" 
              value={`${casualBal} / ${casualMax}`} 
              icon={CalendarDays} 
              colorClass="primary" 
              subtitle={`${casualUsed} Days Taken`} 
            />
            <StatCard 
              title="Medical Leave Balance" 
              value={`${medicalBal} / ${medicalMax}`} 
              icon={CalendarDays} 
              colorClass="info" 
              subtitle={`${medicalUsed} Days Taken`} 
            />
            <StatCard 
              title="Paid Leave Balance" 
              value={`${paidBal} / ${paidMax}`} 
              icon={CalendarDays} 
              colorClass="success" 
              subtitle={`${paidUsed} Days Taken`} 
            />
          </>
        ) : (
          <>
            <StatCard 
              title="Total Employees" 
              value={stats.totalEmployees} 
              icon={Users} 
              colorClass="primary" 
            />
            <StatCard 
              title="Pending Reviews" 
              value={stats.pendingCount} 
              icon={Clock} 
              colorClass="warning" 
            />
            <StatCard 
              title="Leaves Approved" 
              value={stats.approvedCount || stats.history.filter(l => l.status === 'approved').length} 
              icon={CheckCircle} 
              colorClass="success" 
            />
            <StatCard 
              title="Leaves Rejected" 
              value={stats.rejectedCount || stats.history.filter(l => l.status === 'rejected').length} 
              icon={XCircle} 
              colorClass="danger" 
            />
          </>
        )}
      </div>

      {/* Leave Statistics Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Module: Leave Statistics visual representation */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={18} color="var(--primary)" />
            <span>Leave Statistics</span>
          </h2>
          
          {user?.role === 'employee' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  <span>Casual Leaves</span>
                  <strong>{Math.round((casualUsed / casualMax) * 100)}% Used</strong>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${(casualUsed / casualMax) * 100}%`, height: '100%', backgroundColor: 'var(--primary)', borderRadius: '4px' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  <span>Medical Leaves</span>
                  <strong>{Math.round((medicalUsed / medicalMax) * 100)}% Used</strong>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${(medicalUsed / medicalMax) * 100}%`, height: '100%', backgroundColor: 'var(--info)', borderRadius: '4px' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  <span>Paid Leaves</span>
                  <strong>{Math.round((paidUsed / paidMax) * 100)}% Used</strong>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${(paidUsed / paidMax) * 100}%`, height: '100%', backgroundColor: 'var(--success)', borderRadius: '4px' }}></div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)' }}>
                <span>Active Employees</span>
                <strong className="mono">{stats.totalEmployees}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)' }}>
                <span>Unreviewed Requests</span>
                <strong className="mono" style={{ color: 'var(--warning)' }}>{stats.pendingCount}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)' }}>
                <span>Recent Actions</span>
                <strong className="mono" style={{ color: 'var(--success)' }}>
                  {stats.history.length} Loaded
                </strong>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
                Admin panels retrieve metrics directly from live collections.
              </div>
            </div>
          )}
        </div>

        {/* Quick Help Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.75rem' }}>
              LMS Quick Guidelines
            </h2>
            <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>Leaves must be applied at least 24 hours prior to starting.</li>
              <li>A maximum of 5 consecutive casual leaves is allowed.</li>
              <li>Medical leaves require validation for periods exceeding 3 days.</li>
              <li>Approvals are processed by the HR administration panel instantly.</li>
            </ul>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button 
              className="btn btn-secondary btn-sm" 
              style={{ flex: 1 }} 
              onClick={() => navigate(user?.role === 'admin' ? '/employees' : '/leave-history')}
            >
              {user?.role === 'admin' ? 'Search Employees' : 'View History'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activities / Tables section */}
      <div className="card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '1rem' }}>
          {user?.role === 'admin' ? 'Recent Leave Applications' : 'Your Recent Leaves'}
        </h2>
        {stats.history && stats.history.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {user?.role === 'admin' && <th>Employee</th>}
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.history.slice(0, 5).map((leave) => (
                  <tr key={leave._id}>
                    {user?.role === 'admin' && (
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '500' }}>{leave.employeeId?.name || 'Unknown'}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{leave.employeeId?.email}</span>
                        </div>
                      </td>
                    )}
                    <td style={{ textTransform: 'capitalize' }}>{leave.leaveType}</td>
                    <td className="mono">{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td className="mono">{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td>{leave.reason}</td>
                    <td>
                      <span className={`badge badge-${leave.status}`}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No recent leave applications found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
