import React, { useState, useEffect, useCallback } from 'react';
import dataService from '../../services/dataService';
import './SecurityDashboard.css';

const SecurityDashboard = () => {
  const [stats, setStats] = useState({
    totalVisitorsToday: 0,
    verifiedEntries: 0,
    pendingVerifications: 0,
    activeOTPs: 0
  });
  const [otpCode, setOtpCode] = useState('');
  const [visitorLog, setVisitorLog] = useState([]);
  const [verificationResult, setVerificationResult] = useState('');
  const [selectedStat, setSelectedStat] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const loadStats = useCallback(() => {
    const today = new Date().toDateString();
    const entries = dataService.getAllEntries();
    const todayEntries = entries.filter(entry => 
      new Date(entry.createdAt).toDateString() === today
    );

    setStats({
      totalVisitorsToday: todayEntries.length,
      verifiedEntries: todayEntries.filter(entry => entry.status === 'verified').length,
      pendingVerifications: todayEntries.filter(entry => entry.status === 'approved').length,
      activeOTPs: todayEntries.filter(entry => entry.otp && entry.status === 'approved').length
    });
  }, []);

  const loadVisitorLog = useCallback(() => {
    const entries = dataService.getAllEntries();
    const sortedEntries = entries
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10); // Show last 10 entries
    
    setVisitorLog(sortedEntries);
  }, []);

  useEffect(() => {
    loadStats();
    loadVisitorLog();
  }, [loadStats, loadVisitorLog]);

  const handleOtpVerification = () => {
    if (!otpCode.trim()) {
      setVerificationResult('Please enter an OTP code');
      return;
    }

    // Check if OTP exists in approved entries (resident-generated OTPs)
    const entries = dataService.getAllEntries();
    const foundEntry = entries.find(entry => 
      entry.otp === otpCode && 
      entry.status === 'approved' &&
      entry.otpGeneratedAt
    );

    if (foundEntry) {
      // Check if OTP is not expired (valid for 24 hours)
      const otpGeneratedTime = new Date(foundEntry.otpGeneratedAt);
      const currentTime = new Date();
      const hoursDiff = (currentTime - otpGeneratedTime) / (1000 * 60 * 60);
      
      if (hoursDiff <= 24) {
        setVerificationResult(`✅ OTP Verified! Welcome ${foundEntry.visitorName} to Flat ${foundEntry.flatNumber}`);
        setOtpCode('');
        
        // Update entry status to verified
        dataService.updateEntry(foundEntry.id, {
          status: 'verified',
          verifiedAt: new Date().toISOString(),
          verifiedBy: 'security'
        });
        
        // Refresh data
        loadStats();
        loadVisitorLog();
      } else {
        setVerificationResult('❌ OTP has expired (valid for 24 hours only)');
      }
    } else {
      setVerificationResult('❌ Invalid OTP. Please check the code and try again.');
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

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes === 1) return '1 minute ago';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours === 1) return '1 hour ago';
    return `${diffInHours} hours ago`;
  };

  const handleEmergencyAction = (action) => {
    switch (action) {
      case 'Emergency Call':
        // Simulate emergency call with detailed response
        const emergencyType = prompt('🚨 EMERGENCY CALL INITIATED!\n\nSelect emergency type:\n1. Medical Emergency\n2. Fire Emergency\n3. Security Threat\n4. Other\n\nEnter number (1-4):');
        
        if (emergencyType) {
          let response = '';
          switch (emergencyType) {
            case '1':
              response = '🏥 MEDICAL EMERGENCY RESPONSE!\n\n✅ Ambulance dispatched (ETA: 5-8 minutes)\n✅ Medical team notified\n✅ Building medical kit location shared\n✅ Emergency contacts alerted';
              break;
            case '2':
              response = '🔥 FIRE EMERGENCY RESPONSE!\n\n✅ Fire department dispatched (ETA: 3-5 minutes)\n✅ Fire suppression systems activated\n✅ Building evacuation initiated\n✅ All residents notified';
              break;
            case '3':
              response = '🚨 SECURITY THREAT RESPONSE!\n\n✅ Police dispatched (ETA: 2-4 minutes)\n✅ Security team mobilized\n✅ Building lockdown initiated\n✅ All residents secured';
              break;
            case '4':
              response = '🚨 GENERAL EMERGENCY RESPONSE!\n\n✅ Emergency services dispatched\n✅ Security team activated\n✅ Building protocols initiated\n✅ All residents notified';
              break;
            default:
              response = '🚨 EMERGENCY SERVICES DISPATCHED!\n\nEmergency response team is on the way.\nAll necessary protocols have been activated.';
          }
          alert(response);
        }
        break;
        
      case 'Report Maintenance':
        // Enhanced maintenance reporting
        const maintenanceType = prompt('🔧 MAINTENANCE REPORT\n\nSelect issue type:\n1. Electrical\n2. Plumbing\n3. HVAC\n4. Structural\n5. Security System\n6. Other\n\nEnter number (1-6):');
        
        if (maintenanceType) {
          const issueDescription = prompt('Please provide detailed description of the issue:');
          if (issueDescription) {
            let response = '';
            switch (maintenanceType) {
              case '1':
                response = '⚡ ELECTRICAL MAINTENANCE REPORT!\n\nIssue: ' + issueDescription + '\n\n✅ Electrician dispatched (ETA: 30-45 minutes)\n✅ Electrical safety protocols activated\n✅ Affected areas secured\n✅ Residents in affected areas notified';
                break;
              case '2':
                response = '🚰 PLUMBING MAINTENANCE REPORT!\n\nIssue: ' + issueDescription + '\n\n✅ Plumber dispatched (ETA: 20-30 minutes)\n✅ Water supply checked and secured\n✅ Affected areas isolated\n✅ Residents notified of water issues';
                break;
              case '3':
                response = '🌡️ HVAC MAINTENANCE REPORT!\n\nIssue: ' + issueDescription + '\n\n✅ HVAC technician dispatched (ETA: 1-2 hours)\n✅ Temperature monitoring activated\n✅ Backup systems checked\n✅ Residents notified of HVAC issues';
                break;
              case '4':
                response = '🏗️ STRUCTURAL MAINTENANCE REPORT!\n\nIssue: ' + issueDescription + '\n\n✅ Structural engineer dispatched (ETA: 2-4 hours)\n✅ Safety assessment initiated\n✅ Affected areas secured\n✅ Residents in affected areas evacuated if necessary';
                break;
              case '5':
                response = '🔒 SECURITY SYSTEM MAINTENANCE!\n\nIssue: ' + issueDescription + '\n\n✅ Security technician dispatched (ETA: 1-3 hours)\n✅ Manual security protocols activated\n✅ Additional security personnel deployed\n✅ All residents notified of security system issues';
                break;
              case '6':
                response = '🔧 GENERAL MAINTENANCE REPORT!\n\nIssue: ' + issueDescription + '\n\n✅ Maintenance team dispatched (ETA: 1-2 hours)\n✅ Issue assessment initiated\n✅ Appropriate specialists contacted\n✅ Residents notified';
                break;
              default:
                response = '🔧 MAINTENANCE REPORT SUBMITTED!\n\nIssue: ' + issueDescription + '\n\nMaintenance team has been notified and will respond promptly.';
            }
            alert(response);
          }
        }
        break;
        
      case 'Building Lockdown':
        // Enhanced lockdown procedure
        const lockdownReason = prompt('🔒 BUILDING LOCKDOWN INITIATED!\n\nSelect lockdown reason:\n1. Security Threat\n2. Medical Emergency\n3. Fire Emergency\n4. Natural Disaster\n5. Other\n\nEnter number (1-5):');
        
        if (lockdownReason) {
          const confirmLockdown = window.confirm('🚨 CONFIRM BUILDING LOCKDOWN!\n\nThis will:\n- Lock all building entrances and exits\n- Notify all residents immediately\n- Alert security personnel\n- Activate emergency protocols\n\nAre you sure you want to proceed?');
          
          if (confirmLockdown) {
            let response = '';
            switch (lockdownReason) {
              case '1':
                response = '🔒 SECURITY LOCKDOWN ACTIVE!\n\n✅ All entrances secured\n✅ Security personnel mobilized\n✅ Residents instructed to stay indoors\n✅ Police notified\n✅ Building perimeter secured';
                break;
              case '2':
                response = '🔒 MEDICAL EMERGENCY LOCKDOWN!\n\n✅ All entrances secured\n✅ Medical team given priority access\n✅ Residents instructed to stay clear of affected areas\n✅ Emergency services notified\n✅ Building secured for medical response';
                break;
              case '3':
                response = '🔒 FIRE EMERGENCY LOCKDOWN!\n\n✅ All entrances secured\n✅ Fire suppression systems activated\n✅ Residents evacuated to safe zones\n✅ Fire department notified\n✅ Building secured for fire response';
                break;
              case '4':
                response = '🔒 NATURAL DISASTER LOCKDOWN!\n\n✅ All entrances secured\n✅ Residents instructed to shelter in place\n✅ Emergency supplies distributed\n✅ Emergency services notified\n✅ Building secured for disaster response';
                break;
              case '5':
                response = '🔒 EMERGENCY LOCKDOWN ACTIVE!\n\n✅ All entrances secured\n✅ Residents notified\n✅ Security personnel on high alert\n✅ Emergency services notified\n✅ Building secured for emergency response';
                break;
              default:
                response = '🔒 BUILDING LOCKDOWN ACTIVE!\n\nAll entrances have been secured.\nResidents have been notified.\nSecurity personnel are on high alert.';
            }
            alert(response);
          }
        }
        break;
        
      case 'Contact Management':
        // Enhanced management contact
        const contactReason = prompt('👤 CONTACT MANAGEMENT\n\nSelect contact reason:\n1. Emergency Situation\n2. Security Issue\n3. Maintenance Problem\n4. Resident Complaint\n5. System Failure\n6. Other\n\nEnter number (1-6):');
        
        if (contactReason) {
          const urgentLevel = prompt('Select urgency level:\n1. Critical (Immediate response)\n2. High (Within 15 minutes)\n3. Medium (Within 1 hour)\n4. Low (Within 4 hours)\n\nEnter number (1-4):');
          
          if (urgentLevel) {
            let response = '';
            switch (urgentLevel) {
              case '1':
                response = '🚨 CRITICAL MANAGEMENT ALERT!\n\nManagement has been immediately notified.\nEmergency protocols are active.\nResponse time: IMMEDIATE\n\nManagement is on their way to the building.';
                break;
              case '2':
                response = '⚠️ HIGH PRIORITY MANAGEMENT ALERT!\n\nManagement has been notified with high priority.\nResponse time: Within 15 minutes\n\nManagement will respond immediately.';
                break;
              case '3':
                response = '📞 MEDIUM PRIORITY MANAGEMENT ALERT!\n\nManagement has been notified.\nResponse time: Within 1 hour\n\nManagement will respond as soon as possible.';
                break;
              case '4':
                response = '📋 LOW PRIORITY MANAGEMENT ALERT!\n\nManagement has been notified.\nResponse time: Within 4 hours\n\nManagement will respond during business hours.';
                break;
              default:
                response = '👤 MANAGEMENT CONTACTED!\n\nManagement has been notified.\nThey will respond as soon as possible.\n\nEmergency protocols are now active.';
            }
            alert(response);
          }
        }
        break;
        
      default:
        alert(`🚨 EMERGENCY ACTION: ${action}\n\nEmergency response protocols have been activated.\nAll necessary personnel have been notified.`);
    }
  };

  return (
    <div className="security-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="shield-icon">🛡️</div>
          <h1>Security Desk</h1>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Security Statistics */}
        <div className="stats-section">
          <div className="section-header">
            <div className="section-icon">📊</div>
            <h2>Security Statistics</h2>
          </div>
          <div className="stats-grid">
            <div className="stat-card clickable" onClick={() => handleStatClick('totalVisitorsToday')}>
              <div className="stat-icon people">👥</div>
              <div className="stat-number">{stats.totalVisitorsToday}</div>
              <div className="stat-label">Total Visitors Today</div>
            </div>
            <div className="stat-card clickable" onClick={() => handleStatClick('verifiedEntries')}>
              <div className="stat-icon verified">✅</div>
              <div className="stat-number">{stats.verifiedEntries}</div>
              <div className="stat-label">Verified Entries</div>
            </div>
            <div className="stat-card clickable" onClick={() => handleStatClick('pendingVerifications')}>
              <div className="stat-icon pending">⏰</div>
              <div className="stat-number">{stats.pendingVerifications}</div>
              <div className="stat-label">Pending Verifications</div>
            </div>
            <div className="stat-card clickable" onClick={() => handleStatClick('activeOTPs')}>
              <div className="stat-icon otp">🔑</div>
              <div className="stat-number">{stats.activeOTPs}</div>
              <div className="stat-label">Active OTPs</div>
            </div>
          </div>
        </div>

        {/* OTP Verification */}
        <div className="otp-section">
          <div className="section-header">
            <div className="section-icon">🔑</div>
            <h2>OTP Verification</h2>
          </div>
          <div className="otp-verification">
            <div className="otp-input-group">
              <label htmlFor="otpCode">Enter OTP Code</label>
              <input
                type="text"
                id="otpCode"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="ABC123"
                className="otp-input"
              />
            </div>
            <button className="verify-btn" onClick={handleOtpVerification}>
              <span className="verify-icon">✓</span>
              Verify OTP
            </button>
            {verificationResult && (
              <div className={`verification-result ${verificationResult.includes('✅') ? 'success' : 'error'}`}>
                {verificationResult}
              </div>
            )}
          </div>
        </div>

        {/* Visitor Log */}
        <div className="visitor-log-section">
          <div className="section-header">
            <div className="section-icon">📋</div>
            <h2>Visitor Log</h2>
          </div>
          <div className="visitor-log">
            {visitorLog.length === 0 ? (
              <p className="no-visitors">No visitor entries found.</p>
            ) : (
              visitorLog.map(entry => (
                <div key={entry.id} className="visitor-entry">
                  <div className="visitor-info">
                    <div className="visitor-name">{entry.visitorName}</div>
                    <div className="visitor-phone">📞 {entry.visitorPhone}</div>
                    <div className="visitor-purpose">Purpose: {entry.purpose}</div>
                    <div className="visitor-time">🕒 {formatTimeAgo(entry.createdAt)}</div>
                  </div>
                  <div className="visitor-status">
                    <span className={`status-badge ${entry.status}`}>
                      {entry.status === 'pending' && '⏳ Pending'}
                      {entry.status === 'approved' && '✅ Approved'}
                      {entry.status === 'verified' && '🔐 Verified'}
                      {entry.status === 'rejected' && '❌ Rejected'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Emergency Actions */}
        <div className="emergency-section">
          <div className="section-header">
            <div className="section-icon">⚠️</div>
            <h2>Emergency Actions</h2>
          </div>
          <div className="emergency-actions">
            <button 
              className="emergency-btn emergency-call"
              onClick={() => handleEmergencyAction('Emergency Call')}
            >
              <span className="emergency-icon">📞</span>
              Emergency Call
            </button>
            <button 
              className="emergency-btn maintenance"
              onClick={() => handleEmergencyAction('Report Maintenance')}
            >
              <span className="emergency-icon">🔧</span>
              Report Maintenance
            </button>
            <button 
              className="emergency-btn lockdown"
              onClick={() => handleEmergencyAction('Building Lockdown')}
            >
              <span className="emergency-icon">🔒</span>
              Building Lockdown
            </button>
            <button 
              className="emergency-btn management"
              onClick={() => handleEmergencyAction('Contact Management')}
            >
              <span className="emergency-icon">👤</span>
              Contact Management
            </button>
          </div>
        </div>
      </div>

      {/* Modal for detailed statistics */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedStat === 'totalVisitorsToday' && 'Total Visitors Today Details'}
                {selectedStat === 'verifiedEntries' && 'Verified Entries Details'}
                {selectedStat === 'pendingVerifications' && 'Pending Verifications Details'}
                {selectedStat === 'activeOTPs' && 'Active OTPs Details'}
              </h3>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <div className="modal-body">
              {selectedStat === 'totalVisitorsToday' && (
                <div className="stat-details">
                  <p>All visitors who have requested entry today:</p>
                  <div className="visitor-list">
                    {dataService.getAllEntries()
                      .filter(entry => new Date(entry.createdAt).toDateString() === new Date().toDateString())
                      .map(entry => (
                        <div key={entry.id} className="visitor-item">
                          <div className="visitor-info">
                            <strong>{entry.visitorName}</strong>
                            <span className="visitor-phone">📞 {entry.visitorPhone}</span>
                            <span className="visitor-purpose">{entry.purpose}</span>
                            <span className="visitor-time">🕒 {formatTimeAgo(entry.createdAt)}</span>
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
              {selectedStat === 'verifiedEntries' && (
                <div className="stat-details">
                  <p>Visitors with verified entries today:</p>
                  <div className="visitor-list">
                    {dataService.getAllEntries()
                      .filter(entry => 
                        entry.status === 'approved' && 
                        new Date(entry.updatedAt).toDateString() === new Date().toDateString()
                      )
                      .map(entry => (
                        <div key={entry.id} className="visitor-item">
                          <div className="visitor-info">
                            <strong>{entry.visitorName}</strong>
                            <span className="visitor-phone">📞 {entry.visitorPhone}</span>
                            <span className="visitor-purpose">{entry.purpose}</span>
                            <span className="visitor-time">🕒 {formatTimeAgo(entry.updatedAt)}</span>
                          </div>
                          <div className="visitor-status">
                            <span className="status-badge approved">✅ Verified</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {selectedStat === 'pendingVerifications' && (
                <div className="stat-details">
                  <p>Visitors waiting for verification today:</p>
                  <div className="visitor-list">
                    {dataService.getAllEntries()
                      .filter(entry => 
                        entry.status === 'pending' && 
                        new Date(entry.createdAt).toDateString() === new Date().toDateString()
                      )
                      .map(entry => (
                        <div key={entry.id} className="visitor-item">
                          <div className="visitor-info">
                            <strong>{entry.visitorName}</strong>
                            <span className="visitor-phone">📞 {entry.visitorPhone}</span>
                            <span className="visitor-purpose">{entry.purpose}</span>
                            <span className="visitor-time">🕒 {formatTimeAgo(entry.createdAt)}</span>
                          </div>
                          <div className="visitor-status">
                            <span className="status-badge pending">⏳ Pending Verification</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {selectedStat === 'activeOTPs' && (
                <div className="stat-details">
                  <p>Active OTPs for today's visitors:</p>
                  <div className="visitor-list">
                    {dataService.getAllEntries()
                      .filter(entry => 
                        entry.otp && 
                        entry.status === 'approved' && 
                        new Date(entry.updatedAt).toDateString() === new Date().toDateString()
                      )
                      .map(entry => (
                        <div key={entry.id} className="visitor-item">
                          <div className="visitor-info">
                            <strong>{entry.visitorName}</strong>
                            <span className="visitor-phone">📞 {entry.visitorPhone}</span>
                            <span className="visitor-purpose">{entry.purpose}</span>
                            <span className="visitor-otp">🔑 OTP: {entry.otp}</span>
                            <span className="visitor-time">🕒 {formatTimeAgo(entry.updatedAt)}</span>
                          </div>
                          <div className="visitor-status">
                            <span className="status-badge otp">🔑 Active OTP</span>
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
    </div>
  );
};

export default SecurityDashboard;
