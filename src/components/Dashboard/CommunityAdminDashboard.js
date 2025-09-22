import React, { useState, useEffect, useCallback } from 'react';
import dataService from '../../services/dataService';
import './CommunityAdminDashboard.css';

const CommunityAdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUnits: 27,
    activeResidents: 89,
    todayVisitors: 0,
    activeIssues: 0
  });
  const [recentVisitors, setRecentVisitors] = useState([]);
  const [allEntries, setAllEntries] = useState([]);
  const [ongoingActions, setOngoingActions] = useState([]);
  const [communityIssues, setCommunityIssues] = useState([]);
  const [assignedIssues, setAssignedIssues] = useState([]);
  const [selectedStat, setSelectedStat] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [announcementText, setAnnouncementText] = useState('');

  const loadData = useCallback(() => {
    const today = new Date().toDateString();
    const entries = dataService.getAllEntries();
    const todayEntries = entries.filter(entry => 
      new Date(entry.createdAt).toDateString() === today
    );

    setStats({
      totalUnits: 27,
      activeResidents: 89,
      todayVisitors: todayEntries.length,
      activeIssues: 0
    });

    // Load recent visitors
    const recent = entries
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
    setRecentVisitors(recent);

    // Store all entries
    setAllEntries(entries);

    // Load ongoing actions (mock data)
    setOngoingActions([
      { id: 1, title: 'Garden Maintenance', status: 'In Progress', assignedTo: 'John Doe' },
      { id: 2, title: 'Security System Update', status: 'Pending', assignedTo: 'Jane Smith' }
    ]);

    // Load community issues (mock data)
    setCommunityIssues([
      { id: 1, title: 'Elevator Maintenance', priority: 'High', reportedBy: 'Resident A' },
      { id: 2, title: 'Parking Issue', priority: 'Medium', reportedBy: 'Resident B' }
    ]);

    // Load assigned issues (mock data)
    setAssignedIssues([
      { id: 1, title: 'Water Leak in Lobby', priority: 'High', dueDate: '2024-01-15' },
      { id: 2, title: 'Gate Repair', priority: 'Medium', dueDate: '2024-01-20' }
    ]);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);


  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const handleQuickAction = (action) => {
    setSelectedAction(action);
    setShowQuickModal(true);
  };

  const handleRaiseIssue = () => {
    const issueTitle = prompt('❗ Raise Community Issue\n\nEnter issue title:');
    if (issueTitle) {
      const issueDescription = prompt('Enter detailed description:');
      if (issueDescription) {
        alert(`❗ Issue Raised Successfully!\n\nTitle: ${issueTitle}\nDescription: ${issueDescription}\n\nIssue has been logged and assigned to the appropriate team.`);
      }
    }
  };

  const handleViewTasks = () => {
    alert('👥 My Assigned Tasks\n\nThis would show all tasks assigned to you with priorities, due dates, and status updates.');
  };

  const handleStatClick = (statType) => {
    setSelectedStat(statType);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedStat(null);
  };

  const closeQuickModal = () => {
    setShowQuickModal(false);
    setSelectedAction(null);
    setAnnouncementText('');
  };

  return (
    <div className="community-admin-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="manager-icon">👥</div>
          <h1>Community Manager</h1>
        </div>
        <div className="header-right">
          {/* Logout button removed - using global header logout */}
        </div>
      </div>

      <div className="dashboard-content">
        <div className="main-content">
          {/* Community Overview */}
          <div className="overview-section">
            <div className="section-header">
              <h2>Community Overview</h2>
            </div>
            <div className="overview-grid">
              <div className="overview-card clickable" onClick={() => handleStatClick('totalUnits')}>
                <div className="card-icon purple">🏠</div>
                <div className="card-number">{stats.totalUnits}</div>
                <div className="card-label">Residential Units</div>
              </div>
              <div className="overview-card clickable" onClick={() => handleStatClick('activeResidents')}>
                <div className="card-icon purple">👥</div>
                <div className="card-number">{stats.activeResidents}</div>
                <div className="card-label">Currently Living</div>
              </div>
              <div className="overview-card clickable" onClick={() => handleStatClick('todayVisitors')}>
                <div className="card-icon purple">👤</div>
                <div className="card-number">{stats.todayVisitors}</div>
                <div className="card-label">Visitor Count</div>
              </div>
              <div className="overview-card clickable" onClick={() => handleStatClick('activeIssues')}>
                <div className="card-icon purple">❌</div>
                <div className="card-number">{stats.activeIssues}</div>
                <div className="card-label">Maintenance & Complaints</div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions-section">
            <div className="section-header">
              <h2>Quick Actions</h2>
            </div>
            <div className="quick-actions-grid">
              <button className="quick-action-btn" onClick={() => handleQuickAction('allVisitors')}>
                <div className="action-icon purple">👥</div>
                <div className="action-title">All Visitors</div>
                <div className="action-description">View complete visitor log</div>
              </button>
              <button className="quick-action-btn" onClick={() => handleQuickAction('maintenance')}>
                <div className="action-icon purple">❌</div>
                <div className="action-title">Maintenance</div>
                <div className="action-description">Review maintenance reports</div>
              </button>
              <button className="quick-action-btn" onClick={() => handleQuickAction('emergencyLogs')}>
                <div className="action-icon purple">⚠</div>
                <div className="action-title">Emergency Logs</div>
                <div className="action-description">Check emergency incidents</div>
              </button>
              <button className="quick-action-btn" onClick={() => handleQuickAction('contactLogs')}>
                <div className="action-icon purple">📞</div>
                <div className="action-title">Contact Logs</div>
                <div className="action-description">Review management contacts</div>
              </button>
              <button className="quick-action-btn" onClick={() => handleQuickAction('generateReport')}>
                <div className="action-icon purple">📄</div>
                <div className="action-title">Generate Report</div>
                <div className="action-description">Create community report</div>
              </button>
              <button className="quick-action-btn" onClick={() => handleQuickAction('sendAnnouncement')}>
                <div className="action-icon purple">📢</div>
                <div className="action-title">Send Announcement</div>
                <div className="action-description">Notify all residents</div>
              </button>
            </div>
          </div>

          {/* Recent Visitor Activity */}
          <div className="visitor-activity-section">
            <div className="section-header">
              <h2>Recent Visitor Activity</h2>
              <button className="refresh-btn">🔄</button>
            </div>
            <div className="visitor-list">
              {recentVisitors.length === 0 ? (
                <p className="no-visitors">No recent visitor activity.</p>
              ) : (
                recentVisitors.map(visitor => (
                  <div key={visitor.id} className="visitor-card">
                    <div className="visitor-info">
                      <div className="visitor-name">{visitor.visitorName}</div>
                      <div className="visitor-details">
                        <span className="visitor-phone">{visitor.visitorPhone}</span>
                        <span className="visitor-date">{formatDate(visitor.createdAt)}</span>
                        <span className="visitor-purpose">{visitor.purpose}</span>
                      </div>
                    </div>
                    <div className="visitor-status">
                      <span className={`status-badge ${visitor.status}`}>
                        {visitor.status === 'approved' && 'VERIFIED'}
                        {visitor.status === 'pending' && 'PENDING'}
                        {visitor.status === 'rejected' && 'REJECTED'}
                      </span>
                      <span className="status-badge secondary">CLBDLY</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Ongoing Community Actions */}
          <div className="ongoing-actions-section">
            <div className="section-header">
              <h2>Ongoing Community Actions</h2>
              <button className="refresh-btn">🔄</button>
            </div>
            <div className="actions-content">
              {ongoingActions.length === 0 ? (
                <p className="no-actions">No ongoing actions at the moment.</p>
              ) : (
                ongoingActions.map(action => (
                  <div key={action.id} className="action-item">
                    <div className="action-title">{action.title}</div>
                    <div className="action-status">{action.status}</div>
                    <div className="action-assigned">Assigned to: {action.assignedTo}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Community Issues */}
          <div className="community-issues-section">
            <div className="section-header">
              <h2>Community Issues</h2>
              <div className="section-actions">
                <button className="raise-issue-btn" onClick={handleRaiseIssue}>
                  + Raise Issue
                </button>
                <button className="refresh-btn">🔄</button>
              </div>
            </div>
            <div className="issues-content">
              {communityIssues.length === 0 ? (
                <p className="no-issues">No community issues reported.</p>
              ) : (
                communityIssues.map(issue => (
                  <div key={issue.id} className="issue-item">
                    <div className="issue-title">{issue.title}</div>
                    <div className="issue-priority">{issue.priority}</div>
                    <div className="issue-reported">Reported by: {issue.reportedBy}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* My Assigned Issues */}
          <div className="assigned-issues-section">
            <div className="section-header">
              <h2>My Assigned Issues</h2>
              <div className="section-actions">
                <button className="view-tasks-btn" onClick={handleViewTasks}>
                  ☰ View My Tasks
                </button>
                <button className="refresh-btn">🔄</button>
              </div>
            </div>
            <div className="assigned-content">
              {assignedIssues.length === 0 ? (
                <p className="no-assigned">No assigned issues.</p>
              ) : (
                assignedIssues.map(issue => (
                  <div key={issue.id} className="assigned-item">
                    <div className="assigned-title">{issue.title}</div>
                    <div className="assigned-priority">{issue.priority}</div>
                    <div className="assigned-due">Due: {issue.dueDate}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal for detailed statistics */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedStat === 'totalUnits' && 'Residential Units Details'}
                {selectedStat === 'activeResidents' && 'Active Residents Details'}
                {selectedStat === 'todayVisitors' && 'Today\'s Visitors Details'}
                {selectedStat === 'activeIssues' && 'Active Issues Details'}
              </h3>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              {selectedStat === 'totalUnits' && (
                <div className="stat-details">
                  <p>Complete breakdown of residential units in the community:</p>
                  <div className="unit-breakdown">
                    <div className="unit-item">
                      <strong>Type A Units:</strong> 15 units (2 BHK)
                    </div>
                    <div className="unit-item">
                      <strong>Type B Units:</strong> 8 units (3 BHK)
                    </div>
                    <div className="unit-item">
                      <strong>Type C Units:</strong> 4 units (4 BHK)
                    </div>
                    <div className="unit-item">
                      <strong>Total Units:</strong> 27 units
                    </div>
                  </div>
                </div>
              )}
              {selectedStat === 'activeResidents' && (
                <div className="stat-details">
                  <p>Currently living residents in the community:</p>
                  <div className="resident-breakdown">
                    <div className="resident-item">
                      <strong>Adults:</strong> 67 residents
                    </div>
                    <div className="resident-item">
                      <strong>Children:</strong> 22 residents
                    </div>
                    <div className="resident-item">
                      <strong>Total Active:</strong> 89 residents
                    </div>
                    <div className="resident-item">
                      <strong>Occupancy Rate:</strong> 95.7%
                    </div>
                  </div>
                </div>
              )}
              {selectedStat === 'todayVisitors' && (
                <div className="stat-details">
                  <p>Today's visitor activity:</p>
                  <div className="visitor-breakdown">
                    {recentVisitors.length === 0 ? (
                      <p className="no-visitors">No visitors today.</p>
                    ) : (
                      recentVisitors.map(visitor => (
                        <div key={visitor.id} className="visitor-item">
                          <div className="visitor-info">
                            <strong>{visitor.visitorName}</strong>
                            <span>📞 {visitor.visitorPhone}</span>
                            <span>Purpose: {visitor.purpose}</span>
                            <span>Time: {new Date(visitor.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <div className="visitor-status">
                            <span className={`status-badge ${visitor.status}`}>
                              {visitor.status === 'approved' && '✅ VERIFIED'}
                              {visitor.status === 'pending' && '⏳ PENDING'}
                              {visitor.status === 'rejected' && '❌ REJECTED'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
              {selectedStat === 'activeIssues' && (
                <div className="stat-details">
                  <p>Current maintenance and complaint issues:</p>
                  <div className="issue-breakdown">
                    <div className="issue-item">
                      <strong>Maintenance Issues:</strong> 0 active
                    </div>
                    <div className="issue-item">
                      <strong>Complaints:</strong> 0 active
                    </div>
                    <div className="issue-item">
                      <strong>Emergency Issues:</strong> 0 active
                    </div>
                    <div className="issue-item">
                      <strong>Total Active Issues:</strong> 0
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal for Quick Actions */}
      {showQuickModal && (
        <div className="modal-overlay" onClick={closeQuickModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedAction === 'allVisitors' && 'All Visitors Log'}
                {selectedAction === 'maintenance' && 'Maintenance Reports'}
                {selectedAction === 'emergencyLogs' && 'Emergency Logs'}
                {selectedAction === 'contactLogs' && 'Contact Logs'}
                {selectedAction === 'generateReport' && 'Generated Community Report'}
                {selectedAction === 'sendAnnouncement' && 'Send Announcement'}
              </h3>
              <button className="close-btn" onClick={closeQuickModal}>✕</button>
            </div>
            <div className="modal-body">
              {selectedAction === 'allVisitors' && (
                <div className="stat-details">
                  <p>Complete visitor log with basic details.</p>
                  <div className="visitor-breakdown">
                    {allEntries.length === 0 ? (
                      <p className="no-visitors">No entries found.</p>
                    ) : (
                      allEntries
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .slice(0, 50)
                        .map(entry => (
                          <div key={entry.id} className="visitor-item">
                            <div className="visitor-info">
                              <strong>{entry.visitorName}</strong>
                              <span>📞 {entry.visitorPhone}</span>
                              <span>Purpose: {entry.purpose}</span>
                              <span>Time: {new Date(entry.createdAt).toLocaleString()}</span>
                            </div>
                            <div className="visitor-status">
                              <span className={`status-badge ${entry.status}`}>
                                {entry.status === 'approved' && '✅ VERIFIED'}
                                {entry.status === 'pending' && '⏳ PENDING'}
                                {entry.status === 'rejected' && '❌ REJECTED'}
                              </span>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

              {selectedAction === 'maintenance' && (
                <div className="stat-details">
                  <p>Maintenance reports and assignments.</p>
                  <div className="issue-breakdown">
                    <div className="issue-item">
                      <strong>Garden Maintenance</strong> — In Progress (Assigned: John Doe)
                    </div>
                    <div className="issue-item">
                      <strong>Security System Update</strong> — Pending (Assigned: Jane Smith)
                    </div>
                  </div>
                </div>
              )}

              {selectedAction === 'emergencyLogs' && (
                <div className="stat-details">
                  <p>Emergency incidents overview.</p>
                  <div className="issue-breakdown">
                    <div className="issue-item">No emergencies logged.</div>
                  </div>
                </div>
              )}

              {selectedAction === 'contactLogs' && (
                <div className="stat-details">
                  <p>Management communication history.</p>
                  <div className="issue-breakdown">
                    <div className="issue-item"><strong>Vendor:</strong> AC Services — Last call: 2 days ago</div>
                    <div className="issue-item"><strong>Resident Council:</strong> Meeting scheduled — Next week</div>
                  </div>
                </div>
              )}

              {selectedAction === 'generateReport' && (
                <div className="stat-details">
                  <p>Community snapshot generated from current data:</p>
                  <div className="issue-breakdown">
                    <div className="issue-item"><strong>Total Units:</strong> {stats.totalUnits}</div>
                    <div className="issue-item"><strong>Active Residents:</strong> {stats.activeResidents}</div>
                    <div className="issue-item"><strong>Visitors Today:</strong> {stats.todayVisitors}</div>
                    <div className="issue-item"><strong>Active Issues:</strong> {stats.activeIssues}</div>
                  </div>
                </div>
              )}

              {selectedAction === 'sendAnnouncement' && (
                <div className="stat-details">
                  <p>Write a message to notify all residents.</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <textarea
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      placeholder="Enter announcement message..."
                      rows={5}
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e1e5e9' }}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button className="view-tasks-btn" onClick={closeQuickModal}>Cancel</button>
                      <button
                        className="raise-issue-btn"
                        onClick={() => {
                          if (!announcementText.trim()) return;
                          alert(`📢 Announcement Sent!\n\nMessage: ${announcementText}\n\nAll residents have been notified via SMS and email.`);
                          closeQuickModal();
                        }}
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityAdminDashboard;