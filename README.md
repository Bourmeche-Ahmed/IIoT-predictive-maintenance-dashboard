# IIoT Predictive Maintenance Platform

Real-time industrial machine health monitoring with AI-powered anomaly detection — built as an Industry 4.0 edge analytics system.

![Python](https://img.shields.io/badge/Python-3.12-blue?style=flat-square&logo=python)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![scikit-learn](https://img.shields.io/badge/Isolation%20Forest-scikit--learn-F7931E?style=flat-square)
![Flask](https://img.shields.io/badge/REST%20API-Flask-000000?style=flat-square&logo=flask)

---
## Screenshots

## Screenshots

## Screenshots

## Screenshots

<img src="assets/onboarding.png" width="49%"/> <img src="assets/overview.png" width="49%"/>
<img src="assets/detail.png" width="49%"/> <img src="assets/report.png" width="49%"/>
## What it does

Configure your factory (machines, types, sensor baselines) through an onboarding interface. The system deploys a dedicated **Isolation Forest ML model** per machine, trains on normal operation, then monitors every machine in real time at 1-second resolution.

When a fault develops it detects the anomaly, classifies the fault type, estimates time to failure, generates a maintenance recommendation, and simulates sending a critical alert to the engineer. A one-click PDF report is available at any time.

---

## Tech stack

| Layer | Technology |
|---|---|
| ML | scikit-learn — Isolation Forest (unsupervised) |
| Backend | Python 3.12, Flask, threading |
| Frontend | React 18, Recharts, Axios |
| PDF | ReportLab |

---

## Run locally

```bash
pip install numpy scikit-learn flask flask-cors reportlab
npm install
python app.py        # Terminal 1
npm start            # Terminal 2
```

Open `http://localhost:3000`, configure your factory, click **Deploy**.

---

## Industrial context

Implements real IIoT concepts: edge computing, OT/IT convergence, ISA-18.2 alarm severity levels, and predictive vs reactive maintenance — directly relevant to Industrial IT & Automation engineering.

---

**Ahmed Bourmeche** — Industrial IT & Automation, INSAT Tunisia
