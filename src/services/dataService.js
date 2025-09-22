// JSON-based data storage service
class DataService {
  constructor() {
    this.users = JSON.parse(localStorage.getItem('gatebell_users')) || [];
    this.entries = JSON.parse(localStorage.getItem('gatebell_entries')) || [];
    this.notifications = JSON.parse(localStorage.getItem('gatebell_notifications')) || [];
    
    // Clear old data and reinitialize with new passwords
    this.clearAndReinitialize();
  }

  clearAndReinitialize() {
    // Only clear and reinitialize if no users exist or if we need to update passwords
    const existingUsers = JSON.parse(localStorage.getItem('gatebell_users')) || [];
    const needsUpdate = existingUsers.length === 0 || 
                       existingUsers.some(user => user.password === user.username);
    
    if (needsUpdate) {
      // Clear localStorage to ensure fresh data with new passwords
      localStorage.removeItem('gatebell_users');
      localStorage.removeItem('gatebell_entries');
      localStorage.removeItem('gatebell_notifications');
      localStorage.removeItem('gatebell_pre_approvals');
      localStorage.removeItem('gatebell_communities');
      
      // Reset arrays
      this.users = [];
      this.entries = [];
      this.notifications = [];
      
      // Reinitialize with new data
      this.initializeDefaultData();
    }
  }

  initializeDefaultData() {
    if (this.users.length === 0) {
      // Application Admin (Super Admin)
      this.users.push({
        id: 'app_admin_001',
        name: 'Application Admin',
        username: 'app_admin',
        email: 'appadmin@gatebell.com',
        phone: '+91-9876543210',
        role: 'app_admin',
        password: 'app123',
        isActive: true,
        createdAt: new Date().toISOString()
      });

      // Community Admin
      this.users.push({
        id: 'community_admin_001',
        name: 'Community Admin',
        username: 'community_admin',
        email: 'community@gatebell.com',
        phone: '+91-9876543211',
        role: 'community_admin',
        password: 'community123',
        communityId: 'community_001',
        isActive: true,
        createdAt: new Date().toISOString()
      });

      // Security Guard
      this.users.push({
        id: 'security_001',
        name: 'Security Guard',
        username: 'security_demo',
        email: 'security@gatebell.com',
        phone: '+91-9876543212',
        role: 'security',
        password: 'security123',
        communityId: 'community_001',
        gateId: 'gate_001',
        isActive: true,
        createdAt: new Date().toISOString()
      });

      // Sample residents
      this.users.push({
        id: 'resident_001',
        name: 'John Doe',
        username: 'resident_demo',
        email: 'john@example.com',
        phone: '+91-9876543213',
        role: 'resident',
        password: 'resident123',
        flatNumber: 'A-101',
        communityId: 'community_001',
        isActive: true,
        createdAt: new Date().toISOString()
      });

      this.users.push({
        id: 'resident_002',
        name: 'Jane Smith',
        username: 'jane_demo',
        email: 'jane@example.com',
        phone: '+91-9876543214',
        role: 'resident',
        password: 'resident123',
        flatNumber: 'B-202',
        communityId: 'community_001',
        isActive: true,
        createdAt: new Date().toISOString()
      });

      // Sample visitor
      this.users.push({
        id: 'visitor_001',
        name: 'Visitor',
        username: 'visitor_demo',
        email: 'visitor@example.com',
        phone: '+91-9876543215',
        role: 'visitor',
        password: 'visitor123',
        isActive: true,
        createdAt: new Date().toISOString()
      });

      this.saveUsers();
    }
  }

  // User management
  saveUsers() {
    localStorage.setItem('gatebell_users', JSON.stringify(this.users));
  }

  getUserById(id) {
    return this.users.find(user => user.id === id);
  }

  getUserByEmail(email) {
    return this.users.find(user => user.email === email);
  }

  getUserByUsername(username) {
    return this.users.find(user => user.username === username);
  }

  authenticateUser(login, password) {
    // Try username first, then email
    let user = this.getUserByUsername(login);
    if (!user) {
      user = this.getUserByEmail(login);
    }
    
    if (user && user.password === password && user.isActive) {
      return user;
    }
    return null;
  }

  registerUser(userData) {
    const newUser = {
      id: `user_${Date.now()}`,
      ...userData,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    this.users.push(newUser);
    this.saveUsers();
    return newUser;
  }

  updateUser(userId, updates) {
    const userIndex = this.users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates };
      this.saveUsers();
      return this.users[userIndex];
    }
    return null;
  }

  // Entry management
  saveEntries() {
    localStorage.setItem('gatebell_entries', JSON.stringify(this.entries));
  }

  createEntry(entryData) {
    const newEntry = {
      id: `entry_${Date.now()}`,
      ...entryData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      otp: this.generateOTP()
    };
    this.entries.push(newEntry);
    this.saveEntries();
    return newEntry;
  }

  updateEntry(entryId, updates) {
    const entryIndex = this.entries.findIndex(entry => entry.id === entryId);
    if (entryIndex !== -1) {
      this.entries[entryIndex] = { ...this.entries[entryIndex], ...updates };
      this.saveEntries();
      return this.entries[entryIndex];
    }
    return null;
  }

  updateEntryStatus(entryId, status) {
    const entryIndex = this.entries.findIndex(entry => entry.id === entryId);
    if (entryIndex !== -1) {
      const updates = {
        status: status,
        updatedAt: new Date().toISOString()
      };
      
      // Generate new OTP when approved
      if (status === 'approved') {
        updates.otp = this.generateOTP();
        updates.otpGeneratedAt = new Date().toISOString();
      }
      
      this.entries[entryIndex] = { 
        ...this.entries[entryIndex], 
        ...updates
      };
      this.saveEntries();
      return this.entries[entryIndex];
    }
    return null;
  }

  getEntriesByResident(residentId) {
    return this.entries.filter(entry => entry.residentId === residentId);
  }

  getEntriesByStatus(status) {
    return this.entries.filter(entry => entry.status === status);
  }

  getAllEntries() {
    return this.entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // OTP generation
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  verifyOTP(entryId, otp) {
    const entry = this.entries.find(e => e.id === entryId);
    return entry && entry.otp === otp;
  }

  getOTPForEntry(entryId) {
    const entry = this.entries.find(e => e.id === entryId);
    return entry ? entry.otp : null;
  }

  getLatestOTP() {
    const approvedEntries = this.entries.filter(entry => entry.status === 'approved');
    if (approvedEntries.length > 0) {
      const latestEntry = approvedEntries.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
      return {
        otp: latestEntry.otp,
        visitorName: latestEntry.visitorName,
        generatedAt: latestEntry.otpGeneratedAt
      };
    }
    return null;
  }

  // Notifications
  saveNotifications() {
    localStorage.setItem('gatebell_notifications', JSON.stringify(this.notifications));
  }

  createNotification(notificationData) {
    const newNotification = {
      id: `notif_${Date.now()}`,
      ...notificationData,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.notifications.push(newNotification);
    this.saveNotifications();
    return newNotification;
  }

  getNotificationsByUser(userId) {
    return this.notifications
      .filter(notif => notif.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  markNotificationAsRead(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      this.saveNotifications();
    }
  }

  // Utility methods
  getResidents(communityId = null) {
    let residents = this.users.filter(user => user.role === 'resident');
    if (communityId) {
      residents = residents.filter(user => user.communityId === communityId);
    }
    return residents;
  }

  getSecurityGuards(communityId = null) {
    let guards = this.users.filter(user => user.role === 'security');
    if (communityId) {
      guards = guards.filter(user => user.communityId === communityId);
    }
    return guards;
  }

  getCommunityAdmins() {
    return this.users.filter(user => user.role === 'community_admin');
  }

  getAppAdmins() {
    return this.users.filter(user => user.role === 'app_admin');
  }

  getVisitors() {
    return this.users.filter(user => user.role === 'visitor');
  }

  // Community management
  getCommunities() {
    const communities = JSON.parse(localStorage.getItem('gatebell_communities')) || [];
    if (communities.length === 0) {
      const defaultCommunity = {
        id: 'community_001',
        name: 'Sunrise Gardens',
        address: '123 Main Street, City',
        totalFlats: 100,
        totalGates: 2,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('gatebell_communities', JSON.stringify([defaultCommunity]));
      return [defaultCommunity];
    }
    return communities;
  }

  // QR Code generation
  generateQRCode(entryId) {
    return `GATEBELL_${entryId}_${Date.now()}`;
  }

  // Pre-approval system
  createPreApproval(visitorData, residentId) {
    const preApproval = {
      id: `pre_${Date.now()}`,
      ...visitorData,
      residentId,
      qrCode: this.generateQRCode(`pre_${Date.now()}`),
      status: 'pre_approved',
      createdAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    };
    
    const preApprovals = JSON.parse(localStorage.getItem('gatebell_pre_approvals')) || [];
    preApprovals.push(preApproval);
    localStorage.setItem('gatebell_pre_approvals', JSON.stringify(preApprovals));
    
    return preApproval;
  }

  getPreApprovals(residentId) {
    const preApprovals = JSON.parse(localStorage.getItem('gatebell_pre_approvals')) || [];
    return preApprovals.filter(approval => approval.residentId === residentId);
  }

  // Reporting and analytics
  getEntryStats(communityId = null, startDate = null, endDate = null) {
    let entries = this.entries;
    
    if (communityId) {
      const residents = this.getResidents(communityId);
      const residentIds = residents.map(r => r.id);
      entries = entries.filter(entry => residentIds.includes(entry.residentId));
    }
    
    if (startDate && endDate) {
      entries = entries.filter(entry => {
        const entryDate = new Date(entry.createdAt);
        return entryDate >= new Date(startDate) && entryDate <= new Date(endDate);
      });
    }
    
    return {
      total: entries.length,
      pending: entries.filter(e => e.status === 'pending').length,
      approved: entries.filter(e => e.status === 'approved').length,
      rejected: entries.filter(e => e.status === 'rejected').length,
      verified: entries.filter(e => e.status === 'verified').length,
      byType: {
        guest: entries.filter(e => e.visitorType === 'guest').length,
        delivery: entries.filter(e => e.visitorType === 'delivery').length,
        service: entries.filter(e => e.visitorType === 'service').length,
        maintenance: entries.filter(e => e.visitorType === 'maintenance').length
      }
    };
  }

  // Role-based data access
  getEntriesForUser(user) {
    switch (user.role) {
      case 'app_admin':
        return this.getAllEntries();
      case 'community_admin':
        return this.entries.filter(entry => {
          const resident = this.getUserById(entry.residentId);
          return resident && resident.communityId === user.communityId;
        });
      case 'security':
        return this.entries.filter(entry => {
          const resident = this.getUserById(entry.residentId);
          return resident && resident.communityId === user.communityId;
        });
      case 'resident':
        return this.getEntriesByResident(user.id);
      case 'visitor':
        return this.entries.filter(entry => entry.requestedBy === user.id);
      default:
        return [];
    }
  }
}

const dataService = new DataService();
export default dataService;
