import { Parameter, Axis } from '../types/cnc';

const PARAMETERS: Parameter[] = ['load', 'current', 'speed', 'temperature'];
const AXES: Axis[] = ['x', 'y', 'z'];

const BASELINE_VALUES: Record<Parameter, number> = {
  load: 75,
  current: 12,
  speed: 3000,
  temperature: 45,
};

const NORMAL_VARIATION = 0.05;
const ANOMALY_THRESHOLD = 0.15;

function generateValue(baseline: number, variation: number = NORMAL_VARIATION): number {
  const random = (Math.random() - 0.5) * 2 * variation;
  return baseline * (1 + random);
}

function shouldGenerateAnomaly(): boolean {
  return Math.random() < 0.05;
}

export async function initializeIdleData() {
  console.log('Initializing idle reference data...');

  // When using MongoDB backend, initialize idle reference data from the server.
  // For now, skip client-side writes to avoid requiring DB credentials in the browser.

  const readings = [];
  const now = Date.now();

  for (let i = 0; i < 100; i++) {
    const timestamp = new Date(now - (100 - i) * 2000).toISOString();

    for (const param of PARAMETERS) {
      if (param === 'temperature') {
        readings.push({
          timestamp,
          data_type: 'idle',
          parameter: param,
          axis: null,
          value: generateValue(BASELINE_VALUES[param]),
        });
      } else {
        for (const axis of AXES) {
          readings.push({
            timestamp,
            data_type: 'idle',
            parameter: param,
            axis,
            value: generateValue(BASELINE_VALUES[param]),
          });
        }
      }
    }
  }

  console.log('Prepared', readings.length, 'idle readings (not persisted by client).');
}

export async function generateRealtimeData() {
  const readings = [];
  const timestamp = new Date().toISOString();

  for (const param of PARAMETERS) {
    const hasAnomaly = shouldGenerateAnomaly();
    const variation = hasAnomaly ? ANOMALY_THRESHOLD : NORMAL_VARIATION;

    if (param === 'temperature') {
      const value = generateValue(BASELINE_VALUES[param], variation);
      readings.push({
        timestamp,
        data_type: 'realtime',
        parameter: param,
        axis: null,
        value,
      });

      if (hasAnomaly) {
        const deviation = Math.abs(value - BASELINE_VALUES[param]) / BASELINE_VALUES[param];
        await createAnomaly(param, null, deviation);
      }
    } else {
      for (const axis of AXES) {
        const value = generateValue(BASELINE_VALUES[param], variation);
        readings.push({
          timestamp,
          data_type: 'realtime',
          parameter: param,
          axis,
          value,
        });

        if (hasAnomaly) {
          const deviation = Math.abs(value - BASELINE_VALUES[param]) / BASELINE_VALUES[param];
          await createAnomaly(param, axis, deviation);
        }
      }
    }
  }

  console.log('Generated', readings.length, 'realtime readings (not persisted by client).');
}

async function createAnomaly(parameter: Parameter, axis: Axis, deviation: number) {
  const defectProbability = Math.min(deviation * 500, 95);

  let severity: 'low' | 'medium' | 'high';
  if (defectProbability > 70) {
    severity = 'high';
  } else if (defectProbability > 40) {
    severity = 'medium';
  } else {
    severity = 'low';
  }

  console.log('Detected anomaly:', { parameter, axis, severity, defectProbability });
}

export async function cleanOldData() {
  // Server-side cleanup expected; client won't directly delete DB data.
}

export function startDataSimulation() {
  initializeIdleData();

  setInterval(() => {
    generateRealtimeData();
  }, 2000);

  setInterval(() => {
    cleanOldData();
  }, 60000);
}
