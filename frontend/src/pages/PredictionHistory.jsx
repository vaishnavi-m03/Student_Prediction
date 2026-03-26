import React, { useState, useEffect } from 'react';
import api from '../services/api';

const PredictionHistory = ({ user }) => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      const response = await api.get(`/predictions/${user.id}`);
      setPredictions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching predictions:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1> Prediction History</h1>
        <p>View all your past predictions and track your progress</p>
      </div>

      {predictions.length === 0 ? (
        <div className="table-container">
          <p style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            No predictions yet. Click "Predict" to make your first prediction!
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Date & Time</th>
                <th>Attendance (%)</th>
                <th>Study Hours</th>
                <th>Past Score (%)</th>
                <th>Assignments</th>
                <th>Extracurricular</th>
                <th>Prediction</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((pred, index) => (
                <tr key={pred.id}>
                  <td>{predictions.length - index}</td>
                  <td>{new Date(pred.created_at).toLocaleString()}</td>
                  <td>{pred.attendance}%</td>
                  <td>{pred.study_hours} hrs/day</td>
                  <td>{pred.past_score}%</td>
                  <td>{pred.assignments_submitted}/10</td>
                  <td>{pred.extracurricular === 1 ? 'Yes' : 'No'}</td>
                  <td>
                    <span 
                      className={`prediction-grade ${pred.predicted_grade.toLowerCase()}`}
                      style={{ fontSize: '1rem', padding: '0.25rem 0.75rem' }}
                    >
                      {pred.predicted_grade}
                    </span>
                  </td>
                  <td>{(pred.probability * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>{predictions.length}</h3>
            <p>Total Predictions</p>
          </div>
          <div className="stat-card">
            <h3>{predictions.filter(p => p.predicted_grade === 'Pass').length}</h3>
            <p>Pass Predictions</p>
          </div>
          <div className="stat-card">
            <h3>{predictions.filter(p => p.predicted_grade === 'Fail').length}</h3>
            <p>Fail Predictions</p>
          </div>
          <div className="stat-card">
            <h3>
              {predictions.length > 0 
                ? ((predictions.reduce((sum, p) => sum + p.probability, 0) / predictions.length) * 100).toFixed(1)
                : 0}%
            </h3>
            <p>Average Confidence</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionHistory;