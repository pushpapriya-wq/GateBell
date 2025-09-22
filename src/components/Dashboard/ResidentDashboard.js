import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import dataService from '../../services/dataService';
import './ResidentDashboard.css';

const ResidentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalVisitors: 0,
    pendingRequests: 0,
    approvedToday: 0
  });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [recentVisitors, setRecentVisitors] = useState([]);
  const [selectedStat, setSelectedStat] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showPreApproveModal, setShowPreApproveModal] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [generatedOTP, setGeneratedOTP] = useState(null);
  const [preApproveForm, setPreApproveForm] = useState({
    visitorName: '',
    visitorPhone: '',
    purpose: '',
    validUntil: ''
  });

  const loadStats = useCallback(() => {
    const entries = dataService.getEntriesForUser(user);
    const today = new Date().toDateString();
    
    const totalVisitors = entries.length;
    const pendingRequests = entries.filter(entry => entry.status === 'pending').length;
    const approvedToday = entries.filter(entry => 
      entry.status === 'approved' && 
      new Date(entry.updatedAt).toDateString() === today
    ).length;

    setStats({ totalVisitors, pendingRequests, approvedToday });
  }, [user]);

  const loadPendingRequests = useCallback(() => {
    const entries = dataService.getEntriesForUser(user);
    const pending = entries.filter(entry => entry.status === 'pending');
    setPendingRequests(pending);
  }, [user]);

  const loadRecentVisitors = useCallback(() => {
    const entries = dataService.getEntriesForUser(user);
    const recent = entries
      .filter(entry => entry.status === 'approved')
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 3);
    setRecentVisitors(recent);
  }, [user]);

  useEffect(() => {
    loadStats();
    loadPendingRequests();
    loadRecentVisitors();
  }, [loadStats, loadPendingRequests, loadRecentVisitors]);

  const handleApprove = (entryId) => {
    const updatedEntry = dataService.updateEntryStatus(entryId, 'approved');
    if (updatedEntry && updatedEntry.otp) {
      setGeneratedOTP({
        otp: updatedEntry.otp,
        visitorName: updatedEntry.visitorName,
        visitorPhone: updatedEntry.visitorPhone,
        generatedAt: updatedEntry.otpGeneratedAt
      });
      setShowOTPModal(true);
    }
    loadStats();
    loadPendingRequests();
    loadRecentVisitors();
  };

  const handleReject = (entryId) => {
    dataService.updateEntryStatus(entryId, 'rejected');
    loadStats();
    loadPendingRequests();
  };

  const handleStatClick = (statType) => {
    setSelectedStat(statType);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedStat(null);
  };


  const handlePreApproveChange = (e) => {
    setPreApproveForm({
      ...preApproveForm,
      [e.target.name]: e.target.value
    });
  };

  const handlePreApproveSubmit = (e) => {
    e.preventDefault();
    
    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Create pre-approval entry
    const preApproval = {
      id: `pre_${Date.now()}`,
      visitorName: preApproveForm.visitorName,
      visitorPhone: preApproveForm.visitorPhone,
      purpose: preApproveForm.purpose,
      otp: otp,
      validUntil: preApproveForm.validUntil,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      status: 'pre_approved'
    };

    // Save to localStorage
    const existingPreApprovals = JSON.parse(localStorage.getItem('gatebell_pre_approvals')) || [];
    existingPreApprovals.push(preApproval);
    localStorage.setItem('gatebell_pre_approvals', JSON.stringify(existingPreApprovals));

    // Show success message with OTP
    alert(`Pre-approval created successfully!\n\nOTP for ${preApproveForm.visitorName}: ${otp}\n\nValid until: ${new Date(preApproveForm.validUntil).toLocaleString()}`);

    // Reset form and close modal
    setPreApproveForm({
      visitorName: '',
      visitorPhone: '',
      purpose: '',
      validUntil: ''
    });
    setShowPreApproveModal(false);
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  return (
    <div className="resident-dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <div className="home-icon">🏠</div>
          <h1>Resident Portal</h1>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Today's Statistics */}
        <div className="stats-section">
          <div className="section-header">
            <div className="section-icon">📈</div>
            <h2>Today's Statistics</h2>
          </div>
          <div className="stats-grid">
            <div className="stat-card clickable" onClick={() => handleStatClick('totalVisitors')}>
              <div className="stat-icon purple">👥</div>
              <div className="stat-number">{stats.totalVisitors}</div>
              <div className="stat-label">Total Visitors</div>
            </div>
            <div className="stat-card clickable" onClick={() => handleStatClick('pendingRequests')}>
              <div className="stat-icon pink">⏰</div>
              <div className="stat-number">{stats.pendingRequests}</div>
              <div className="stat-label">Pending Requests</div>
            </div>
            <div className="stat-card clickable" onClick={() => handleStatClick('approvedToday')}>
              <div className="stat-icon blue">✅</div>
              <div className="stat-number">{stats.approvedToday}</div>
              <div className="stat-label">Approved Today</div>
            </div>
            <div className="stat-card clickable" onClick={() => setShowPreApproveModal(true)}>
              <div className="stat-icon green">🔑</div>
              <div className="stat-number">+</div>
              <div className="stat-label">Pre-Approve</div>
            </div>
          </div>
        </div>

        {/* Pending Visitor Requests */}
        <div className="pending-section">
          <div className="section-header">
            <div className="section-icon">🔔</div>
            <h2>Pending Visitor Requests</h2>
          </div>
          <div className="requests-list">
            {pendingRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p>No pending requests</p>
              </div>
            ) : (
              pendingRequests.map(request => (
                <div key={request.id} className="request-card">
                  <div className="request-info">
                    <div className="visitor-name">{request.visitorName}</div>
                    <div className="visitor-details">
                      <span className="phone">📞 {request.visitorPhone}</span>
                      <span className="purpose">
                        {request.visitorType === 'delivery' ? '📦' : '👤'} {request.purpose}
                      </span>
                      <span className="time">🕒 {formatTimeAgo(request.createdAt)}</span>
                    </div>
                  </div>
                  <div className="request-actions">
                    <button 
                      className="approve-btn"
                      onClick={() => handleApprove(request.id)}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      className="reject-btn"
                      onClick={() => handleReject(request.id)}
                    >
                      ✗ Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Visitors */}
        <div className="recent-section">
          <div className="section-header">
            <div className="section-icon">📋</div>
            <h2>Recent Visitors</h2>
          </div>
          <div className="visitors-list">
            {recentVisitors.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <p>No recent visitors</p>
              </div>
            ) : (
              recentVisitors.map(visitor => (
                <div key={visitor.id} className="visitor-card">
                  <div className="visitor-icon">👤</div>
                  <div className="visitor-info">
                    <div className="visitor-name">{visitor.visitorName}</div>
                    <div className="visitor-purpose">{visitor.purpose}</div>
                    <div className="visitor-time">- {formatTimeAgo(visitor.updatedAt)}</div>
                  </div>
                  <div className="visitor-status">
                    <button className="approved-btn">✓ Approved</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal for detailed statistics */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedStat === 'totalVisitors' && 'Total Visitors Details'}
                {selectedStat === 'pendingRequests' && 'Pending Requests Details'}
                {selectedStat === 'approvedToday' && 'Approved Today Details'}
              </h3>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              {selectedStat === 'totalVisitors' && (
                <div className="stat-details">
                  <p>All visitors who have requested entry to your residence:</p>
                  <div className="visitor-list">
                    {dataService.getEntriesForUser(user).map(entry => (
                      <div key={entry.id} className="visitor-item">
                        <div className="visitor-info">
                          <strong>{entry.visitorName}</strong>
                          <span className="visitor-phone">📞 {entry.visitorPhone}</span>
                          <span className="visitor-purpose">{entry.purpose}</span>
                        </div>
                        <div className="visitor-status">
                          <span className={`status-badge ${entry.status}`}>
                            {entry.status === 'pending' && '⏳ Pending'}
                            {entry.status === 'approved' && '✅ Approved'}
                            {entry.status === 'rejected' && '❌ Rejected'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedStat === 'pendingRequests' && (
                <div className="stat-details">
                  <p>Visitors waiting for your approval:</p>
                  <div className="visitor-list">
                    {pendingRequests.map(request => (
                      <div key={request.id} className="visitor-item">
                        <div className="visitor-info">
                          <strong>{request.visitorName}</strong>
                          <span className="visitor-phone">📞 {request.visitorPhone}</span>
                          <span className="visitor-purpose">{request.purpose}</span>
                          <span className="visitor-time">🕒 {formatTimeAgo(request.createdAt)}</span>
                        </div>
                        <div className="visitor-actions">
                          <button 
                            className="approve-btn"
                            onClick={() => {
                              handleApprove(request.id);
                              closeModal();
                            }}
                          >
                            ✓ Approve
                          </button>
                          <button 
                            className="reject-btn"
                            onClick={() => {
                              handleReject(request.id);
                              closeModal();
                            }}
                          >
                            ✗ Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedStat === 'approvedToday' && (
                <div className="stat-details">
                  <p>Visitors approved today:</p>
                  <div className="visitor-list">
                    {dataService.getEntriesForUser(user)
                      .filter(entry => 
                        entry.status === 'approved' && 
                        new Date(entry.updatedAt).toDateString() === new Date().toDateString()
                      )
                      .map(visitor => (
                        <div key={visitor.id} className="visitor-item">
                          <div className="visitor-info">
                            <strong>{visitor.visitorName}</strong>
                            <span className="visitor-phone">📞 {visitor.visitorPhone}</span>
                            <span className="visitor-purpose">{visitor.purpose}</span>
                            <span className="visitor-time">🕒 {formatTimeAgo(visitor.updatedAt)}</span>
                          </div>
                          <div className="visitor-status">
                            <span className="status-badge approved">✅ Approved</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pre-Approve Modal */}
      {showPreApproveModal && (
        <div className="modal-overlay" onClick={() => setShowPreApproveModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Pre-Approve Visitor</h3>
              <button className="close-btn" onClick={() => setShowPreApproveModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handlePreApproveSubmit} className="pre-approve-form">
                <div className="form-group">
                  <label htmlFor="visitorName">Visitor Name</label>
                  <input
                    type="text"
                    id="visitorName"
                    name="visitorName"
                    value={preApproveForm.visitorName}
                    onChange={handlePreApproveChange}
                    required
                    placeholder="Enter visitor's full name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="visitorPhone">Visitor Phone</label>
                  <input
                    type="tel"
                    id="visitorPhone"
                    name="visitorPhone"
                    value={preApproveForm.visitorPhone}
                    onChange={handlePreApproveChange}
                    required
                    placeholder="Enter visitor's phone number"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="purpose">Purpose of Visit</label>
                  <select
                    id="purpose"
                    name="purpose"
                    value={preApproveForm.purpose}
                    onChange={handlePreApproveChange}
                    required
                  >
                    <option value="">Select purpose</option>
                    <option value="personal">Personal Visit</option>
                    <option value="business">Business Meeting</option>
                    <option value="delivery">Delivery</option>
                    <option value="service">Service Call</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="validUntil">Valid Until</label>
                  <input
                    type="datetime-local"
                    id="validUntil"
                    name="validUntil"
                    value={preApproveForm.validUntil}
                    onChange={handlePreApproveChange}
                    required
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={() => setShowPreApproveModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn">
                    <span className="submit-icon">🔑</span>
                    Generate OTP
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* OTP Display Modal */}
      {showOTPModal && generatedOTP && (
        <div className="modal-overlay" onClick={() => setShowOTPModal(false)}>
          <div className="modal-content otp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✅ Entry Approved!</h3>
              <button className="close-btn" onClick={() => setShowOTPModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="otp-display">
                <div className="otp-info">
                  <h4>Visitor Details:</h4>
                  <p><strong>Name:</strong> {generatedOTP.visitorName}</p>
                  <p><strong>Phone:</strong> {generatedOTP.visitorPhone}</p>
                </div>
                
                <div className="otp-code">
                  <h4>Generated OTP:</h4>
                  <div className="otp-number">{generatedOTP.otp}</div>
                  <p className="otp-instruction">Share this OTP with the visitor for entry verification.</p>
                </div>
                
                <div className="otp-actions">
                  <button 
                    className="copy-btn"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedOTP.otp);
                      alert('OTP copied to clipboard!');
                    }}
                  >
                    📋 Copy OTP
                  </button>
                  <button 
                    className="close-otp-btn"
                    onClick={() => setShowOTPModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResidentDashboard;
