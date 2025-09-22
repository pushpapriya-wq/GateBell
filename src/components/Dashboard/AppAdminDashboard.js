import React, { useState, useEffect } from 'react';
import './AppAdminDashboard.css';

const AppAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [apps, setApps] = useState([]);
  const [systemStats] = useState({
    totalApps: 8,
    activeApps: 7,
    underMaintenance: 1,
    issuesDetected: 0
  });
  const [selectedStat, setSelectedStat] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = () => {
    const appsData = [
      {
        id: 1,
        name: 'GateBell Community Manager',
        category: 'COMMUNITY',
        status: 'ACTIVE',
        description: 'Comprehensive community management system for overseeing all community operations, visitor tracking, and ongoing actions.',
        users: 1250,
        uptime: 99.9,
        response: 120,
        color: '#9b59b6'
      },
      {
        id: 2,
        name: 'Security Desk',
        category: 'SECURITY',
        status: 'ACTIVE',
        description: 'Security management system for monitoring building security, emergency calls, and visitor access control.',
        users: 45,
        uptime: 99.8,
        response: 95,
        color: '#e74c3c'
      },
      {
        id: 3,
        name: 'Resident Portal',
        category: 'RESIDENT',
        status: 'ACTIVE',
        description: 'Resident management portal for flat owners to manage visitors, pre-approve guests, and track activities.',
        users: 320,
        uptime: 99.7,
        response: 150,
        color: '#27ae60'
      },
      {
        id: 4,
        name: 'Entry Portal',
        category: 'VISITOR',
        status: 'ACTIVE',
        description: 'Visitor entry system for managing guest access, OTP generation, and visitor tracking.',
        users: 890,
        uptime: 99.6,
        response: 180,
        color: '#3498db'
      },
      {
        id: 5,
        name: 'Maintenance Tracker',
        category: 'MAINTENANCE',
        status: 'MAINTENANCE',
        description: 'Building maintenance management system for tracking repairs, schedules, and maintenance requests.',
        users: 25,
        uptime: 98.5,
        response: 200,
        color: '#f39c12'
      },
      {
        id: 6,
        name: 'Billing System',
        category: 'BILLING',
        status: 'ACTIVE',
        description: 'Automated billing and payment processing system for community fees and utilities.',
        users: 450,
        uptime: 99.9,
        response: 110,
        color: '#1abc9c'
      },
      {
        id: 7,
        name: 'Parking Management',
        category: 'COMMUNITY',
        status: 'ACTIVE',
        description: 'Smart parking management system for resident and visitor parking allocation.',
        users: 180,
        uptime: 99.4,
        response: 140,
        color: '#34495e'
      },
      {
        id: 8,
        name: 'Amenity Booking',
        category: 'RESIDENT',
        status: 'ACTIVE',
        description: 'Community amenity booking system for gym, pool, and event hall reservations.',
        users: 95,
        uptime: 99.2,
        response: 160,
        color: '#8e44ad'
      }
    ];
    setApps(appsData);
  };


  const handleAppAction = (appId, action) => {
    if (action === 'open') {
      alert(`Opening ${apps.find(app => app.id === appId)?.name}...`);
    } else if (action === 'details') {
      alert(`Showing details for ${apps.find(app => app.id === appId)?.name}...`);
    }
  };

  const handleStatClick = (statType) => {
    setSelectedStat(statType);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedStat(null);
  };

  const filteredApps = activeTab === 'all' ? apps : apps.filter(app => 
    app.category.toLowerCase() === activeTab.toLowerCase()
  );

  return (
    <div className="app-admin-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="dashboard-title">Application Admin Dashboard</div>
        </div>
        <div className="header-right">
          {/* Removed Sector Manager and Logout buttons */}
        </div>
      </div>

      <div className="dashboard-content">
        {/* System Overview */}
        <div className="system-overview-section">
          <div className="section-header">
            <div className="section-title">
              <span className="section-icon">📊</span>
              System Overview
            </div>
          </div>
          <div className="overview-grid">
            <div className="overview-card clickable" onClick={() => handleStatClick('totalApps')}>
              <div className="card-icon">📱</div>
              <div className="card-number">{systemStats.totalApps}</div>
              <div className="card-label">Total Apps</div>
              <div className="card-status green">ALL SYSTEMS OPERATIONAL</div>
            </div>
            <div className="overview-card clickable" onClick={() => handleStatClick('activeApps')}>
              <div className="card-icon">✅</div>
              <div className="card-number">{systemStats.activeApps}</div>
              <div className="card-label">Active Apps</div>
              <div className="card-status green">RUNNING SMOOTHLY</div>
            </div>
            <div className="overview-card clickable" onClick={() => handleStatClick('underMaintenance')}>
              <div className="card-icon">🔧</div>
              <div className="card-number">{systemStats.underMaintenance}</div>
              <div className="card-label">Under Maintenance</div>
              <div className="card-status pink">SCHEDULED MAINTENANCE</div>
            </div>
            <div className="overview-card clickable" onClick={() => handleStatClick('issuesDetected')}>
              <div className="card-icon">⚠️</div>
              <div className="card-number">{systemStats.issuesDetected}</div>
              <div className="card-label">Issues Detected</div>
              <div className="card-status blue">NO ISSUES</div>
            </div>
          </div>
        </div>

        {/* Application Management */}
        <div className="application-management-section">
          <div className="section-header">
            <div className="section-title">
              <span className="section-icon">⚙️</span>
              Application Management
            </div>
            <div className="section-actions">
              <button className="add-app-btn">
                <span className="btn-icon">+</span>
                Add New App
              </button>
              <button className="refresh-btn">
                <span className="btn-icon">🔄</span>
                Refresh All
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="filter-tabs">
            <button 
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Apps
            </button>
            <button 
              className={`tab-btn ${activeTab === 'community' ? 'active' : ''}`}
              onClick={() => setActiveTab('community')}
            >
              Community Apps
            </button>
            <button 
              className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              Security Apps
            </button>
            <button 
              className={`tab-btn ${activeTab === 'resident' ? 'active' : ''}`}
              onClick={() => setActiveTab('resident')}
            >
              Resident Apps
            </button>
            <button 
              className={`tab-btn ${activeTab === 'visitor' ? 'active' : ''}`}
              onClick={() => setActiveTab('visitor')}
            >
              Visitor Apps
            </button>
          </div>

          {/* Apps Grid */}
          <div className="apps-grid">
            {filteredApps.map(app => (
              <div key={app.id} className="app-card">
                <div className="app-header">
                  <div className="app-title">{app.name}</div>
                  <div className="app-status">
                    <span className={`status-badge ${app.status.toLowerCase()}`}>
                      {app.status}
                    </span>
                    <span className={`category-badge ${app.category.toLowerCase()}`}>
                      {app.category}
                    </span>
                  </div>
                </div>
                <div className="app-description">
                  {app.description}
                </div>
                <div className="app-metrics">
                  <div className="metric">
                    <span className="metric-value">{app.users}</span>
                    <span className="metric-label">USERS</span>
                  </div>
                  <div className="metric">
                    <span className="metric-value">{app.uptime}%</span>
                    <span className="metric-label">UPTIME</span>
                  </div>
                  <div className="metric">
                    <span className="metric-value">{app.response}ms</span>
                    <span className="metric-label">RESPONSE</span>
                  </div>
                </div>
                <div className="app-actions">
                  <button 
                    className="open-btn"
                    onClick={() => handleAppAction(app.id, 'open')}
                  >
                    <span className="btn-icon">🔗</span>
                    Open
                  </button>
                  <button 
                    className="details-btn"
                    onClick={() => handleAppAction(app.id, 'details')}
                  >
                    <span className="btn-icon">ℹ️</span>
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Analytics Section */}
        <div className="performance-analytics-section">
          <div className="section-header">
            <div className="section-title">
              <span className="section-icon">📊</span>
              Performance Analytics
            </div>
            <div className="time-filter">
              <select className="time-dropdown">
                <option value="24h">Last 24 Hours</option>
                <option value="7d" selected>Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
            </div>
          </div>

          <div className="analytics-grid">
            {/* App Usage Statistics */}
            <div className="analytics-card">
              <div className="card-header">
                <h3>App Usage Statistics</h3>
              </div>
              <div className="chart-container">
                <div className="chart-title">App Usage</div>
                <div className="bar-chart">
                  <div className="bar" style={{ height: '60%', background: 'linear-gradient(135deg, #3498db, #2980b9)' }}>
                    <span className="bar-value">1200</span>
                  </div>
                  <div className="bar" style={{ height: '49%', background: 'linear-gradient(135deg, #9b59b6, #8e44ad)' }}>
                    <span className="bar-value">980</span>
                  </div>
                  <div className="bar" style={{ height: '55%', background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>
                    <span className="bar-value">1100</span>
                  </div>
                  <div className="bar" style={{ height: '68%', background: 'linear-gradient(135deg, #f39c12, #e67e22)' }}>
                    <span className="bar-value">1350</span>
                  </div>
                  <div className="bar" style={{ height: '60%', background: 'linear-gradient(135deg, #1abc9c, #16a085)' }}>
                    <span className="bar-value">1200</span>
                  </div>
                  <div className="bar" style={{ height: '70%', background: 'linear-gradient(135deg, #e91e63, #ad1457)' }}>
                    <span className="bar-value">1400</span>
                  </div>
                  <div className="bar" style={{ height: '80%', background: 'linear-gradient(135deg, #00bcd4, #0097a7)' }}>
                    <span className="bar-value">160</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Response Time Trends */}
            <div className="analytics-card">
              <div className="card-header">
                <h3>Response Time Trends</h3>
              </div>
              <div className="chart-container">
                <div className="chart-title">Response Time (ms)</div>
                <div className="bar-chart">
                  <div className="bar" style={{ height: '24%', background: 'linear-gradient(135deg, #3498db, #2980b9)' }}>
                    <span className="bar-value">95</span>
                  </div>
                  <div className="bar" style={{ height: '38%', background: 'linear-gradient(135deg, #9b59b6, #8e44ad)' }}>
                    <span className="bar-value">150</span>
                  </div>
                  <div className="bar" style={{ height: '45%', background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>
                    <span className="bar-value">180</span>
                  </div>
                  <div className="bar" style={{ height: '50%', background: 'linear-gradient(135deg, #f39c12, #e67e22)' }}>
                    <span className="bar-value">200</span>
                  </div>
                  <div className="bar" style={{ height: '40%', background: 'linear-gradient(135deg, #1abc9c, #16a085)' }}>
                    <span className="bar-value">160</span>
                  </div>
                  <div className="bar" style={{ height: '35%', background: 'linear-gradient(135deg, #e91e63, #ad1457)' }}>
                    <span className="bar-value">140</span>
                  </div>
                  <div className="bar" style={{ height: '30%', background: 'linear-gradient(135deg, #00bcd4, #0097a7)' }}>
                    <span className="bar-value">120</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Rate Monitoring */}
            <div className="analytics-card">
              <div className="card-header">
                <h3>Error Rate Monitoring</h3>
              </div>
              <div className="chart-container">
                <div className="chart-title">Error Rate (%)</div>
                <div className="bar-chart">
                  <div className="bar" style={{ height: '5%', background: 'linear-gradient(135deg, #3498db, #2980b9)' }}>
                    <span className="bar-value">0.2</span>
                  </div>
                  <div className="bar" style={{ height: '1%', background: 'linear-gradient(135deg, #9b59b6, #8e44ad)' }}>
                    <span className="bar-value">0.05</span>
                  </div>
                  <div className="bar" style={{ height: '8%', background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>
                    <span className="bar-value">0.3</span>
                  </div>
                  <div className="bar" style={{ height: '2%', background: 'linear-gradient(135deg, #f39c12, #e67e22)' }}>
                    <span className="bar-value">0.1</span>
                  </div>
                  <div className="bar" style={{ height: '4%', background: 'linear-gradient(135deg, #1abc9c, #16a085)' }}>
                    <span className="bar-value">0.15</span>
                  </div>
                  <div className="bar" style={{ height: '2%', background: 'linear-gradient(135deg, #e91e63, #ad1457)' }}>
                    <span className="bar-value">0.1</span>
                  </div>
                  <div className="bar" style={{ height: '2%', background: 'linear-gradient(135deg, #00bcd4, #0097a7)' }}>
                    <span className="bar-value">0.08</span>
                  </div>
                </div>
              </div>
            </div>

            {/* User Activity Heatmap */}
            <div className="analytics-card heatmap-card">
              <div className="card-header">
                <h3>User Activity Heatmap</h3>
              </div>
              <div className="heatmap-container">
                <div className="heatmap-grid">
                  {Array.from({ length: 42 }, (_, i) => (
                    <div 
                      key={i} 
                      className={`heatmap-cell ${i % 7 === 0 ? 'weekend' : ''}`}
                      style={{ 
                        backgroundColor: `hsl(${120 + Math.random() * 60}, 70%, ${60 + Math.random() * 40}%)`,
                        opacity: 0.3 + Math.random() * 0.7
                      }}
                    />
                  ))}
                </div>
                <div className="heatmap-legend">
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: '#d4edda' }}></div>
                    <span>Low</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: '#c3e6cb' }}></div>
                    <span>Medium</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: '#b8dacc' }}></div>
                    <span>High</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ background: '#a3d9a4' }}></div>
                    <span>Very High</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Alerts Section */}
        <div className="system-alerts-section">
          <div className="alerts-header">
            <div className="alerts-title">
              <span className="alerts-icon">🔔</span>
              System Alerts
            </div>
            <div className="alerts-actions">
              <div className="analytics-updated-banner">
                <span className="banner-icon">✅</span>
                Analytics updated
              </div>
              <button className="mark-all-read-btn">
                <span className="mark-read-icon">✓</span>
                Mark All as Read
              </button>
            </div>
          </div>

          <div className="alerts-list">
            {/* Alert 1 - Maintenance Tracker */}
            <div className="alert-card">
              <div className="alert-indicator"></div>
              <div className="alert-content">
                <div className="alert-title">Maintenance Tracker Under Maintenance</div>
                <div className="alert-description">
                  Scheduled maintenance window started. System will be back online in 2 hours.
                </div>
                <div className="alert-footer">
                  <span className="alert-severity medium">MEDIUM</span>
                  <span className="alert-timestamp">12/19/2024, 3:15:00 PM</span>
                </div>
              </div>
            </div>

            {/* Alert 2 - High Response Time */}
            <div className="alert-card">
              <div className="alert-indicator"></div>
              <div className="alert-content">
                <div className="alert-title">High Response Time Detected</div>
                <div className="alert-description">
                  Entry Portal showing elevated response times. Monitoring for potential issues.
                </div>
                <div className="alert-footer">
                  <span className="alert-severity low">LOW</span>
                  <span className="alert-timestamp">12/19/2024, 3:00:00 PM</span>
                </div>
              </div>
            </div>

            {/* Alert 3 - Security Desk Update */}
            <div className="alert-card">
              <div className="alert-indicator"></div>
              <div className="alert-content">
                <div className="alert-title">Security Desk Update Available</div>
                <div className="alert-description">
                  New security features and bug fixes available for deployment.
                </div>
                <div className="alert-footer">
                  <span className="alert-severity low">LOW</span>
                  <span className="alert-timestamp">12/19/2024, 1:45:00 PM</span>
                </div>
              </div>
            </div>

            {/* Alert 4 - Billing System Backup */}
            <div className="alert-card">
              <div className="alert-indicator"></div>
              <div className="alert-content">
                <div className="alert-title">Billing System Backup Completed</div>
                <div className="alert-description">
                  Daily backup completed successfully. All data secured.
                </div>
                <div className="alert-footer">
                  <span className="alert-severity low">LOW</span>
                  <span className="alert-timestamp">12/19/2024, 12:30:00 PM</span>
                </div>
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
                  {selectedStat === 'totalApps' && 'Total Apps Details'}
                  {selectedStat === 'activeApps' && 'Active Apps Details'}
                  {selectedStat === 'underMaintenance' && 'Under Maintenance Details'}
                  {selectedStat === 'issuesDetected' && 'Issues Detected Details'}
                </h3>
                <button className="close-btn" onClick={closeModal}>✕</button>
              </div>
              <div className="modal-body">
                {selectedStat === 'totalApps' && (
                  <div className="stat-details">
                    <p>Complete breakdown of all applications in the system:</p>
                    <div className="app-breakdown">
                      <div className="app-item">
                        <strong>GateBell Community Manager:</strong> Community management platform
                      </div>
                      <div className="app-item">
                        <strong>Security Desk:</strong> Security personnel interface
                      </div>
                      <div className="app-item">
                        <strong>Resident Portal:</strong> Resident access and management
                      </div>
                      <div className="app-item">
                        <strong>Entry Portal:</strong> Visitor entry management
                      </div>
                      <div className="app-item">
                        <strong>Maintenance Tracker:</strong> System maintenance monitoring
                      </div>
                      <div className="app-item">
                        <strong>Billing System:</strong> Financial management
                      </div>
                      <div className="app-item">
                        <strong>Parking Management:</strong> Parking space allocation
                      </div>
                      <div className="app-item">
                        <strong>Amenity Booking:</strong> Facility reservation system
                      </div>
                    </div>
                  </div>
                )}
                {selectedStat === 'activeApps' && (
                  <div className="stat-details">
                    <p>Currently active and running applications:</p>
                    <div className="app-breakdown">
                      <div className="app-item active">
                        <strong>GateBell Community Manager:</strong> ✅ Active (1,200 users)
                      </div>
                      <div className="app-item active">
                        <strong>Security Desk:</strong> ✅ Active (50 users)
                      </div>
                      <div className="app-item active">
                        <strong>Resident Portal:</strong> ✅ Active (1,100 users)
                      </div>
                      <div className="app-item active">
                        <strong>Entry Portal:</strong> ✅ Active (300 users)
                      </div>
                      <div className="app-item active">
                        <strong>Billing System:</strong> ✅ Active (100 users)
                      </div>
                      <div className="app-item active">
                        <strong>Parking Management:</strong> ✅ Active (800 users)
                      </div>
                      <div className="app-item active">
                        <strong>Amenity Booking:</strong> ✅ Active (700 users)
                      </div>
                    </div>
                  </div>
                )}
                {selectedStat === 'underMaintenance' && (
                  <div className="stat-details">
                    <p>Applications currently under maintenance:</p>
                    <div className="app-breakdown">
                      <div className="app-item maintenance">
                        <strong>Maintenance Tracker:</strong> 🔧 Under Maintenance
                        <div className="maintenance-details">
                          <span>Status: Scheduled maintenance window</span>
                          <span>Duration: 2 hours remaining</span>
                          <span>Reason: System updates and bug fixes</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {selectedStat === 'issuesDetected' && (
                  <div className="stat-details">
                    <p>Current system issues and alerts:</p>
                    <div className="app-breakdown">
                      <div className="app-item no-issues">
                        <strong>System Status:</strong> ✅ No Issues Detected
                        <div className="no-issues-details">
                          <span>All systems are running smoothly</span>
                          <span>No critical alerts or errors</span>
                          <span>Performance metrics are within normal range</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppAdminDashboard;