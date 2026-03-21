from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from anomaly_detector import AnomalyDetector
from factory_config import save_config, load_config, delete_config
from report_generator import generate_report
import threading
import time
from datetime import datetime

app = Flask(__name__)
CORS(app)

machines   = {}
latest     = {}
alerts     = {}
offline    = {}
notifs     = []
lock       = threading.Lock()

def run_machine(key, detector):
    detector.collect_training_data(300)
    detector.train()
    print(f"[{detector.machine_id}] Online.")
    while True:
        reading = detector.simulator.get_reading()
        result  = detector.predict(reading)
        with lock:
            latest[key]  = result
            offline[key] = False
            if result["status"] == "ANOMALY":
                alerts[key].append(result)
                if len(alerts[key]) > 50:
                    alerts[key].pop(0)
                if result["severity"] == "CRITICAL":
                    notif = {
                        "timestamp": result["timestamp"],
                        "machine":   result["machine_id"],
                        "message":   f"CRITICAL fault on {result['machine_id']}: {result['fault_type']}",
                        "sent_to":   ["engineer@factory.com", "+216 55 123 456"]
                    }
                    notifs.append(notif)
                    if len(notifs) > 20:
                        notifs.pop(0)
        time.sleep(1)

def offline_watchdog():
    while True:
        now = datetime.now()
        with lock:
            for key in list(latest.keys()):
                ts = latest[key].get("timestamp")
                if ts:
                    try:
                        last = datetime.strptime(ts, "%Y-%m-%d %H:%M:%S")
                        if (now - last).seconds > 5:
                            offline[key] = True
                    except:
                        pass
        time.sleep(2)

def start_machines(config):
    global machines, latest, alerts, offline
    machines = {}
    latest   = {}
    alerts   = {}
    offline  = {}
    for m in config["machines"]:
        key = m["id"]
        machines[key] = AnomalyDetector(
            machine_id = m["name"],
            base_temp  = float(m["temp"]),
            base_vib   = float(m["vib"]),
            base_pres  = float(m["pres"])
        )
        latest[key]  = {}
        alerts[key]  = []
        offline[key] = False
        t = threading.Thread(target=run_machine, args=(key, machines[key]))
        t.daemon = True
        t.start()

    wd = threading.Thread(target=offline_watchdog)
    wd.daemon = True
    wd.start()

existing = load_config()
if existing:
    start_machines(existing)

@app.route("/config", methods=["GET"])
def get_config():
    return jsonify(load_config())

@app.route("/config", methods=["POST"])
def post_config():
    config = request.json
    save_config(config)
    start_machines(config)
    return jsonify({"status": "ok"})

@app.route("/config", methods=["DELETE"])
def del_config():
    delete_config()
    return jsonify({"status": "ok"})

@app.route("/data")
def get_data():
    with lock:
        result = {}
        for key in latest:
            result[key] = {**latest[key], "offline": offline.get(key, False)}
    return jsonify(result)

@app.route("/alerts")
def get_alerts():
    with lock:
        all_alerts = []
        for k in alerts:
            all_alerts.extend(alerts[k])
    all_alerts.sort(key=lambda x: x.get("timestamp",""), reverse=True)
    return jsonify(all_alerts[:50])

@app.route("/notifications")
def get_notifications():
    with lock:
        return jsonify(list(reversed(notifs)))

@app.route("/status")
def get_status():
    with lock:
        return jsonify({
            "machines": {
                k: {
                    "trained": machines[k].is_trained,
                    "alerts":  len(alerts[k]),
                    "offline": offline.get(k, False)
                } for k in machines
            }
        })

@app.route("/report")
def get_report():
    config = load_config()
    factory_name = config["factory_name"] if config else "Factory"
    with lock:
        machines_snap = dict(latest)
        all_alerts = []
        for k in alerts:
            all_alerts.extend(alerts[k])
    all_alerts.sort(key=lambda x: x.get("timestamp",""), reverse=True)
    buf = generate_report(factory_name, machines_snap, all_alerts)
    return send_file(buf, mimetype="application/pdf",
        as_attachment=True,
        download_name=f"maintenance_report_{datetime.now().strftime('%Y%m%d_%H%M')}.pdf")

if __name__ == "__main__":
    print("Starting IIoT Predictive Maintenance Platform...")
    app.run(debug=False, port=5000)