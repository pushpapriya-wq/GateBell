import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import dataService from '../../services/dataService';
import './EntryRequest.css';

const EntryRequest = ({ onEntryCreated }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    visitorName: '',
    visitorPhone: '',
    visitorType: 'guest',
    purpose: '',
    residentId: '',
    expectedTime: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user.role === 'resident') {
      setFormData(prev => ({ ...prev, residentId: user.id }));
    }
  }, [user]);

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
        requestedByName: user.name
      };

      const newEntry = dataService.createEntry(entryData);
      
      // Create notification for resident
      if (user.role !== 'resident') {
        dataService.createNotification({
          userId: formData.residentId,
          type: 'entry_request',
          title: 'New Entry Request',
          message: `${formData.visitorName} is requesting entry to visit you`,
          entryId: newEntry.id,
          priority: 'high'
        });
      }

      setSuccess('Entry request created successfully! OTP has been generated.');
      setFormData({
        visitorName: '',
        visitorPhone: '',
        visitorType: 'guest',
        purpose: '',
        residentId: user.role === 'resident' ? user.id : '',
        expectedTime: ''
      });
      
      if (onEntryCreated) {
        onEntryCreated();
      }
    } catch (err) {
      setError('Failed to create entry request. Please try again.');
    }
    
    setLoading(false);
  };

  const getResidents = () => {
    return dataService.getResidents();
  };

  const getVisitorTypeOptions = () => {
    if (user.role === 'resident') {
      return [
        { value: 'guest', label: 'Guest', icon: '👥' },
        { value: 'delivery', label: 'Delivery', icon: '📦' },
        { value: 'service', label: 'Service Provider', icon: '🔧' }
      ];
    }
    return [
      { value: 'guest', label: 'Guest', icon: '👥' },
      { value: 'delivery', label: 'Delivery', icon: '📦' },
      { value: 'service', label: 'Service Provider', icon: '🔧' },
      { value: 'maintenance', label: 'Maintenance', icon: '🛠️' }
    ];
  };

  return (
    <div className="entry-request">
      <div className="entry-header">
        <h2>Create Entry Request</h2>
        <p>Request access for visitors, deliveries, or service providers</p>
      </div>

      <form onSubmit={handleSubmit} className="entry-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="visitorName">Visitor Name *</label>
            <input
              type="text"
              id="visitorName"
              name="visitorName"
              value={formData.visitorName}
              onChange={handleChange}
              required
              placeholder="Enter visitor's full name"
            />
          </div>
          <div className="form-group">
            <label htmlFor="visitorPhone">Phone Number *</label>
            <input
              type="tel"
              id="visitorPhone"
              name="visitorPhone"
              value={formData.visitorPhone}
              onChange={handleChange}
              required
              placeholder="Enter phone number"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="visitorType">Visitor Type *</label>
            <select
              id="visitorType"
              name="visitorType"
              value={formData.visitorType}
              onChange={handleChange}
              required
            >
              {getVisitorTypeOptions().map(option => (
                <option key={option.value} value={option.value}>
                  {option.icon} {option.label}
                </option>
              ))}
            </select>
          </div>
          {user.role !== 'resident' && (
            <div className="form-group">
              <label htmlFor="residentId">Resident *</label>
              <select
                id="residentId"
                name="residentId"
                value={formData.residentId}
                onChange={handleChange}
                required
              >
                <option value="">Select Resident</option>
                {getResidents().map(resident => (
                  <option key={resident.id} value={resident.id}>
                    {resident.name} - {resident.flatNumber}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="purpose">Purpose of Visit *</label>
          <textarea
            id="purpose"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            required
            placeholder="Describe the purpose of the visit"
            rows="3"
          />
        </div>

        <div className="form-group">
          <label htmlFor="expectedTime">Expected Time</label>
          <input
            type="datetime-local"
            id="expectedTime"
            name="expectedTime"
            value={formData.expectedTime}
            onChange={handleChange}
          />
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
              Creating Request...
            </>
          ) : (
            <>
              <span className="button-icon">📝</span>
              Create Entry Request
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default EntryRequest;
