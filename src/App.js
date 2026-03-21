import { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, AreaChart, Area
} from "recharts";
import axios from "axios";

const API = "http://127.0.0.1:5000";
const MAX_POINTS = 40;

function SeverityBadge({ severity }) {
  const s = {
    NORMAL:   { bg: "#eaf3de", color: "#3B6D11", border: "#97C459" },
    WARNING:  { bg: "#FAEEDA", color: "#854F0B", border: "#EF9F27" },
    CRITICAL: { bg: "#fcebeb", color: "#A32D2D", border: "#e24b4a" },
    OFFLINE:  { bg: "#f1efe8", color: "#5F5E5A", border: "#B4B2A9" },
  }[severity] || { bg: "#f1efe8", color: "#5F5E5A", border: "#B4B2A9" };
  return <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 10, background: s.bg, color: s.color, border: `0.5px solid ${s.border}` }}>{severity}</span>;
}

function FaultBadge({ faultType }) {
  if (!faultType) return null;
  const s = {
    "Temperature spike": { bg: "#FAEEDA", color: "#854F0B", border: "#EF9F27" },
    "Vibration fault":   { bg: "#E6F1FB", color: "#185FA5", border: "#378ADD" },
    "Pressure drop":     { bg: "#E1F5EE", color: "#0F6E56", border: "#1D9E75" },
  }[faultType] || { bg: "#f1efe8", color: "#5F5E5A", border: "#B4B2A9" };
  return <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 10, background: s.bg, color: s.color, border: `0.5px solid ${s.border}`, marginLeft: 4 }}>{faultType}</span>;
}

function HealthGauge({ health, size = 100 }) {
  const color = health >= 75 ? "#639922" : health >= 40 ? "#EF9F27" : "#e24b4a";
  const label = health >= 75 ? "Healthy" : health >= 40 ? "Degraded" : "Critical";
  const r = size * 0.4;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - health / 100);
  const cx = size / 2, cy = size / 2;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e8e6e0" strokeWidth={size * 0.09} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={size * 0.09}
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.5s" }} />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={size * 0.2} fontWeight="500" fill={color}>{health}</text>
        <text x={cx} y={cy + size * 0.14} textAnchor="middle" fontSize={size * 0.1} fill="#888780">/ 100</text>
      </svg>
      <div style={{ fontSize: size * 0.12, fontWeight: 500, color, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function OnboardingScreen({ onDone }) {
  const [factoryName, setFactoryName] = useState("");
  const [machines, setMachines] = useState([
    { id: "m1", name: "Motor A",      type: "Motor",      temp: 75, vib: 0.35, pres: 5.0 },
    { id: "m2", name: "Pump B",       type: "Pump",       temp: 65, vib: 0.28, pres: 6.0 },
    { id: "m3", name: "Compressor C", type: "Compressor", temp: 85, vib: 0.45, pres: 8.0 },
  ]);
  const [loading, setLoading] = useState(false);

  const addMachine = () => setMachines(p => [...p, { id: `m${Date.now()}`, name: "", type: "Motor", temp: 75, vib: 0.35, pres: 5.0 }]);
  const removeMachine = id => setMachines(p => p.filter(m => m.id !== id));
  const updateMachine = (id, f, v) => setMachines(p => p.map(m => m.id === id ? { ...m, [f]: v } : m));

  const deploy = async () => {
    if (!factoryName.trim() || machines.length === 0) return;
    setLoading(true);
    await axios.post(`${API}/config`, { factory_name: factoryName, machines });
    onDone();
  };

  const inp = { fontSize: 13, padding: "7px 10px", border: "0.5px solid #d3d1c7", borderRadius: 8, outline: "none", background: "#fff", color: "#2c2c2a", width: "100%", boxSizing: "border-box" };

  return (
    <div style={{ maxWidth: 700, margin: "60px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 16, padding: "32px 36px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 40, background: "#2c2c2a", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 500, color: "#2c2c2a", margin: 0 }}>IIoT Maintenance Platform</h1>
            <p style={{ fontSize: 12, color: "#888780", margin: 0 }}>Configure your factory to begin monitoring</p>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, color: "#888780", display: "block", marginBottom: 5 }}>Factory name</label>
          <input style={inp} placeholder="e.g. STEG Tunis Plant 1" value={factoryName} onChange={e => setFactoryName(e.target.value)} />
        </div>

        <div style={{ fontSize: 12, color: "#888780", marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
          <span>Machines ({machines.length})</span>
        </div>

        {machines.map((m) => (
          <div key={m.id} style={{ background: "#f9f8f4", border: "0.5px solid #d3d1c7", borderRadius: 10, padding: "12px 14px", marginBottom: 10 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
              <input style={{ ...inp, flex: 2 }} placeholder="Machine name" value={m.name} onChange={e => updateMachine(m.id, "name", e.target.value)} />
              <select style={{ ...inp, flex: 1 }} value={m.type} onChange={e => updateMachine(m.id, "type", e.target.value)}>
                {["Motor", "Pump", "Compressor", "Turbine", "Conveyor", "Robot"].map(t => <option key={t}>{t}</option>)}
              </select>
              {machines.length > 1 && (
                <button onClick={() => removeMachine(m.id)} style={{ fontSize: 12, padding: "6px 10px", border: "0.5px solid #f09595", borderRadius: 8, background: "#fcebeb", color: "#A32D2D", cursor: "pointer", whiteSpace: "nowrap" }}>Remove</button>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { label: "Normal temp (°C)", field: "temp", step: 1 },
                { label: "Normal vibration (mm/s)", field: "vib", step: 0.01 },
                { label: "Normal pressure (bar)", field: "pres", step: 0.1 },
              ].map(f => (
                <div key={f.field}>
                  <label style={{ fontSize: 10, color: "#888780", display: "block", marginBottom: 3 }}>{f.label}</label>
                  <input type="number" step={f.step} style={inp} value={m[f.field]} onChange={e => updateMachine(m.id, f.field, parseFloat(e.target.value))} />
                </div>
              ))}
            </div>
          </div>
        ))}

        <button onClick={addMachine} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #d3d1c7", borderRadius: 8, background: "#fff", color: "#2c2c2a", cursor: "pointer", marginBottom: 20, width: "100%" }}>
          + Add machine
        </button>

        <button onClick={deploy} disabled={loading || !factoryName.trim()}
          style={{ fontSize: 14, fontWeight: 500, padding: "11px 0", border: "none", borderRadius: 10, background: factoryName.trim() ? "#2c2c2a" : "#d3d1c7", color: "#fff", cursor: factoryName.trim() ? "pointer" : "default", width: "100%" }}>
          {loading ? "Deploying AI models..." : "Deploy monitoring system"}
        </button>
      </div>
    </div>
  );
}

function MachineDetailView({ machineKey, data, history, alerts }) {
  const isOffline  = data?.offline;
  const isAnomaly  = data?.status === "ANOMALY";
  const isCritical = data?.severity === "CRITICAL";
  const accentColor = isOffline ? "#B4B2A9" : isCritical ? "#e24b4a" : isAnomaly ? "#EF9F27" : "#639922";

  const charts = [
    { key: "temperature", label: "Temperature", unit: "°C",   color: "#EF9F27", domain: [40, 120], refs: [{ y: 95, color: "#e24b4a", label: "critical" }, { y: 85, color: "#EF9F27", label: "warning" }] },
    { key: "vibration",   label: "Vibration",   unit: "mm/s", color: "#378ADD", domain: [0, 2.5],  refs: [{ y: 1.5, color: "#e24b4a", label: "critical" }, { y: 0.8, color: "#EF9F27", label: "warning" }] },
    { key: "pressure",    label: "Pressure",    unit: "bar",  color: "#1D9E75", domain: [0, 12],   refs: [{ y: 2.5, color: "#e24b4a", label: "low crit" }] },
    { key: "score",       label: "Anomaly score", unit: "",   color: "#534AB7", domain: [-1, 0.2], refs: [{ y: -0.1, color: "#EF9F27", label: "warning" }, { y: -0.4, color: "#e24b4a", label: "critical" }] },
  ];

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ background: "#fff", border: `0.5px solid ${accentColor}`, borderRadius: 12, padding: "16px 20px", flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 16, fontWeight: 500, color: "#2c2c2a", marginBottom: 6 }}>{data?.machine_id}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {isOffline ? <SeverityBadge severity="OFFLINE" /> : <SeverityBadge severity={data?.severity || "NORMAL"} />}
            <FaultBadge faultType={data?.fault_type} />
            {data?.countdown !== null && data?.countdown !== undefined && (
              <span style={{ fontSize: 10, color: data.countdown < 15 ? "#e24b4a" : "#EF9F27", fontWeight: 500 }}>
                {data.countdown === 0 ? "Fault imminent" : `~${data.countdown}s to fault`}
              </span>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              { label: "Temperature", value: data?.temperature, unit: "°C",   color: "#EF9F27" },
              { label: "Vibration",   value: data?.vibration,   unit: "mm/s", color: "#378ADD" },
              { label: "Pressure",    value: data?.pressure,    unit: "bar",  color: "#1D9E75" },
              { label: "Score",       value: data?.score,       unit: "",     color: "#534AB7" },
            ].map(m => (
              <div key={m.label} style={{ background: "#f9f8f4", borderRadius: 8, padding: "8px 10px", borderLeft: `3px solid ${m.color}` }}>
                <div style={{ fontSize: 10, color: "#888780" }}>{m.label}</div>
                <div style={{ fontSize: 18, fontWeight: 500, color: "#2c2c2a" }}>
                  {m.value ?? "—"}<span style={{ fontSize: 10, color: "#888780", marginLeft: 2 }}>{m.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 12, padding: "16px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <HealthGauge health={isOffline ? 0 : (data?.health ?? 100)} size={130} />
        </div>

        {data?.recommendation && (
          <div style={{ background: isCritical ? "#fcebeb" : "#FAEEDA", border: `0.5px solid ${accentColor}`, borderRadius: 12, padding: "14px 16px", flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: isCritical ? "#A32D2D" : "#854F0B", marginBottom: 6 }}>Maintenance recommendation</div>
            <div style={{ fontSize: 12, color: isCritical ? "#A32D2D" : "#854F0B", lineHeight: 1.7 }}>{data.recommendation}</div>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        {charts.map(chart => (
          <div key={chart.key} style={{ background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: "#2c2c2a", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: chart.color }} />
              {chart.label} {chart.unit && <span style={{ fontSize: 10, color: "#888780" }}>({chart.unit})</span>}
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={history}>
                <defs>
                  <linearGradient id={`grad-${chart.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chart.color} stopOpacity={0.15} />
                    <stop offset="95%" stopColor={chart.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1efe8" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: "#888780" }} interval="preserveStartEnd" />
                <YAxis domain={chart.domain} tick={{ fontSize: 9, fill: "#888780" }} />
                {chart.refs.map(ref => (
                  <ReferenceLine key={ref.y} y={ref.y} stroke={ref.color} strokeDasharray="4 4" strokeWidth={0.8}
                    label={{ value: ref.label, fontSize: 9, fill: ref.color, position: "insideTopRight" }} />
                ))}
                <Tooltip contentStyle={{ fontSize: 11 }} formatter={v => [`${v}${chart.unit}`, chart.label]} />
                <Area type="monotone" dataKey={chart.key} stroke={chart.color} strokeWidth={2}
                  fill={`url(#grad-${chart.key})`} dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>

      <div style={{ background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 12, padding: "14px 18px" }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 10 }}>
          Anomaly history — {data?.machine_id}
          {alerts.length > 0 && <span style={{ fontSize: 11, color: "#e24b4a", marginLeft: 8 }}>{alerts.length} events</span>}
        </div>
        {alerts.length === 0 ? (
          <div style={{ fontSize: 12, color: "#888780", padding: "8px 0" }}>No anomalies recorded for this machine.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: "0.5px solid #e8e6e0" }}>
                {["Time", "Severity", "Fault type", "Temp", "Vibration", "Pressure", "Score", "Recommendation"].map(h => (
                  <th key={h} style={{ padding: "5px 8px", textAlign: "left", color: "#888780", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alerts.map((a, i) => (
                <tr key={i} style={{ borderBottom: "0.5px solid #f1efe8" }}>
                  <td style={{ padding: "7px 8px", color: "#888780", whiteSpace: "nowrap" }}>{a.timestamp?.slice(11)}</td>
                  <td style={{ padding: "7px 8px" }}><SeverityBadge severity={a.severity || "WARNING"} /></td>
                  <td style={{ padding: "7px 8px" }}><FaultBadge faultType={a.fault_type} /></td>
                  <td style={{ padding: "7px 8px", color: "#2c2c2a" }}>{a.temperature}°C</td>
                  <td style={{ padding: "7px 8px", color: "#2c2c2a" }}>{a.vibration}</td>
                  <td style={{ padding: "7px 8px", color: "#2c2c2a" }}>{a.pressure}bar</td>
                  <td style={{ padding: "7px 8px", color: "#e24b4a", fontWeight: 500 }}>{a.score}</td>
                  <td style={{ padding: "7px 8px", color: "#888780", fontSize: 10, maxWidth: 180 }}>{a.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function OverviewTab({ machineKeys, latest, history, allAlerts, onSelectMachine }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(machineKeys.length, 3)}, 1fr)`, gap: 12, marginBottom: 16 }}>
        {machineKeys.map(key => {
          const data = latest[key];
          const isOffline  = data?.offline;
          const isAnomaly  = data?.status === "ANOMALY";
          const isCritical = data?.severity === "CRITICAL";
          const borderColor = isOffline ? "#B4B2A9" : isCritical ? "#e24b4a" : isAnomaly ? "#EF9F27" : "#639922";

          return (
            <div key={key} onClick={() => onSelectMachine(key)}
              style={{ background: "#fff", border: `0.5px solid ${borderColor}`, borderRadius: 12, padding: "14px 16px", cursor: "pointer", transition: "all 0.2s", opacity: isOffline ? 0.6 : 1 }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "#2c2c2a", marginBottom: 4 }}>{data?.machine_id || key}</div>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {isOffline ? <SeverityBadge severity="OFFLINE" /> : <SeverityBadge severity={data?.severity || "NORMAL"} />}
                    <FaultBadge faultType={data?.fault_type} />
                  </div>
                </div>
                <HealthGauge health={isOffline ? 0 : (data?.health ?? 100)} size={80} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 10 }}>
                {[
                  { label: "Temp", value: data?.temperature, unit: "°C",   color: "#EF9F27" },
                  { label: "Vib",  value: data?.vibration,   unit: "mm/s", color: "#378ADD" },
                  { label: "Pres", value: data?.pressure,    unit: "bar",  color: "#1D9E75" },
                ].map(m => (
                  <div key={m.label} style={{ background: "#f9f8f4", borderRadius: 8, padding: "6px 8px", borderLeft: `2px solid ${m.color}` }}>
                    <div style={{ fontSize: 9, color: "#888780" }}>{m.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a" }}>
                      {m.value ?? "—"}<span style={{ fontSize: 9, color: "#888780", marginLeft: 1 }}>{m.unit}</span>
                    </div>
                  </div>
                ))}
              </div>

              <ResponsiveContainer width="100%" height={60}>
                <AreaChart data={history[key] || []}>
                  <defs>
                    <linearGradient id={`og-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={borderColor} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={borderColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Area type="monotone" dataKey="health" stroke={borderColor} strokeWidth={2} fill={`url(#og-${key})`} dot={false} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>

              <div style={{ fontSize: 11, color: "#888780", textAlign: "center", marginTop: 6 }}>Click to view full details →</div>
            </div>
          );
        })}
      </div>

      <div style={{ background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 12, padding: "14px 18px" }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Last 15 system alerts</span>
          {allAlerts.length > 0 && (
            <span style={{ fontSize: 11, color: "#e24b4a" }}>
              {allAlerts.filter(a => a.severity === "CRITICAL").length} critical
            </span>
          )}
        </div>
        {allAlerts.length === 0 ? (
          <div style={{ fontSize: 12, color: "#888780", padding: "10px 0" }}>No anomalies detected — all machines operating normally.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: "0.5px solid #e8e6e0" }}>
                {["Machine", "Time", "Severity", "Fault type", "Temp", "Vib", "Pres", "Score"].map(h => (
                  <th key={h} style={{ padding: "5px 8px", textAlign: "left", color: "#888780", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allAlerts.slice(0, 15).map((a, i) => (
                <tr key={i}
                  style={{ borderBottom: "0.5px solid #f1efe8", cursor: "pointer" }}
                  onClick={() => {
                    const key = Object.keys(latest).find(k => latest[k]?.machine_id === a.machine_id);
                    if (key) onSelectMachine(key);
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f9f8f4"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "7px 8px", fontWeight: 500, color: "#2c2c2a" }}>{a.machine_id}</td>
                  <td style={{ padding: "7px 8px", color: "#888780", whiteSpace: "nowrap" }}>{a.timestamp?.slice(11)}</td>
                  <td style={{ padding: "7px 8px" }}><SeverityBadge severity={a.severity || "WARNING"} /></td>
                  <td style={{ padding: "7px 8px" }}><FaultBadge faultType={a.fault_type} /></td>
                  <td style={{ padding: "7px 8px", color: "#2c2c2a" }}>{a.temperature}°C</td>
                  <td style={{ padding: "7px 8px", color: "#2c2c2a" }}>{a.vibration}</td>
                  <td style={{ padding: "7px 8px", color: "#2c2c2a" }}>{a.pressure}bar</td>
                  <td style={{ padding: "7px 8px", color: "#e24b4a", fontWeight: 500 }}>{a.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [config, setConfig]         = useState(null);
  const [checking, setChecking]     = useState(true);
  const [latest, setLatest]         = useState({});
  const [alerts, setAlerts]         = useState({});
  const [allAlerts, setAllAlerts]   = useState([]);
  const [notifs, setNotifs]         = useState([]);
  const [history, setHistory]       = useState({});
  const [activeTab, setActiveTab]   = useState("overview");

  const checkConfig = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/config`);
      setConfig(res.data);
    } catch (e) { setConfig(null); }
    setChecking(false);
  }, []);

  useEffect(() => { checkConfig(); }, [checkConfig]);

  useEffect(() => {
    if (!config) return;
    const interval = setInterval(async () => {
      try {
        const [dataRes, alertsRes, notifRes] = await Promise.all([
          axios.get(`${API}/data`),
          axios.get(`${API}/alerts`),
          axios.get(`${API}/notifications`),
        ]);
        const d = dataRes.data;
        setLatest(d);
        setAllAlerts(alertsRes.data.slice(0, 50));
        setNotifs(notifRes.data.slice(0, 5));

        const byMachine = {};
        for (const a of alertsRes.data) {
          const key = Object.keys(d).find(k => d[k]?.machine_id === a.machine_id);
          if (key) {
            if (!byMachine[key]) byMachine[key] = [];
            byMachine[key].push(a);
          }
        }
        setAlerts(byMachine);

        setHistory(prev => {
          const next = { ...prev };
          for (const key of Object.keys(d)) {
            const m = d[key];
            if (!m.timestamp) continue;
            next[key] = [...(prev[key] || []), {
              time:        m.timestamp?.slice(11, 19),
              health:      m.health,
              temperature: m.temperature,
              vibration:   m.vibration,
              pressure:    m.pressure,
              score:       m.score,
            }].slice(-MAX_POINTS);
          }
          return next;
        });
      } catch (e) {}
    }, 1000);
    return () => clearInterval(interval);
  }, [config]);

  const resetFactory = async () => {
    await axios.delete(`${API}/config`);
    setConfig(null); setLatest({}); setAlerts({}); setHistory({}); setActiveTab("overview");
  };

  const downloadReport = () => window.open(`${API}/report`, "_blank");

  if (checking) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "system-ui", color: "#888780", fontSize: 14 }}>
      Connecting to platform...
    </div>
  );

  if (!config) return <OnboardingScreen onDone={checkConfig} />;

  const machineKeys   = config.machines.map(m => m.id);
  const totalAlerts   = allAlerts.length;
  const criticalCount = allAlerts.filter(a => a.severity === "CRITICAL").length;
  const allHealthy    = machineKeys.every(k => !latest[k]?.offline && latest[k]?.status === "NORMAL");

  const tabs = [
    { key: "overview", label: "Overview" },
    ...machineKeys.map(k => ({ key: k, label: latest[k]?.machine_id || k }))
  ];

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px", fontFamily: "system-ui, sans-serif", background: "#f9f8f4", minHeight: "100vh" }}>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 500, color: "#2c2c2a", margin: 0 }}>{config.factory_name}</h1>
          <p style={{ fontSize: 12, color: "#888780", margin: "2px 0 0" }}>IIoT Predictive Maintenance — {machineKeys.length} machines</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ background: "#fff", border: "0.5px solid #d3d1c7", borderRadius: 8, padding: "5px 12px", fontSize: 12 }}>
            <span style={{ color: "#888780" }}>Alerts </span>
            <strong style={{ color: totalAlerts > 0 ? "#e24b4a" : "#2c2c2a" }}>{totalAlerts}</strong>
            {criticalCount > 0 && <span style={{ color: "#e24b4a", marginLeft: 6 }}>({criticalCount} critical)</span>}
          </div>
          <div style={{ background: allHealthy ? "#eaf3de" : "#fcebeb", border: `0.5px solid ${allHealthy ? "#97C459" : "#e24b4a"}`, borderRadius: 8, padding: "5px 12px", fontSize: 12, fontWeight: 500, color: allHealthy ? "#3B6D11" : "#A32D2D" }}>
            {allHealthy ? "All clear" : "Fault active"}
          </div>
          <button onClick={downloadReport} style={{ fontSize: 12, padding: "6px 14px", border: "0.5px solid #534AB7", borderRadius: 8, background: "#EEEDFE", color: "#3C3489", cursor: "pointer", fontWeight: 500 }}>
            Export PDF
          </button>
          <button onClick={resetFactory} style={{ fontSize: 12, padding: "6px 14px", border: "0.5px solid #d3d1c7", borderRadius: 8, background: "#fff", color: "#888780", cursor: "pointer" }}>
            Reset
          </button>
        </div>
      </div>

      {notifs.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          {notifs.map((n, i) => (
            <div key={i} style={{ background: "#fcebeb", border: "0.5px solid #e24b4a", borderRadius: 8, padding: "8px 14px", marginBottom: 6, fontSize: 12, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <span style={{ color: "#A32D2D", fontWeight: 500 }}>{n.message}</span>
              <span style={{ color: "#888780", fontSize: 11 }}>Sent to: {n.sent_to?.join(" | ")} — {n.timestamp?.slice(11)}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 4, marginBottom: 16, borderBottom: "0.5px solid #d3d1c7", paddingBottom: 0 }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.key;
          const data = tab.key !== "overview" ? latest[tab.key] : null;
          const hasAlert = data?.status === "ANOMALY";
          const isCrit   = data?.severity === "CRITICAL";
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              style={{
                fontSize: 13, padding: "8px 16px", border: "none", borderBottom: isActive ? "2px solid #2c2c2a" : "2px solid transparent",
                background: "transparent", color: isActive ? "#2c2c2a" : "#888780", cursor: "pointer", fontWeight: isActive ? 500 : 400,
                transition: "all 0.15s", display: "flex", alignItems: "center", gap: 6
              }}>
              {tab.label}
              {hasAlert && <span style={{ width: 6, height: 6, borderRadius: "50%", background: isCrit ? "#e24b4a" : "#EF9F27", display: "inline-block" }} />}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" ? (
        <OverviewTab
          machineKeys={machineKeys}
          latest={latest}
          history={history}
          allAlerts={allAlerts}
          onSelectMachine={key => setActiveTab(key)}
        />
      ) : (
        <MachineDetailView
          machineKey={activeTab}
          data={latest[activeTab]}
          history={history[activeTab] || []}
          alerts={alerts[activeTab] || []}
        />
      )}

    </div>
  );
}