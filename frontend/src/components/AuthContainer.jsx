import React, { useState } from 'react';
import axios from 'axios';
import { LogIn, UserPlus } from 'lucide-react';

const AuthContainer = ({ onLoginSuccess }) => {
  const [tab, setTab] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ msg: '', type: '' });

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://localhost:8080/auth/login', { username, password });
      if (res.data === 'Login success') {
        setStatus({ msg: 'Verification successful! Redirecting...', type: 'success' });
        setTimeout(() => onLoginSuccess(), 800);
      } else {
        setStatus({ msg: res.data || 'Invalid credentials', type: 'error' });
      }
    } catch (e) {
      setStatus({ msg: 'Connection failed. Server running?', type: 'error' });
    }
  };

  const handleSignup = async () => {
    try {
      const res = await axios.post('http://localhost:8080/auth/signup', { username, password });
      setStatus({ msg: res.data, type: res.data.toLowerCase().includes('success') ? 'success' : 'error' });
    } catch (e) {
      setStatus({ msg: 'Connection failed. Server running?', type: 'error' });
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="bg-mesh"></div>
      
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'Outfit', fontSize: '36px', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg, #00f2fe, #4facfe)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', boxShadow: '0 0 20px rgba(0, 242, 254, 0.4)' }}>🅿️</div>
          ParkOS
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '32px' }}>Next-gen smart parking management.</p>

        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '4px', marginBottom: '24px' }}>
          <button 
            style={{ flex: 1, padding: '10px', background: tab === 'login' ? 'rgba(255,255,255,0.1)' : 'transparent', border: 'none', color: tab === 'login' ? '#fff' : 'var(--text-muted)', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 600 }}
            onClick={() => { setTab('login'); setStatus({msg: '', type: ''}); }}
          >
            Login
          </button>
          <button 
            style={{ flex: 1, padding: '10px', background: tab === 'signup' ? 'rgba(255,255,255,0.1)' : 'transparent', border: 'none', color: tab === 'signup' ? '#fff' : 'var(--text-muted)', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 600 }}
            onClick={() => { setTab('signup'); setStatus({msg: '', type: ''}); }}
          >
            Sign Up
          </button>
        </div>

        <div style={{ textAlign: 'left', marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 500 }}>Username</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', opacity: 0.6 }}>👤</span>
            <input type="text" placeholder="Enter username" style={{ paddingLeft: '42px' }} value={username} onChange={e => setUsername(e.target.value)} />
          </div>
        </div>

        <div style={{ textAlign: 'left', marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 500 }}>Password</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', opacity: 0.6 }}>🔒</span>
            <input type="password" placeholder="Enter password" style={{ paddingLeft: '42px' }} value={password} onChange={e => setPassword(e.target.value)} />
          </div>
        </div>

        <button className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} onClick={tab === 'login' ? handleLogin : handleSignup}>
          {tab === 'login' ? 'Access Dashboard →' : 'Create Account →'}
        </button>

        {status.msg && (
          <div style={{ marginTop: '16px', padding: '10px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, backgroundColor: status.type === 'success' ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 77, 77, 0.1)', color: status.type === 'success' ? '#00ff88' : '#ff4d4d', border: `1px solid ${status.type === 'success' ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 77, 77, 0.2)'}` }}>
            {status.msg}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthContainer;
