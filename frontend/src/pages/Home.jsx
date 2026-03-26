import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-container">
      <div className="hero-section">
        <h1> Student Performance Prediction System</h1>
        <p>
          Register, login, and predict your academic performance based on key study indicators.
          Use machine learning to analyze study patterns and predict academic outcomes.
        </p>
        <div className="cta-buttons">
          <Link to="/register" className="btn-primary">
            Get Started
          </Link>
          <Link to="/login" className="btn-secondary">
            Login
          </Link>
        </div>
      </div>

      <div className="features-section">
        <div className="feature-card">
          <h3> Student Profiles</h3>
          <p>
            Maintain detailed student profiles with academic info, study hours, and attendance tracking.
          </p>
        </div>
        <div className="feature-card">
          <h3> Performance Prediction</h3>
          <p>
            Use machine learning models to analyze study patterns and predict academic performance.
          </p>
        </div>
        <div className="feature-card">
          <h3> Data Insights</h3>
          <p>
            Access dashboards with statistics, charts, and reports to better understand student trends.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;