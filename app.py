from flask import Flask, jsonify
from flask_cors import CORS
from anomaly_detector import AnomalyDetector
import threading
import time

app = Flask(__name__)
CORS(app)

detector = AnomalyDetector()
latest_result = {}
alert_log = []

def background_loop():
    global latest_result, alert_log
    print("Collecting training data...")
    detector.collect_training_data(300)
    detector.train()
    print("Model ready. Starting detection loop...")
    while True:
        reading = detector.simulator.get_reading()
        result = detector.predict(reading)
        latest_result = result
        if result["status"] == "ANOMALY":
            alert_log.append(result)
            if len(alert_log) > 50:
                alert_log.pop(0)
        time.sleep(1)

thread = threading.Thread(target=background_loop)
thread.daemon = True
thread.start()

@app.route("/data")
def get_data():
    return jsonify(latest_result)

@app.route("/alerts")
def get_alerts():
    return jsonify(alert_log)

@app.route("/status")
def get_status():
    return jsonify({
        "model_trained": detector.is_trained,
        "total_alerts": len(alert_log)
    })

if __name__ == "__main__":
    print("Starting Flask server at http://localhost:5000")
    app.run(debug=False, port=5000)
