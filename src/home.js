// src/components/Home.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const HISTORY_KEY = "ip_geo_history_v1";
const MAX_HISTORY = 20;

const styles = {
  container: { padding: "1.5rem", maxWidth: 900, margin: "0 auto", fontFamily: "Arial, sans-serif" },
  top: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 },
  controls: { marginTop: "1rem", display: "flex", gap: 8, flexWrap: "wrap" },
  input: { padding: "8px", fontSize: 14, flex: "1 1 240px", minWidth: 160 },
  btn: { padding: "8px 12px", cursor: "pointer", border: "none", borderRadius: 6, background: "#0366d6", color: "#fff" },
  btnAlt: { padding: "8px 12px", cursor: "pointer", border: "1px solid #ddd", borderRadius: 6, background: "#f7f7f7" },
  pre: { background: "#f3f4f6", padding: 12, borderRadius: 6, overflow: "auto", maxHeight: 360 },
  error: { color: "#b00020", marginTop: 8 },
  historyList: { listStyle: "none", padding: 0, margin: 0 },
  historyItem: { padding: 8, borderBottom: "1px solid #eee", cursor: "pointer" },
  rowGrid: { display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, marginTop: 12 },
  small: { fontSize: 13, color: "#555" },
};

function isValidIP(value) {
  if (!value) return false;
  const v4 = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
  const v6 = /^([0-9a-fA-F]{1,4}:){1,7}[0-9a-fA-F]{1,4}$/;
  return v4.test(value.trim()) || v6.test(value.trim());
}

const Home = () => {
  const [geoData, setGeoData] = useState(null);
  const [ip, setIp] = useState("");
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/", { replace: true });
      return;
    }
    fetchGeo(); // fetch caller IP info on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistHistory = (next) => {
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore localStorage errors
    }
  };

  const addToHistory = (ipAddress) => {
    if (!ipAddress) return;
    const normalized = ipAddress.trim();
    const next = [normalized, ...history.filter((h) => h !== normalized)].slice(0, MAX_HISTORY);
    persistHistory(next);
  };

  const fetchGeo = async (ipAddress = "") => {
    setError("");
    setLoading(true);
    setGeoData(null);
    try {
      if (ipAddress && !isValidIP(ipAddress)) {
        setError("Invalid IP address");
        return;
      }
      const url = ipAddress ? `https://ipinfo.io/${encodeURIComponent(ipAddress)}/json` : `https://ipinfo.io/geo`;
      const res = await axios.get(url, { headers: { Accept: "application/json" } });
      // handle ipinfo error payload
      if (res?.data?.error) {
        setError(res.data.error.message || "No data available for this IP");
        return;
      }
      setGeoData(res?.data ?? null);
      if (ipAddress) addToHistory(ipAddress);
    } catch (e) {
      setError("Failed to fetch geolocation. Please check the IP or your network.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    const term = ip.trim();
    if (!term) return;
    fetchGeo(term);
    setIp("");
  };

  const handleClickHistory = (item) => {
    // promote clicked item to top and re-fetch
    addToHistory(item);
    fetchGeo(item);
  };

  const clearHistory = () => {
    persistHistory([]);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/", { replace: true });
  };

  return (
    <div style={styles.container}>
      <div style={styles.top}>
        <div>
          <h2 style={{ margin: 0 }}>IP Geolocation</h2>
          <div style={styles.small}>Fetch your IP info or search any IP (e.g. 8.8.8.8)</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={styles.btnAlt} onClick={clearHistory}>Clear History</button>
          <button style={styles.btn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <form onSubmit={handleSearch} style={styles.controls}>
        <input
          style={styles.input}
          placeholder="Enter IP address (e.g. 8.8.8.8)"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={styles.btn}>Search</button>
          <button type="button" style={styles.btnAlt} onClick={() => { setIp(""); setError(""); fetchGeo(); }}>
            My IP
          </button>
        </div>
      </form>

      {loading && <div style={{ marginTop: 8 }} className="small">Loading...</div>}
      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.rowGrid}>
        <div>
          <h4>Result</h4>
          {geoData ? (
            <pre style={styles.pre}>{JSON.stringify(geoData, null, 2)}</pre>
          ) : (
            <div style={styles.small}>No data to display.</div>
          )}
        </div>

        <div>
          <h4>Search History</h4>
          {history.length === 0 ? (
            <div style={styles.small}>No history yet.</div>
          ) : (
            <ul style={styles.historyList}>
              {history.map((h) => (
                <li
                  key={h}
                  style={styles.historyItem}
                  onClick={() => handleClickHistory(h)}
                  title="Click to re-fetch"
                >
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
