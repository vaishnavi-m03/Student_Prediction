import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [stats, setStats] = useState({ total_students: 0, total_predictions: 0, predictions_today: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');  // Added for error handling
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, predictionsRes, statsRes] = await Promise.all([
        api.get('/admin/students'),
        api.get('/admin/predictions'),
        api.get('/admin/stats')
      ]);
      
      setStudents(studentsRes.data);
      setPredictions(predictionsRes.data);
      setStats(statsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setError('Failed to load admin data. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Loading Admin Dashboard...</h1>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1> Admin Dashboard</h1>
          <p style={{ color: 'red' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1> Admin Dashboard</h1>
        <p>Manage students, view predictions, and analyze performance data</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{stats.total_students}</h3>
          <p>Total Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.total_predictions}</h3>
          <p>Total Predictions</p>
        </div>
        <div className="stat-card">
          <h3>{stats.predictions_today}</h3>
          <p>Predictions Today</p>
        </div>
        <div className="stat-card">
          <h3>{predictions.length > 0 ? ((predictions.filter(p => p.predicted_grade === 'Pass').length / predictions.length) * 100).toFixed(1) : 0}%</h3>
          <p>Pass Rate</p>
        </div>
      </div>

      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button 
          className={`btn-submit ${activeTab === 'overview' ? '' : 'btn-secondary'}`}
          onClick={() => setActiveTab('overview')}
          style={{ width: 'auto', padding: '0.75rem 2rem' }}
        >
          Overview
        </button>
        <button 
          className={`btn-submit ${activeTab === 'students' ? '' : 'btn-secondary'}`}
          onClick={() => setActiveTab('students')}
          style={{ width: 'auto', padding: '0.75rem 2rem' }}
        >
          Students
        </button>
        <button 
          className={`btn-submit ${activeTab === 'predictions' ? '' : 'btn-secondary'}`}
          onClick={() => setActiveTab('predictions')}
          style={{ width: 'auto', padding: '0.75rem 2rem' }}
        >
          Predictions
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="dashboard-actions">
          <div className="action-card">
            <h3> Student Management</h3>
            <p>View and manage all registered students</p>
            <button onClick={() => setActiveTab('students')} className="btn-action">
              View Students
            </button>
          </div>
          <div className="action-card">
            <h3> Prediction Analysis</h3>
            <p>Analyze all prediction data and trends</p>
            <button onClick={() => setActiveTab('predictions')} className="btn-action">
              View Predictions
            </button>
          </div>
          <div className="action-card">
            <h3> Performance Insights</h3>
            <p>Get detailed insights on student performance</p>
            <button className="btn-action">
              View Insights
            </button>
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="table-container">
          <h2>Registered Students</h2>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Course</th>
                <th>Year</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.roll_number}</td>
                  <td>{student.first_name} {student.last_name}</td>
                  <td>{student.course}</td>
                  <td>{student.year}</td>
                  <td>{student.contact}</td>
                  <td>{student.email}</td>
                  <td>
                    <button className="btn-table btn-view">View</button>
                    <button className="btn-table btn-delete">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'predictions' && (
        <div className="table-container">
          <h2>Prediction Details</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Student Name</th>
                <th>Roll No</th>
                <th>Course</th>
                <th>Prediction</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((pred) => (
                <tr key={pred.id}>
                  <td>{new Date(pred.created_at).toLocaleDateString()}</td>
                  <td>{pred.student_name}</td>
                  <td>{pred.roll_number}</td>
                  <td>{pred.course}</td>
                  <td>
                    <span 
                      className={`prediction-grade ${pred.predicted_grade.toLowerCase()}`}
                      style={{ fontSize: '0.9rem', padding: '0.25rem 0.75rem' }}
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
    </div>
  );
};

export default AdminDashboard;