import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Profile = ({ user, setUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    contact: '',
    address: '',
    course: '',
    year: '',
  });

  // ✅ ALWAYS FETCH LATEST DATA WHEN PAGE LOADS
  useEffect(() => {
    const fetchLatestUser = async () => {
      try {
        const response = await api.get(`/profile/${user.id}`);
        const freshUser = response.data;

        console.log("Auto refreshed user:", freshUser);

        setUser(freshUser);
        localStorage.setItem('user', JSON.stringify(freshUser));

        setFormData({
          first_name: freshUser.first_name || '',
          last_name: freshUser.last_name || '',
          email: freshUser.email || '',
          contact: freshUser.contact || '',
          address: freshUser.address || '',
          course: freshUser.course || '',
          year: freshUser.year || '',
        });

      } catch (err) {
        console.error("Auto refresh error:", err);
      }
    };

    if (user?.id) {
      fetchLatestUser();
    }
  }, [user?.id, setUser]);

  if (!user) return <p>Loading...</p>;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ UPDATE + AUTO REFRESH
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      await api.put(`/profile/${user.id}`, formData);

      // 🔄 Immediately fetch fresh backend data
      const refresh = await api.get(`/profile/${user.id}`);
      const freshUser = refresh.data;

      setUser(freshUser);
      localStorage.setItem('user', JSON.stringify(freshUser));

      setMessage('Profile updated successfully!');
      setIsEditing(false);

    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>👤 My Profile</h1>
        <p style={styles.subtitle}>View and update your profile information</p>

        {/* Success/Error Messages */}
        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* ================= VIEW MODE ================= */}
        {!isEditing && (
          <>
            <div style={styles.info}>
              <Info label="Username" value={`${user.username} (Cannot edit)`} />
              <Info label="First Name" value={user.first_name} />
              <Info label="Last Name" value={user.last_name} />
              <Info label="Email" value={user.email} />
              <Info label="Roll Number" value={`${user.roll_number} (Cannot edit)`} />
              <Info label="Course" value={user.course} />
              <Info label="Year" value={user.year} />
              <Info label="Contact" value={user.contact || 'Not provided'} />
              <Info label="Address" value={user.address || 'Not provided'} />
              <Info label="Admin" value={`${user.is_admin ? 'Yes' : 'No'} (Cannot edit)`} />
            </div>

            <button style={styles.primaryBtn} onClick={() => setIsEditing(true)}>
              ✏️ Edit Profile
            </button>
          </>
        )}

        {/* ================= EDIT MODE ================= */}
        {isEditing && (
          <form onSubmit={handleSubmit}>
            <Input label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} />
            <Input label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} />
            <Input label="Email" type="email" name="email" value={formData.email} onChange={handleChange} />
            <Input label="Contact" name="contact" value={formData.contact} onChange={handleChange} />
            <TextArea label="Address" name="address" value={formData.address} onChange={handleChange} />
            <Input label="Course" name="course" value={formData.course} onChange={handleChange} />
            <Input label="Year" type="number" name="year" value={formData.year} onChange={handleChange} />

            <button type="submit" style={styles.saveBtn} disabled={loading}>
              {loading ? '💾 Saving...' : '💾 Save Changes'}
            </button>

            <button
              type="button"
              style={styles.cancelBtn}
              onClick={() => setIsEditing(false)}
            >
              ❌ Cancel
            </button>
          </form>
        )}

        <button style={styles.backBtn} onClick={() => window.history.back()}>
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
};

/* ---------- Reusable Components ---------- */
const Info = ({ label, value }) => (
  <p style={{ margin: '8px 0' }}><strong>{label}:</strong> {value}</p>
);

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: '12px' }}>
    <label style={styles.label}>{label}</label>
    <input {...props} style={styles.input} />
  </div>
);

const TextArea = ({ label, ...props }) => (
  <div style={{ marginBottom: '12px' }}>
    <label style={styles.label}>{label}</label>
    <textarea {...props} style={{ ...styles.input, height: '70px' }} />
  </div>
);

/* ---------- Styles ---------- */
const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
  },
  card: {
    background: '#fff',
    padding: '30px',
    width: '100%',
    maxWidth: '500px',
    borderRadius: '15px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  },
  title: { textAlign: 'center', margin: '0 0 10px 0', color: '#333' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '20px' },
  info: { lineHeight: '1.8', marginBottom: '20px' },
  label: { fontWeight: '600', display: 'block', marginBottom: '5px', color: '#444' },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
  },
  primaryBtn: {
    width: '100%',
    padding: '12px',
    background: '#4f46e5',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  saveBtn: {
    width: '100%',
    padding: '12px',
    background: '#22c55e',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    marginTop: '10px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  cancelBtn: {
    width: '100%',
    padding: '12px',
    marginTop: '8px',
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  backBtn: {
    width: '100%',
    marginTop: '15px',
    padding: '10px',
    background: '#f3f4f6',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  success: {
    padding: '10px',
    background: '#d1fae5',
    color: '#065f46',
    borderRadius: '6px',
    marginBottom: '15px',
    textAlign: 'center',
  },
  error: {
    padding: '10px',
    background: '#fee2e2',
    color: '#991b1b',
    borderRadius: '6px',
    marginBottom: '15px',
    textAlign: 'center',
  },
  message: { textAlign: 'center', marginTop: '10px' },
};

export default Profile;