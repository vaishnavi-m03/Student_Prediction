import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const PredictionForm = ({ user }) => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    attendance: '',
    study_hours: '',
    past_score: '',
    assignments_submitted: '',
    extracurricular: 0
  });
  
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Debug: Log user when it changes
  useEffect(() => {
    console.log('User data in PredictionForm:', user);
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'extracurricular' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setPrediction(null);

    // Get user from localStorage as backup
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user?.id || storedUser?.id;

    console.log('Using user ID:', userId);
    console.log('Form data:', formData);

    if (!userId) {
      setError('Please log in again. User not found.');
      setLoading(false);
      return;
    }

    const payload = {
      student_id: userId,
      attendance: parseFloat(formData.attendance),
      study_hours: parseFloat(formData.study_hours),
      past_score: parseFloat(formData.past_score),
      assignments_submitted: parseInt(formData.assignments_submitted),
      extracurricular: parseInt(formData.extracurricular)
    };

    console.log('Full payload:', payload);

    try {
      const response = await api.post('/predict', payload);
      console.log('Response:', response.data);
      setPrediction(response.data);
    } catch (err) {
      console.error('Error:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.error || err.message || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container" style={{ padding: '20px', maxWidth: '500px', margin: '0 auto',marginTop:'70px' }}>
      <h2> Predict Performance</h2>
      
      {error && (
        <div style={{ color: 'red', padding: '10px', background: '#ffe6e6', marginBottom: '15px', borderRadius: '5px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: '25px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Attendance (%)</label>
          <input
            type="number"
            name="attendance"
            value={formData.attendance}
            onChange={handleChange}
            required
            min="0"
            max="100"
            style={{ width: '100%', padding: '8px' }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Study Hours (per day)</label>
          <input
            type="number"
            name="study_hours"
            value={formData.study_hours}
            onChange={handleChange}
            required
            min="0"
            max="24"
            style={{ width: '100%', padding: '8px' }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Past Score (%)</label>
          <input
            type="number"
            name="past_score"
            value={formData.past_score}
            onChange={handleChange}
            required
            min="0"
            max="100"
            style={{ width: '100%', padding: '8px' }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Assignments Submitted</label>
          <input
            type="number"
            name="assignments_submitted"
            value={formData.assignments_submitted}
            onChange={handleChange}
            required
            min="0"
            max="10"
            style={{ width: '100%', padding: '8px' }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Extracurricular Activities</label>
          <select
            name="extracurricular"
            value={formData.extracurricular}
            onChange={handleChange}
            required
            style={{ width: '100%', padding: '8px' }}
          >
            <option value={0}>No</option>
            <option value={1}>Yes</option>
          </select>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            width: '100%', 
            padding: '12px', 
            background: loading ? '#ccc' : '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Predicting...' : ' Predict'}
        </button>
      </form>

      {prediction && (
        <div style={{ marginTop: '20px', padding: '15px', background: '#d4edda', borderRadius: '5px' }}>
          <h3> Prediction Result</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: prediction.predicted_grade === 'Pass' ? 'green' : 'red' }}>
            {prediction.predicted_grade}
          </div>
          <p>Confidence: {(prediction.probability * 100).toFixed(2)}%</p>
          <button 
            onClick={() => navigate('/history')}
            style={{ padding: '8px 16px', marginTop: '10px' }}
          >
            View History
          </button>
        </div>
      )}
    </div>
  );
};

export default PredictionForm;