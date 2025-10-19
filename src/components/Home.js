/* eslint-disable react-hooks/exhaustive-deps */

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const HISTORY_KEY = 'ip_search_history_v1';
const MAX_ITEMS = 20;

const styles = {
  rowGrid: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, marginTop: 12 },
  input: { padding: 10, fontSize: 14, borderRadius: 6, border: '1px solid #d0d7de', flex: '1 1 200px' },
  btn: { padding: '10px 12px', borderRadius: 6, border: 'none', background: '#0366d6', color: '#fff', cursor: 'pointer' },
  btnAlt: { padding: '10px 12px', borderRadius: 6, border: '1px solid #ddd', background: '#f7f7f7', cursor: 'pointer' },
  pre: { background: '#f3f4f6', padding: 12, borderRadius: 6, maxHeight: 360, overflow: 'auto' },
  error: { color: '#b00020', marginTop: 8 },
  small: { fontSize: 13, color: '#555' },
};

function isValidIP(value) {
  if (!value) return false;
  const v4 = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
  const v6 = /^([0-9a-fA-F]{1,4}:){1,7}[0-9a-fA-F]{1,4}$/;
  return v4.test(value.trim()) || v6.test(value.trim());
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/', { replace: true }); return; }
    fetchCurrent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (next) => {
    setHistory(next);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch {}
  };

  const addToHistory = (ip) => {
    if (!ip) return;
    const n = ip.trim();
    const next = [n, ...history.filter(h => h !== n)].slice(0, MAX_ITEMS);
    persist(next);
  };

  const fetchCurrent = async () => {
    setError(''); setLoading(true); setData(null);
    try {
      const res = await axios.get('https://ipinfo.io/geo', { headers: { Accept: 'application/json' } });
      if (res?.data?.error) { setError(res.data.error.message || 'No data'); }
      else setData(res.data);
    } catch {
      setError('Failed to fetch geolocation.');
    } finally { setLoading(false); }
  };

  const fetchIP = async (ip) => {
    if (!ip) return;
    if (!isValidIP(ip)) { setError('Invalid IP address'); return; }
    setError(''); setLoading(true); setData(null);
    try {
      const res = await axios.get(`https://ipinfo.io/${encodeURIComponent(ip)}/json`, { headers: { Accept: 'application/json' } });
      if (res?.data?.error) { setError(res.data.error.message || 'No data'); setData(null); }
      else { setData(res.data); addToHistory(ip); }
    } catch {
      setError('Failed to fetch IP information.');
    } finally { setLoading(false); }
  };

  const onSearch = (e) => { e?.preventDefault(); if (!query.trim()) return; fetchIP(query.trim()); setQuery(''); };
  const onClickHistory = (item) => { addToHistory(item); fetchIP(item); };
  const clearHistory = () => { persist([]); };
  const logout = () => { localStorage.removeItem('token'); navigate('/', { replace: true }); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: 0 }}>IP Geolocation</h3>
          <div style={styles.small}>Fetches your IP by default; search others like 8.8.8.8</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={styles.btnAlt} onClick={clearHistory}>Clear History</button>
          <button style={styles.btn} onClick={logout}>Logout</button>
        </div>
      </div>

      <form onSubmit={onSearch} style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search IP (e.g. 8.8.8.8)" style={styles.input} />
        <button type="submit" style={styles.btn}>Search</button>
        <button type="button" style={styles.btnAlt} onClick={() => { setQuery(''); fetchCurrent(); }}>My IP</button>
      </form>

      {loading && <div style={{ marginTop: 8 }} className="small">Loading...</div>}
      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.rowGrid}>
        <div>
          <h4>Result</h4>
          {data ? <pre style={styles.pre}>{JSON.stringify(data, null, 2)}</pre> : <div style={styles.small}>No data to display.</div>}
        </div>

        <div>
          <h4>Search History</h4>
          {history.length === 0 ? <div style={styles.small}>No history yet.</div> : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {history.map(h => (
                <li key={h} onClick={() => onClickHistory(h)} style={{ padding: 8, borderBottom: '1px solid #eee', cursor: 'pointer' }}>{h}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
