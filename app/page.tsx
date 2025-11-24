"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

type SensorKey = "pressure" | "ph" | "humidity" | "temperature";

type SensorMeta = {
  label: string;
  unit: string;
  precision?: number;
  formatter?: (value: number) => string;
};

type SensorReading = Record<
  SensorKey,
  {
    value: number;
    previous: number;
  }
>;

type LogEntry = {
  id: number;
  timestamp: string;
  message: string;
};

const SENSOR_META: Record<SensorKey, SensorMeta> = {
  pressure: {
    label: "Atmospheric Pressure",
    unit: "hPa"
  },
  ph: {
    label: "pH Level",
    unit: "pH",
    precision: 2
  },
  humidity: {
    label: "Relative Humidity",
    unit: "%"
  },
  temperature: {
    label: "Temperature",
    unit: "°C",
    precision: 1
  }
};

const INITIAL_READING: SensorReading = {
  pressure: { value: 1012.8, previous: 1012.8 },
  ph: { value: 7.05, previous: 7.05 },
  humidity: { value: 42.0, previous: 42.0 },
  temperature: { value: 22.3, previous: 22.3 }
};

function randomiseValue(key: SensorKey, base: number): number {
  const ranges: Record<SensorKey, number> = {
    pressure: 1.5,
    ph: 0.08,
    humidity: 3.5,
    temperature: 1.0
  };

  const delta = (Math.random() - 0.5) * ranges[key];
  const rawValue = base + delta;

  switch (key) {
    case "pressure":
      return Math.max(980, Math.min(1040, rawValue));
    case "ph":
      return Math.max(5.5, Math.min(8.5, rawValue));
    case "humidity":
      return Math.max(10, Math.min(95, rawValue));
    case "temperature":
      return Math.max(-10, Math.min(45, rawValue));
    default:
      return rawValue;
  }
}

function formatValue(key: SensorKey, value: number): string {
  const meta = SENSOR_META[key];
  if (meta.formatter) {
    return meta.formatter(value);
  }
  const precision = meta.precision ?? (key === "pressure" ? 1 : 0);
  return value.toFixed(precision);
}

function formatDelta(delta: number, precision = 2): string {
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta.toFixed(precision)}`;
}

function buildLogMessage(key: SensorKey, value: number, previous: number, unit: string): string {
  const meta = SENSOR_META[key];
  const delta = value - previous;
  const trend = delta > 0 ? "increased" : delta < 0 ? "decreased" : "remained stable";
  const deltaMagnitude = Math.abs(delta);
  const deltaPrecision = meta.precision !== undefined ? Math.max(meta.precision + 1, 2) : key === "pressure" ? 2 : 1;
  const deltaText =
    deltaMagnitude < 0.005
      ? "no change"
      : `${delta > 0 ? "+" : "-"}${deltaMagnitude.toFixed(deltaPrecision)} ${unit === "pH" ? "points" : unit}`;
  const formattedValue = formatValue(key, value);
  const formattedUnit = unit === "pH" ? "" : ` ${unit}`;

  return `${meta.label} ${trend} (${deltaText}), now at ${formattedValue}${formattedUnit}`;
}

export default function DashboardPage() {
  const [sensors, setSensors] = useState<SensorReading>(INITIAL_READING);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => {
      setSensors((current: SensorReading) => {
        const nextReading = {} as SensorReading;

        (Object.keys(current) as SensorKey[]).forEach((key) => {
          const nextValue = randomiseValue(key, current[key].value);
          nextReading[key] = {
            previous: current[key].value,
            value: nextValue
          };
        });

        return nextReading;
      });

      setTick((prev: number) => prev + 1);
    };

    refresh();
    const interval = setInterval(refresh, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (tick === 0) {
      return;
    }

    setLogs((current: LogEntry[]) => {
      const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const updates = (Object.keys(sensors) as SensorKey[]).map((key) => {
        const { value, previous } = sensors[key];
        const { unit } = SENSOR_META[key];
        return buildLogMessage(key, value, previous, unit);
      });

      const newEntries = updates.map<LogEntry>((message, index) => ({
        id: Date.now() + index,
        timestamp,
        message
      }));

      const merged = [...newEntries, ...current];
      return merged.slice(0, 12);
    });
  }, [tick, sensors]);

  const sensorCards = useMemo(() => {
    return (Object.keys(SENSOR_META) as SensorKey[]).map((key) => {
      const reading = sensors[key];
      const meta = SENSOR_META[key];
      const delta = reading.value - reading.previous;
      const deltaPrecision = meta.precision !== undefined ? Math.max(meta.precision + 1, 2) : 2;
      return {
        key,
        label: meta.label,
        value: formatValue(key, reading.value),
        unit: meta.unit,
        delta: formatDelta(delta, deltaPrecision),
        isNegative: delta < 0
      };
    });
  }, [sensors]);

  return (
    <main className={styles.main}>
      <div className={styles.dashboard}>
        <section className={`${styles.panel} ${styles.camera}`}>
          <header className={styles.feedStatus}>
            <span className={styles.statusDot} aria-hidden />
            <span>Camera feed active · 4K HDR</span>
          </header>
          <div className={styles.cameraView} role="img" aria-label="Live camera feed placeholder">
            <span className={styles.cameraOverlay}>Live Camera Feed</span>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.sensors}`}>
          <header className={styles.sensorsHeader}>
            <div>
              <h2>Atmospheric Sensors</h2>
              <p>Latest readings from environmental probes</p>
            </div>
            <span>Updated every 4s</span>
          </header>
          <div className={styles.sensorGrid}>
            {sensorCards.map(({ key, label, value, unit, delta, isNegative }) => (
              <article key={key} className={styles.sensorCard}>
                <span className={styles.sensorLabel}>{label}</span>
                <div>
                  <span className={styles.sensorValue}>{value}</span>
                  <span className={styles.sensorUnit}>{unit}</span>
                </div>
                <span className={`${styles.sensorDelta} ${isNegative ? styles.sensorDeltaNeg : ""}`}>
                  {isNegative ? "▼ " : "▲ "}
                  {delta} {unit === "pH" ? "points" : unit}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.logPanel}`}>
          <header className={styles.logHeader}>
            <h2>System Log</h2>
            <span>{logs.length === 0 ? "Awaiting updates" : `${logs.length} recent events`}</span>
          </header>
          <div className={styles.logList}>
            {logs.length === 0 && <div className={styles.logEntry}>No events yet. Awaiting first sensor update...</div>}
            {logs.map((entry) => (
              <div key={entry.id} className={styles.logEntry}>
                <span className={styles.timestamp}>{entry.timestamp}</span>
                <span>{entry.message}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
