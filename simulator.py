import numpy as np
import time
import random
from datetime import datetime

class MachineSimulator:
    def __init__(self, machine_id="Motor A", base_temp=75, base_vib=0.35, base_pres=5.0):
        self.machine_id = machine_id
        self.normal_temp = base_temp
        self.normal_vibration = base_vib
        self.normal_pressure = base_pres
        self.fault_active = False
        self.fault_duration = 0
        self.fault_type = None
        self.health_history = []

    def inject_fault(self):
        self.fault_active = True
        self.fault_duration = random.randint(5, 10)
        self.fault_type = random.choice(['temperature', 'vibration', 'pressure'])

    def get_reading(self):
        if not self.fault_active and random.random() < 0.05:
            self.inject_fault()

        temp      = self.normal_temp      + np.random.normal(0, 1.5)
        vibration = self.normal_vibration + np.random.normal(0, 0.05)
        pressure  = self.normal_pressure  + np.random.normal(0, 0.2)

        if self.fault_active:
            if self.fault_type == 'temperature':
                temp += 25
            elif self.fault_type == 'vibration':
                vibration += 1.5
            elif self.fault_type == 'pressure':
                pressure -= 2.5
            self.fault_duration -= 1
            if self.fault_duration <= 0:
                self.fault_active = False
                self.fault_type = None

        return {
            "machine_id":  self.machine_id,
            "timestamp":   datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "temperature": round(temp, 2),
            "vibration":   round(vibration, 3),
            "pressure":    round(pressure, 2),
            "fault_active": self.fault_active
        }

if __name__ == "__main__":
    machine = MachineSimulator()
    while True:
        print(machine.get_reading())
        time.sleep(1)