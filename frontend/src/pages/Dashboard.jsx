import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Dashboard = ({ user }) => {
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

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user.first_name} {user.last_name}! </h1>
        <p>Roll Number: {user.roll_number} | Course: {user.course} | Year: {user.year}</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{predictions.length}</h3>
          <p>Total Predictions</p>
        </div>
        <div className="stat-card">
          <h3>{predictions.filter(p => p.predicted_grade === 'Pass').length}</h3>
          <p>Predicted Pass</p>
        </div>
        <div className="stat-card">
          <h3>{predictions.filter(p => p.predicted_grade === 'Fail').length}</h3>
          <p>Predicted Fail</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <div className="action-card">
          <h3> Make a Prediction</h3>
          <p>
            Use our machine learning model to predict your academic performance based on
            your study patterns and attendance.
          </p>
          <Link to="/predict" className="btn-action">
            Predict Now
          </Link>
        </div>

        <div className="action-card">
          <h3> View History</h3>
          <p>
            Check your prediction history and track your academic progress over time.
          </p>
          <Link to="/history" className="btn-action">
            View History
          </Link>
        </div>

        <div className="action-card">
          <h3>  My Profile</h3>
          <p>
            View and update your profile information, including personal details and academic info.
          </p>
          <Link to="/profile" className="btn-action">
            View Profile
          </Link>
        </div>
      </div>

      {predictions.length > 0 && (
        <div className="table-container" style={{ marginTop: '2rem' }}>
          <h2>Recent Predictions</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Attendance</th>
                <th>Study Hours</th>
                <th>Past Score</th>
                <th>Prediction</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {predictions.slice(0, 5).map((pred) => (
                <tr key={pred.id}>
                  <td>{new Date(pred.created_at).toLocaleDateString()}</td>
                  <td>{pred.attendance}%</td>
                  <td>{pred.study_hours} hrs</td>
                  <td>{pred.past_score}%</td>
                  <td>
                    <span className={`prediction-grade ${pred.predicted_grade.toLowerCase()}`}>
                      {pred.predicted_grade}
                    </span>
                  </td>
                  <td>{(pred.probability * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;