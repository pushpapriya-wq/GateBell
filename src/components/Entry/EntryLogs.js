import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import dataService from '../../services/dataService';
import './EntryLogs.css';

const EntryLogs = ({ onEntryUpdated }) => {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadEntries = useCallback(() => {
    let allEntries = [];
    
    if (user.role === 'resident') {
      allEntries = dataService.getEntriesByResident(user.id);
    } else {
      allEntries = dataService.getAllEntries();
    }

    let filteredEntries = allEntries;

    if (filter !== 'all') {
      filteredEntries = allEntries.filter(entry => entry.status === filter);
    }

    if (searchTerm) {
      filteredEntries = filteredEntries.filter(entry =>
        entry.visitorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.visitorPhone.includes(searchTerm) ||
        entry.purpose.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setEntries(filteredEntries);
  }, [user, filter, searchTerm]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleApprove = (entryId) => {
    const updatedEntry = dataService.updateEntry(entryId, { 
      status: 'approved',
      approvedAt: new Date().toISOString(),
      approvedBy: user.id
    });
    
    if (updatedEntry) {
      // Create notification for security
      dataService.createNotification({
        userId: updatedEntry.residentId,
        type: 'entry_approved',
        title: 'Entry Approved',
        message: `Entry for ${updatedEntry.visitorName} has been approved`,
        entryId: entryId,
        priority: 'medium'
      });
      
      loadEntries();
      if (onEntryUpdated) onEntryUpdated();
    }
  };

  const handleReject = (entryId) => {
    const updatedEntry = dataService.updateEntry(entryId, { 
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectedBy: user.id
    });
    
    if (updatedEntry) {
      loadEntries();
      if (onEntryUpdated) onEntryUpdated();
    }
  };

  const handleVerifyOTP = (entryId, otp) => {
    const isValid = dataService.verifyOTP(entryId, otp);
    if (isValid) {
      const updatedEntry = dataService.updateEntry(entryId, { 
        status: 'verified',
        verifiedAt: new Date().toISOString(),
        verifiedBy: user.id
      });
      
      if (updatedEntry) {
        loadEntries();
        if (onEntryUpdated) onEntryUpdated();
      }
    } else {
      alert('Invalid OTP');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: '#f39c12', icon: '⏳', label: 'Pending' },
      approved: { color: '#27ae60', icon: '✅', label: 'Approved' },
      rejected: { color: '#e74c3c', icon: '❌', label: 'Rejected' },
      verified: { color: '#3498db', icon: '🔍', label: 'Verified' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span 
        className="status-badge"
        style={{ backgroundColor: config.color }}
      >
        {config.icon} {config.label}
      </span>
    );
  };

  const getVisitorTypeIcon = (type) => {
    const icons = {
      guest: '👥',
      delivery: '📦',
      service: '🔧',
      maintenance: '🛠️'
    };
    return icons[type] || '👤';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="entry-logs">
      <div className="logs-header">
        <h2>Entry Logs</h2>
        <p>Track and manage all entry requests</p>
      </div>

      <div className="logs-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, phone, or purpose..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
        
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            className={`filter-btn ${filter === 'approved' ? 'active' : ''}`}
            onClick={() => setFilter('approved')}
          >
            Approved
          </button>
          <button
            className={`filter-btn ${filter === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
        </div>
      </div>

      <div className="logs-list">
        {entries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No entries found</h3>
            <p>No entry requests match your current filters</p>
          </div>
        ) : (
          entries.map(entry => (
            <div key={entry.id} className="entry-card">
              <div className="entry-header">
                <div className="visitor-info">
                  <div className="visitor-name">
                    <span className="visitor-icon">
                      {getVisitorTypeIcon(entry.visitorType)}
                    </span>
                    {entry.visitorName}
                  </div>
                  <div className="visitor-phone">{entry.visitorPhone}</div>
                </div>
                <div className="entry-status">
                  {getStatusBadge(entry.status)}
                </div>
              </div>

              <div className="entry-details">
                <div className="detail-row">
                  <span className="detail-label">Purpose:</span>
                  <span className="detail-value">{entry.purpose}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Type:</span>
                  <span className="detail-value">{entry.visitorType}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Requested:</span>
                  <span className="detail-value">{formatDate(entry.createdAt)}</span>
                </div>
                {entry.expectedTime && (
                  <div className="detail-row">
                    <span className="detail-label">Expected:</span>
                    <span className="detail-value">{formatDate(entry.expectedTime)}</span>
                  </div>
                )}
              </div>

              {entry.status === 'pending' && user.role === 'resident' && (
                <div className="entry-actions">
                  <button
                    className="action-btn approve"
                    onClick={() => handleApprove(entry.id)}
                  >
                    ✅ Approve
                  </button>
                  <button
                    className="action-btn reject"
                    onClick={() => handleReject(entry.id)}
                  >
                    ❌ Reject
                  </button>
                </div>
              )}

              {entry.status === 'approved' && user.role === 'security' && (
                <div className="entry-actions">
                  <div className="otp-section">
                    <div className="otp-info">
                      <strong>OTP: {entry.otp}</strong>
                    </div>
                    <button
                      className="action-btn verify"
                      onClick={() => handleVerifyOTP(entry.id, entry.otp)}
                    >
                      🔍 Verify Entry
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EntryLogs;
