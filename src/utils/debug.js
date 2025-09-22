// Debug utilities for GateBell
export const clearAllData = () => {
  localStorage.removeItem('gatebell_users');
  localStorage.removeItem('gatebell_entries');
  localStorage.removeItem('gatebell_notifications');
  localStorage.removeItem('gatebell_pre_approvals');
  localStorage.removeItem('gatebell_communities');
  localStorage.removeItem('gatebell_current_user');
  console.log('All GateBell data cleared from localStorage');
  window.location.reload();
};

export const getStoredUsers = () => {
  const users = JSON.parse(localStorage.getItem('gatebell_users')) || [];
  console.log('Stored users:', users);
  return users;
};

export const testAuthentication = (username, password) => {
  const users = getStoredUsers();
  const user = users.find(u => u.username === username);
  console.log('Testing authentication for:', { username, password });
  console.log('Found user:', user);
  if (user) {
    console.log('User password:', user.password);
    console.log('Password match:', user.password === password);
    console.log('User active:', user.isActive);
  }
  return user && user.password === password && user.isActive;
};

// Make functions available globally for debugging
if (typeof window !== 'undefined') {
  window.clearAllData = clearAllData;
  window.getStoredUsers = getStoredUsers;
  window.testAuthentication = testAuthentication;
}
