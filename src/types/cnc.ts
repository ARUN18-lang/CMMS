export type Axis = 'x' | 'y' | 'z' | null;
export type Parameter = 'load' | 'current' | 'speed' | 'temperature';
export type DataType = 'idle' | 'realtime';
export type Severity = 'low' | 'medium' | 'high';

export interface SensorReading {
  id: string;
  timestamp: string;
  data_type: DataType;
  parameter: Parameter;
  axis: Axis;
  value: number;
  created_at: string;
}

export interface Anomaly {
  id: string;
  timestamp: string;
  parameter: string;
  axis: Axis;
  severity: Severity;
  defect_probability: number;
  description: string;
  created_at: string;
}

export interface Report {
  id: string;
  report_date: string;
  summary: string;
  anomaly_count: number;
  recommendations: string;
  graph_data: any;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  message: string;
  role: 'user' | 'assistant';
  context: any;
  created_at: string;
}

export interface ParameterSelection {
  parameter: Parameter;
  axis: Axis;
}
