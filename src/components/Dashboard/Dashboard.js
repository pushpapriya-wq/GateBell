import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import dataService from '../../services/dataService';
import VisitorDashboard from './VisitorDashboard';
import ResidentDashboard from './ResidentDashboard';
import SecurityDashboard from './SecurityDashboard';
import CommunityAdminDashboard from './CommunityAdminDashboard';
import AppAdminDashboard from './AppAdminDashboard';
import EntryRequest from '../Entry/EntryRequest';
import EntryLogs from '../Entry/EntryLogs';
import Notifications from '../Notifications/Notifications';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  // Route to appropriate dashboard based on user role
  const getDashboardComponent = () => {
    switch (user.role) {
      case 'visitor':
        return <VisitorDashboard />;
      case 'resident':
        return <ResidentDashboard />;
      case 'security':
        return <SecurityDashboard />;
      case 'community_admin':
        return <CommunityAdminDashboard />;
      case 'app_admin':
        return <AppAdminDashboard />;
      default:
        // For security, use the original dashboard
        return <ResidentSecurityDashboard />;
    }
  };

  return getDashboardComponent();
};

const ResidentSecurityDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalEntries: 0,
    pendingEntries: 0,
    approvedEntries: 0,
    rejectedEntries: 0
  });

  const loadStats = useCallback(() => {
    const allEntries = dataService.getAllEntries();
    const userEntries = user.role === 'resident' 
      ? dataService.getEntriesByResident(user.id)
      : allEntries;

    setStats({
      totalEntries: userEntries.length,
      pendingEntries: userEntries.filter(e => e.status === 'pending').length,
      approvedEntries: userEntries.filter(e => e.status === 'approved').length,
      rejectedEntries: userEntries.filter(e => e.status === 'rejected').length
    });
  }, [user.role, user.id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const getDashboardContent = () => {
    switch (activeTab) {
      case 'request':
        return <EntryRequest onEntryCreated={loadStats} />;
      case 'logs':
        return <EntryLogs onEntryUpdated={loadStats} />;
      case 'notifications':
        return <Notifications />;
      default:
        return <Overview stats={stats} user={user} />;
    }
  };

  const getTabsForRole = () => {
    const baseTabs = [
      { id: 'overview', label: 'Overview', icon: '📊' },
      { id: 'notifications', label: 'Notifications', icon: '🔔' }
    ];

    if (user.role === 'resident') {
      return [
        ...baseTabs,
        { id: 'request', label: 'New Request', icon: '📝' },
        { id: 'logs', label: 'My Entries', icon: '📋' }
      ];
    } else if (user.role === 'security') {
      return [
        ...baseTabs,
        { id: 'request', label: 'Verify Entry', icon: '🔍' },
        { id: 'logs', label: 'All Entries', icon: '📋' }
      ];
    }
    return baseTabs;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user.name}!</h1>
        <p>Manage your community access efficiently</p>
      </div>

      <div className="dashboard-tabs">
        {getTabsForRole().map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="dashboard-content">
        {getDashboardContent()}
      </div>
    </div>
  );
};

const Overview = ({ stats, user }) => {
  const getRoleSpecificContent = () => {
    if (user.role === 'resident') {
      return (
        <div className="overview-cards">
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalEntries}</div>
              <div className="stat-label">Total Requests</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <div className="stat-number">{stats.pendingEntries}</div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <div className="stat-number">{stats.approvedEntries}</div>
              <div className="stat-label">Approved</div>
            </div>
          </div>
        </div>
      );
    } else if (user.role === 'security') {
      return (
        <div className="overview-cards">
          <div className="stat-card">
            <div className="stat-icon">🔍</div>
            <div className="stat-content">
              <div className="stat-number">{stats.pendingEntries}</div>
              <div className="stat-label">Pending Verification</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalEntries}</div>
              <div className="stat-label">Total Entries</div>
            </div>
          </div>
        </div>
      );
    } else if (user.role === 'admin') {
      return (
        <div className="overview-cards">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-number">{dataService.getResidents().length}</div>
              <div className="stat-label">Residents</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🛡️</div>
            <div className="stat-content">
              <div className="stat-number">{dataService.getSecurityGuards().length}</div>
              <div className="stat-label">Security Staff</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalEntries}</div>
              <div className="stat-label">Total Entries</div>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="overview">
      <div className="overview-header">
        <h2>Dashboard Overview</h2>
        <p>Quick insights into your community management</p>
      </div>
      {getRoleSpecificContent()}
    </div>
  );
};

export default Dashboard;
