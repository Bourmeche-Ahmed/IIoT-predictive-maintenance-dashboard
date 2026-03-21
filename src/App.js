import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import axios from "axios";

const API = "http://localhost:5000";
const MAX_POINTS = 30;

function HealthGauge({ health }) {
  const color = health >= 75 ? "#639922" : health >= 40 ? "#EF9F27" : "#e24b4a";
  const label = health >= 75 ? "Healthy" : health >= 40 ? "Degraded" : "Critical";
  const circumference = 2 * Math.PI * 54;
  const offset = circumference * (1 - health / 100);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
      <svg width="140" height="140" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke="#e8e6e0" strokeWidth="10" />
        <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.5s ease" }}
        />
        <text x="60" y="55" textAnchor="middle" fontSize="22" fontWeight="500" fill={color}>{health}</text>
        <text x="60" y="72" textAnchor="middle" fontSize="11" fill="#888780">/ 100</text>
      </svg>
      <div style={{ fontSize: 13, fontWeight: 500, color, marginTop: 4 }}>{label}</div>
    </div>
  );
}

function SeverityBadge({ severity }) {
  const styles = {
    NORMAL:   { bg: "#eaf3de", color: "#3B6D11", border: "#97C459" },
    WARNING:  { bg: "#FAEEDA", color: "#854F0B", border: "#EF9F27" },
    CRITICAL: { bg: "#fcebeb", color: "#A32D2D", border: "#e24b4a" },
  };
  const s = styles[severity] || styles.NORMAL;
  return (
    <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 10, background: s.bg, color: s.color, border: `0.5px solid ${s.border}` }}>
      {severity}
    </span>
  );
}

function FaultTypeBadge({ faultType }) {
  if (!faultType) return null;
  const colors = {
    "Temperature spike": { bg: "#FAEEDA", color: "#854F0B", border: "#EF9F27" },
    "Vibration fault":   { bg: "#E6F1FB", color: "#185FA5", border: "#378ADD" },
    "Pressure drop":     { bg: "#E1F5EE", color: "#0F6E56", border: "#1D9E75" },
  };
  const s = colors[faultType] || { bg: "#f1efe8", color: "#5F5E5A", border: "#B4B2A9" };
  return (
    <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 10, background: s.bg, color: s.color, border: `0.5px solid ${s.border}`, marginLeft: 6 }}>
      {faultType}
    </span>
  );
}

export default function App() {
  const [history, setHistory] = useState([]);
  const [latest, setLatest] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [modelReady, setModelReady] = useState(false);
  const [totalAlerts, setTotalAlerts] = useState(0);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get(`${API}/status`);
        setModelReady(res.data.model_trained);
        setTotalAlerts(res.data.total_alerts);
      } catch (e) {}
    };
    fetchStatus();
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [dataRes, alertsRes, statusRes] = await Promise.all([
          axios.get(`${API}/data`),
          axios.get(`${API}/alerts`),
          axios.get(`${API}/status`)
        ]);
        const d = dataRes.data;
        setLatest(d);
        setAlerts(alertsRes.data.slice(-10).reverse());
        setTotalAlerts(statusRes.data.total_alerts);
        setModelReady(statusRes.data.model_trained);
        setHistory(prev => {
          const next = [...prev, {
            time:        d.timestamp?.slice(11, 19) || "",
            temperature: d.temperature,
            vibration:   parseFloat((d.vibration * 100).toFixed(2)),
            pressure:    d.pressure,
            score:       parseFloat((d.score * 100).toFixed(2)),
            health:      d.health
          }];
          return next.slice(-MAX_POINTS);
        });
      } catch (e) {}
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isAnomaly  = latest?.status === "ANOMALY";
  const isCritical = latest?.severity === "CRITICAL";
  const statusColor = !latest ? "#888" : isCritical ? "#e24b4a" : isAnomaly ? "#EF9F27" : "#639922";
  const statusBg    = !latest ? "#f1efe8" : isCritical ? "#fcebeb" : isAnomaly ? "#FAEEDA" : "#eaf3de";

  const card = { background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 12, padding: "16px 20px", marginBottom: 12 };

  const metricCard = (label, value, unit, color) => (
    <div style={{ ...card, marginBottom: 0, borderLeft: `3px solid ${color}` }}>
      <div style={{ fontSize: 11, color: "#888780", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, color: "#2c2c2a" }}>
        {value ?? "—"}<span style={{ fontSize: 13, marginLeft: 4, color: "#888780" }}>{unit}</span>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "24px 16px", fontFamily: "system-ui, sans-serif", background: "#f9f8f4", minHeight: "100vh" }}>

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, color: "#2c2c2a", margin: 0 }}>Predictive Maintenance Dashboard</h1>
        <p style={{ fontSize: 13, color: "#888780", margin: "4px 0 0" }}>IIoT Edge Analytics — real-time anomaly detection with fault classification</p>
      </div>

      <div style={{ ...card, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: statusColor, boxShadow: isAnomaly ? `0 0 0 3px ${statusBg}` : "none" }} />
          <span style={{ fontSize: 14, fontWeight: 500, color: "#2c2c2a" }}>
            Machine: <span style={{ color: statusColor }}>{latest ? latest.status : "Connecting..."}</span>
          </span>
          {latest?.severity && <SeverityBadge severity={latest.severity} />}
          {latest?.fault_type && <FaultTypeBadge faultType={latest.fault_type} />}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "#888780" }}>Total alerts: <strong style={{ color: "#2c2c2a" }}>{totalAlerts}</strong></span>
          <div style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: statusBg, color: statusColor, border: `0.5px solid ${statusColor}`, fontWeight: 500 }}>
            {modelReady ? "Model active" : "Training..."}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
        <div style={{ ...card, marginBottom: 0, gridColumn: "span 1" }}>
          <div style={{ fontSize: 11, color: "#888780", marginBottom: 4 }}>Machine health</div>
          <HealthGauge health={latest?.health ?? 100} />
        </div>
        {metricCard("Temperature", latest?.temperature, "°C", "#EF9F27")}
        {metricCard("Vibration", latest?.vibration, "mm/s", "#378ADD")}
        {metricCard("Pressure", latest?.pressure, "bar", "#1D9E75")}
        {metricCard("Anomaly score", latest?.score, "", statusColor)}
      </div>

      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 12 }}>Temperature (°C)</div>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8e6e0" />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#888780" }} interval="preserveStartEnd" />
            <YAxis domain={[60, 115]} tick={{ fontSize: 10, fill: "#888780" }} />
            <ReferenceLine y={95} stroke="#e24b4a" strokeDasharray="4 4" label={{ value: "critical", fontSize: 10, fill: "#e24b4a" }} />
            <ReferenceLine y={85} stroke="#EF9F27" strokeDasharray="4 4" label={{ value: "warning", fontSize: 10, fill: "#EF9F27" }} />
            <Tooltip contentStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="temperature" stroke="#EF9F27" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <div style={card}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 12 }}>Vibration × 100</div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e6e0" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#888780" }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: "#888780" }} />
              <ReferenceLine y={80} stroke="#EF9F27" strokeDasharray="4 4" />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="vibration" stroke="#378ADD" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 12 }}>Pressure (bar)</div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e6e0" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#888780" }} interval="preserveStartEnd" />
              <YAxis domain={[2, 7]} tick={{ fontSize: 10, fill: "#888780" }} />
              <ReferenceLine y={3} stroke="#e24b4a" strokeDasharray="4 4" />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="pressure" stroke="#1D9E75" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 12 }}>Machine health score (last 30s)</div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8e6e0" />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#888780" }} interval="preserveStartEnd" />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#888780" }} />
            <ReferenceLine y={75} stroke="#639922" strokeDasharray="4 4" label={{ value: "healthy", fontSize: 10, fill: "#639922" }} />
            <ReferenceLine y={40} stroke="#EF9F27" strokeDasharray="4 4" label={{ value: "degraded", fontSize: 10, fill: "#EF9F27" }} />
            <Tooltip contentStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="health" stroke="#534AB7" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 12 }}>
          Anomaly log
          {alerts.length > 0 && <span style={{ fontSize: 11, color: "#e24b4a", marginLeft: 8 }}>{alerts.length} recent events</span>}
        </div>
        {alerts.length === 0 ? (
          <div style={{ fontSize: 12, color: "#888780", padding: "12px 0" }}>No anomalies detected yet — machine operating normally.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: "0.5px solid #e8e6e0" }}>
                {["Timestamp", "Severity", "Fault type", "Temp", "Vibration", "Pressure", "Score"].map(h => (
                  <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: "#888780", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alerts.map((a, i) => (
                <tr key={i} style={{ borderBottom: "0.5px solid #f1efe8" }}>
                  <td style={{ padding: "8px 8px", color: "#888780" }}>{a.timestamp}</td>
                  <td style={{ padding: "8px 8px" }}><SeverityBadge severity={a.severity || "WARNING"} /></td>
                  <td style={{ padding: "8px 8px" }}><FaultTypeBadge faultType={a.fault_type} /></td>
                  <td style={{ padding: "8px 8px", color: "#2c2c2a" }}>{a.temperature}°C</td>
                  <td style={{ padding: "8px 8px", color: "#2c2c2a" }}>{a.vibration}</td>
                  <td style={{ padding: "8px 8px", color: "#2c2c2a" }}>{a.pressure}bar</td>
                  <td style={{ padding: "8px 8px", color: "#e24b4a", fontWeight: 500 }}>{a.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}