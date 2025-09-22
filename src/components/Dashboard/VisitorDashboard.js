import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import dataService from '../../services/dataService';
import './VisitorDashboard.css';

const VisitorDashboard = () => {

  return (
    <div className="visitor-dashboard">
      <div className="entry-portal-header">
        <div className="header-left">
          <div className="portal-icon">🚪</div>
          <h1>Entry Portal</h1>
        </div>
      </div>

      <div className="entry-request-section">
        <div className="request-header">
          <div className="request-icon">👤+</div>
          <div className="request-title">Request Entry Access</div>
          <div className="request-subtitle">Fill the form below to request entry to the community.</div>
        </div>

        <RequestEntry />
      </div>
    </div>
  );
};

const RequestEntry = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    visitorName: '',
    visitorPhone: '',
    flatNumber: '',
    purpose: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const entryData = {
        ...formData,
        requestedBy: user.id,
        visitorType: 'guest',
        residentId: 'resident_001' // Assign to the demo resident
      };

      const newEntry = dataService.createEntry(entryData);
      
      // Create notification for the resident
      dataService.createNotification({
        type: 'entry_request',
        title: 'New Visitor Entry Request',
        message: `${formData.visitorName} is requesting entry to your residence.`,
        recipientId: 'resident_001',
        entryId: newEntry.id
      });
      
      setSuccess('Entry request submitted successfully! After approval from the resident, you will receive an OTP for entry verification.');
      setFormData({
        visitorName: '',
        visitorPhone: '',
        flatNumber: '',
        purpose: ''
      });
    } catch (err) {
      setError('Failed to submit entry request. Please try again.');
    }
    
    setLoading(false);
  };

  return (
    <div className="entry-form-container">
      <form onSubmit={handleSubmit} className="entry-form">
        <div className="form-group">
          <label htmlFor="visitorName">Your Name</label>
          <input
            type="text"
            id="visitorName"
            name="visitorName"
            value={formData.visitorName}
            onChange={handleChange}
            required
            placeholder="Enter your full name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="visitorPhone">Phone Number</label>
          <input
            type="tel"
            id="visitorPhone"
            name="visitorPhone"
            value={formData.visitorPhone}
            onChange={handleChange}
            required
            placeholder="Enter your phone number"
          />
        </div>

        <div className="form-group">
          <label htmlFor="flatNumber">Flat Number to Visit</label>
          <input
            type="text"
            id="flatNumber"
            name="flatNumber"
            value={formData.flatNumber}
            onChange={handleChange}
            required
            placeholder="e.g., A-101, B-205"
          />
        </div>

        <div className="form-group">
          <label htmlFor="purpose">Purpose of Visit</label>
          <select
            id="purpose"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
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


        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            <span className="success-icon">✅</span>
            {success}
          </div>
        )}

        <button 
          type="submit" 
          className="submit-button"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Submitting Request...
            </>
          ) : (
            <>
              <span className="button-icon">✈️</span>
              Submit Request
            </>
          )}
        </button>
      </form>
    </div>
  );
};


export default VisitorDashboard;
