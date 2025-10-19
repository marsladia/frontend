import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('http://localhost:8000/api/login', { email, password }, { headers: { 'Content-Type': 'application/json' } });
      const token = res?.data?.token;
      if (token) {
        localStorage.setItem('token', token);
        navigate('/home');
      } else {
        setError('Invalid credentials');
      }
    } catch {
      setError('Invalid credentials');
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: 8 }}>IP Geolocation — Login</h2>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: 10, fontSize: 14, borderRadius: 6, border: '1px solid #d0d7de' }}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: 10, fontSize: 14, borderRadius: 6, border: '1px solid #d0d7de' }}
        />
        <button type="submit" style={{ padding: 10, borderRadius: 6, border: 'none', background: '#0366d6', color: '#fff', cursor: 'pointer' }}>
          Login
        </button>
        {error && <div style={{ color: '#b00020', fontWeight: 600 }}>{error}</div>}
        <div style={{ fontSize: 13, color: '#555' }}>Use credentials accepted by your backend.</div>
      </form>
    </div>
  );
}
