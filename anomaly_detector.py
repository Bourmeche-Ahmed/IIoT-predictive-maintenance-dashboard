import numpy as np
from sklearn.ensemble import IsolationForest
from simulator import MachineSimulator

class AnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(
            contamination=0.05,
            random_state=42,
            n_estimators=100
        )
        self.is_trained = False
        self.training_data = []
        self.simulator = MachineSimulator()

    def collect_training_data(self, n_samples=300):
        print(f"Collecting {n_samples} samples of normal data...")
        for i in range(n_samples):
            reading = self.simulator.get_reading()
            self.training_data.append([
                reading["temperature"],
                reading["vibration"],
                reading["pressure"]
            ])
            if i % 50 == 0:
                print(f"  {i}/{n_samples} samples collected")
        print("Data collection complete.")

    def train(self):
        data = np.array(self.training_data)
        self.model.fit(data)
        self.is_trained = True
        print("Model trained on normal data.")

    def predict(self, reading):
        if not self.is_trained:
            raise Exception("Model not trained yet. Call train() first.")

        features = np.array([[
            reading["temperature"],
            reading["vibration"],
            reading["pressure"]
        ]])

        prediction = self.model.predict(features)[0]
        score = self.model.decision_function(features)[0]
        score_float = round(float(score), 4)

        health = self._compute_health(score_float)
        severity = self._compute_severity(score_float, prediction)
        fault_type = self._predict_fault_type(reading) if prediction == -1 else None

        return {
            "timestamp":    reading["timestamp"],
            "temperature":  reading["temperature"],
            "vibration":    reading["vibration"],
            "pressure":     reading["pressure"],
            "prediction":   int(prediction),
            "status":       "ANOMALY" if prediction == -1 else "NORMAL",
            "score":        score_float,
            "health":       health,
            "severity":     severity,
            "fault_type":   fault_type,
            "fault_active": reading["fault_active"]
        }

    def _compute_health(self, score):
        if score >= 0.05:   return 100
        elif score >= 0:    return 90
        elif score >= -0.1: return 75
        elif score >= -0.2: return 60
        elif score >= -0.4: return 35
        else:               return 10

    def _compute_severity(self, score, prediction):
        if prediction == 1:
            return "NORMAL"
        elif score >= -0.4:
            return "WARNING"
        else:
            return "CRITICAL"

    def _predict_fault_type(self, reading):
        temp_dev = abs(reading["temperature"] - 75.0) / 1.5
        vib_dev  = abs(reading["vibration"]   - 0.35) / 0.05
        pres_dev = abs(reading["pressure"]    - 5.0)  / 0.2

        deviations = {
            "Temperature spike": temp_dev,
            "Vibration fault":   vib_dev,
            "Pressure drop":     pres_dev
        }
        return max(deviations, key=deviations.get)


if __name__ == "__main__":
    import time
    detector = AnomalyDetector()
    detector.collect_training_data(n_samples=300)
    detector.train()
    print("\nStarting real-time anomaly detection...\n")
    while True:
        reading = detector.simulator.get_reading()
        result = detector.predict(reading)
        status_label = "*** ANOMALY ***" if result["status"] == "ANOMALY" else "normal"
        print(
            f"[{result['timestamp']}] "
            f"T={result['temperature']:6.2f}°C  "
            f"V={result['vibration']:.3f}  "
            f"P={result['pressure']:.2f}bar  "
            f"Score={result['score']:+.4f}  "
            f"Health={result['health']}  "
            f"Severity={result['severity']:8s}  "
            f"→ {status_label}"
        )
        time.sleep(1)