import numpy as np
from sklearn.ensemble import IsolationForest
from simulator import MachineSimulator
from collections import deque

class AnomalyDetector:
    def __init__(self, machine_id="Motor A", base_temp=75, base_vib=0.35, base_pres=5.0):
        self.machine_id = machine_id
        self.model = IsolationForest(
            contamination=0.05,
            random_state=42,
            n_estimators=100
        )
        self.is_trained = False
        self.training_data = []
        self.simulator = MachineSimulator(machine_id, base_temp, base_vib, base_pres)
        self.health_history = deque(maxlen=30)

    def collect_training_data(self, n_samples=300):
        print(f"[{self.machine_id}] Collecting training data...")
        for i in range(n_samples):
            reading = self.simulator.get_reading()
            self.training_data.append([
                reading["temperature"],
                reading["vibration"],
                reading["pressure"]
            ])
        print(f"[{self.machine_id}] Training complete.")

    def train(self):
        data = np.array(self.training_data)
        self.model.fit(data)
        self.is_trained = True

    def predict(self, reading):
        if not self.is_trained:
            raise Exception("Model not trained yet.")

        features = np.array([[
            reading["temperature"],
            reading["vibration"],
            reading["pressure"]
        ]])

        prediction  = self.model.predict(features)[0]
        score       = self.model.decision_function(features)[0]
        score_float = round(float(score), 4)
        health      = self._compute_health(score_float)

        self.health_history.append(health)

        severity   = self._compute_severity(score_float, prediction)
        fault_type = self._predict_fault_type(reading) if prediction == -1 else None
        countdown  = self._predict_countdown()
        recommendation = self._get_recommendation(severity, fault_type, reading) if prediction == -1 else None

        return {
            "machine_id":      self.machine_id,
            "timestamp":       reading["timestamp"],
            "temperature":     reading["temperature"],
            "vibration":       reading["vibration"],
            "pressure":        reading["pressure"],
            "prediction":      int(prediction),
            "status":          "ANOMALY" if prediction == -1 else "NORMAL",
            "score":           score_float,
            "health":          health,
            "severity":        severity,
            "fault_type":      fault_type,
            "countdown":       countdown,
            "recommendation":  recommendation,
            "fault_active":    reading["fault_active"]
        }

    def _compute_health(self, score):
        if score >= 0.05:   return 100
        elif score >= 0:    return 90
        elif score >= -0.1: return 75
        elif score >= -0.2: return 60
        elif score >= -0.4: return 35
        else:               return 10

    def _compute_severity(self, score, prediction):
        if prediction == 1:   return "NORMAL"
        elif score >= -0.4:   return "WARNING"
        else:                 return "CRITICAL"

    def _predict_fault_type(self, reading):
        temp_dev = abs(reading["temperature"] - self.simulator.normal_temp) / 1.5
        vib_dev  = abs(reading["vibration"]   - self.simulator.normal_vibration) / 0.05
        pres_dev = abs(reading["pressure"]    - self.simulator.normal_pressure) / 0.2
        deviations = {
            "Temperature spike": temp_dev,
            "Vibration fault":   vib_dev,
            "Pressure drop":     pres_dev
        }
        return max(deviations, key=deviations.get)

    def _predict_countdown(self):
        if len(self.health_history) < 10:
            return None
        recent = list(self.health_history)[-10:]
        trend = (recent[-1] - recent[0]) / 10
        if trend >= 0:
            return None
        if recent[-1] <= 35:
            return 0
        seconds_to_fault = int((recent[-1] - 35) / abs(trend))
        return min(seconds_to_fault, 999)

    def _get_recommendation(self, severity, fault_type, reading):
        recommendations = {
            "Temperature spike": {
                "WARNING":  "Monitor cooling system. Check ventilation and coolant levels. Schedule inspection within 24h.",
                "CRITICAL": "STOP MACHINE. Critical thermal overload detected. Inspect motor windings and cooling system immediately."
            },
            "Vibration fault": {
                "WARNING":  "Early bearing wear detected. Schedule lubrication and bearing inspection within 8h.",
                "CRITICAL": "STOP MACHINE. Severe bearing failure imminent. Replace bearings immediately to avoid catastrophic damage."
            },
            "Pressure drop": {
                "WARNING":  "Minor pressure loss detected. Check for small leaks in seals and fittings. Monitor closely.",
                "CRITICAL": "STOP MACHINE. Critical pressure loss. Inspect pump, seals, and pipeline for major leak immediately."
            }
        }
        if fault_type in recommendations and severity in recommendations[fault_type]:
            return recommendations[fault_type][severity]
        return "Anomaly detected. Inspect machine and review sensor readings."