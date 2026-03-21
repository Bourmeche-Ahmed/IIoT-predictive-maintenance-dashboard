# IIoT Predictive Maintenance Platform

> Real-time industrial machine health monitoring with AI-powered anomaly detection, fault classification, and automated maintenance recommendations.

![Python](https://img.shields.io/badge/Python-3.12-blue?style=flat-square&logo=python)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![scikit-learn](https://img.shields.io/badge/scikit--learn-Isolation%20Forest-F7931E?style=flat-square&logo=scikit-learn)
![Flask](https://img.shields.io/badge/Flask-REST%20API-000000?style=flat-square&logo=flask)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Overview

This platform simulates a complete **Industry 4.0 edge analytics system** — the kind deployed by companies like Siemens, Rockwell Automation, and Bosch for predictive maintenance in industrial environments.

An engineer configures their factory (machine names, types, and sensor baselines) through an onboarding interface. The system then spins up a dedicated **Isolation Forest ML model** for each machine, learns normal operating behavior, and detects anomalies in real time — classifying fault types, estimating time to failure, and generating actionable maintenance recommendations.

Everything runs locally on a single PC. No cloud, no hardware required.

---

## Features

### Factory Onboarding
- Configure factory name, machine names, types (Motor, Pump, Compressor, Turbine, Conveyor, Robot)
- Set custom sensor baselines per machine (normal temperature, vibration, pressure)
- Deploy dedicated AI models per machine with one click

### Real-Time Anomaly Detection
- **Isolation Forest** unsupervised ML — no labeled fault data required
- Trains on 300 samples of normal operation at startup
- Scores every reading every second with an anomaly confidence score
- Detects faults across 3 sensors simultaneously (multivariate detection)

### Fault Classification
- Identifies which sensor caused the anomaly using normalized deviation analysis
- Classifies fault types: Temperature spike, Vibration fault, Pressure drop
- Two severity levels: WARNING and CRITICAL

### Machine Health Score
- Translates raw ML score into a 0–100 health index
- Health gauge per machine with color zones (Healthy / Degraded / Critical)

### Fault Prediction Countdown
- Tracks health score trend over the last 30 seconds
- Extrapolates forward to estimate time to next fault
- Displays live countdown on the dashboard

### Maintenance Recommendation Engine
- Generates specific, actionable recommendations per fault type and severity
- Example: *"STOP MACHINE. Critical thermal overload detected. Inspect motor windings and cooling system immediately."*

### Machine Offline Detection
- Watchdog thread monitors last timestamp per machine
- Marks machine as OFFLINE if no data received for 5+ seconds

### Critical Alert Notifications
- Simulates sending email and SMS alerts when CRITICAL faults are detected
- Notification banner appears on dashboard with recipient details and timestamp

### PDF Maintenance Report
- One-click export of a professional A4 landscape report
- Includes machine health summary table and full anomaly log with recommendations
- Ready to submit as an end-of-shift maintenance report

### Multi-Machine Dashboard
- Overview tab: all machines in cards with live health sparklines
- Per-machine tab: 4 full charts (temperature, vibration, pressure, anomaly score)
- Area charts with reference lines for warning and critical thresholds
- Last 15 system alerts table with click-to-navigate rows
- Tab bar with live fault indicator dots

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Dashboard (port 3000)               │
│          Overview │ Motor A │ Pump B │ Compressor C          │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTP polling (1s)
┌───────────────────────────▼─────────────────────────────────┐
│                   Flask REST API (port 5000)                  │
│         /data  /alerts  /notifications  /status  /report     │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│              Anomaly Detection Engine (Python threads)        │
│                                                               │
│   Machine A thread    Machine B thread    Machine C thread    │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│   │ Simulator   │    │ Simulator   │    │ Simulator   │     │
│   │ ↓           │    │ ↓           │    │ ↓           │     │
│   │ Isolation   │    │ Isolation   │    │ Isolation   │     │
│   │ Forest      │    │ Forest      │    │ Forest      │     │
│   │ ↓           │    │ ↓           │    │ ↓           │     │
│   │ Health      │    │ Health      │    │ Health      │     │
│   │ Severity    │    │ Severity    │    │ Severity    │     │
│   │ Fault type  │    │ Fault type  │    │ Fault type  │     │
│   │ Countdown   │    │ Countdown   │    │ Countdown   │     │
│   └─────────────┘    └─────────────┘    └─────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| ML Engine | scikit-learn — Isolation Forest | Unsupervised anomaly detection |
| Backend | Python 3.12 + Flask | REST API server |
| Concurrency | Python threading | Parallel machine monitoring |
| Frontend | React 18 + Recharts | Live dashboard |
| HTTP Client | Axios | API polling |
| PDF Generation | ReportLab | Maintenance reports |
| Data Simulation | NumPy | Realistic sensor data generation |

---

## Project Structure

```
predictive-maintenance/
├── simulator.py          # Industrial sensor data simulator with fault injection
├── anomaly_detector.py   # Isolation Forest model + health/severity/fault classification
├── app.py                # Flask REST API + threading + offline watchdog
├── factory_config.py     # Factory configuration persistence (JSON)
├── report_generator.py   # PDF report generation (ReportLab)
├── src/
│   └── App.js            # React dashboard — onboarding, overview, per-machine views
├── public/
├── package.json
└── requirements.txt
```

---

## Getting Started

### Prerequisites
- Python 3.12
- Node.js 20 LTS

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/Bourmeche-Ahmed/IIoT-predictive-maintenance-dashboard.git
cd IIoT-predictive-maintenance-dashboard
```

**2. Install Python dependencies**
```bash
pip install numpy pandas scikit-learn flask flask-cors reportlab
```

**3. Install Node dependencies**
```bash
npm install
```

### Running the platform

**Terminal 1 — Start the backend:**
```bash
python app.py
```
Wait for all machines to show `[Machine Name] Online.`

**Terminal 2 — Start the dashboard:**
```bash
npm start
```

Open your browser at `http://localhost:3000`

---

## How It Works

### 1. Machine Simulation
Each machine simulator generates sensor readings every second using Gaussian noise around configurable baselines:
```
reading = baseline + np.random.normal(0, std)
```
A 5% probability fault injection randomly pushes one sensor outside its normal range for 5–10 seconds, simulating real developing faults.

### 2. Anomaly Detection — Isolation Forest
The algorithm builds 100 random decision trees from 300 normal training samples. For each new reading, it measures the average number of random splits needed to isolate that point across all trees:
- **Few splits** → point is far from the normal cluster → **anomaly**
- **Many splits** → point is deep inside the normal cluster → **normal**

The normalized path length produces a score between -1 and +1. The `contamination=0.05` parameter sets the detection threshold.

### 3. Fault Classification
Fault type is identified by computing the normalized deviation of each sensor from its baseline:
```
deviation = abs(reading - baseline) / std
```
The sensor with the highest normalized deviation is identified as the fault source.

### 4. Health Score
The raw anomaly score is mapped to a human-readable 0–100 health index with stepped thresholds, matching the alarm level conventions used in industrial SCADA systems (ISA-18.2 standard).

### 5. Fault Prediction
A 10-sample rolling window tracks the health score trend. If the trend is negative (health declining), linear extrapolation estimates seconds until the health score reaches the critical threshold (35).

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/config` | GET | Get current factory configuration |
| `/config` | POST | Deploy new factory configuration |
| `/config` | DELETE | Reset factory |
| `/data` | GET | Latest sensor readings + predictions for all machines |
| `/alerts` | GET | All anomaly alerts sorted by timestamp |
| `/notifications` | GET | Recent critical alert notifications |
| `/status` | GET | Model training status and alert counts |
| `/report` | GET | Download PDF maintenance report |

---

## Industrial Context

This project implements concepts directly from the **Industry 4.0** and **IIoT** ecosystem:

- **Edge Computing**: AI inference runs locally on the machine, not in the cloud — same approach used by Siemens SIMATIC Edge and Rockwell FactoryTalk Edge
- **OT/IT Convergence**: The REST API layer bridges operational technology (sensor data) with information technology (web dashboard) — the core challenge of industrial digital transformation
- **Predictive vs Reactive Maintenance**: Traditional SCADA uses fixed threshold alarms (reactive). This system uses statistical process control + ML to detect degradation before failure (predictive)
- **ISA-18.2 Alarm Management**: The WARNING/CRITICAL severity levels and health score zones follow industrial alarm management standards
- **Unsupervised Learning**: Isolation Forest requires only normal operation data for training — critical in industrial environments where fault examples are rare or nonexistent

---

## Author

**Ahmed Bourmeche**
2nd Year Engineering Student — Industrial IT & Automation
INSAT, Tunisia

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=flat-square&logo=linkedin)](https://linkedin.com/in/YOUR_LINKEDIN)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=flat-square&logo=github)](https://github.com/Bourmeche-Ahmed)

---

## License

MIT License — feel free to use this project as a reference or build on top of it.
