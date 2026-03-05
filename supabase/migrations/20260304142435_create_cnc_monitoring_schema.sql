/*
  # CNC Monitoring System Database Schema

  1. New Tables
    - `sensor_readings`
      - `id` (uuid, primary key)
      - `timestamp` (timestamptz) - when the reading was taken
      - `data_type` (text) - 'idle' or 'realtime'
      - `parameter` (text) - 'load', 'current', 'speed', 'temperature'
      - `axis` (text) - 'x', 'y', 'z', or null for temperature
      - `value` (numeric) - sensor reading value
      - `created_at` (timestamptz)
    
    - `anomalies`
      - `id` (uuid, primary key)
      - `timestamp` (timestamptz) - when anomaly detected
      - `parameter` (text) - affected parameter
      - `axis` (text) - affected axis
      - `severity` (text) - 'low', 'medium', 'high'
      - `defect_probability` (numeric) - 0-100
      - `description` (text) - AI-generated description
      - `created_at` (timestamptz)
    
    - `reports`
      - `id` (uuid, primary key)
      - `report_date` (date) - date of report
      - `summary` (text) - AI-generated summary
      - `anomaly_count` (integer) - number of anomalies
      - `recommendations` (text) - AI recommendations
      - `graph_data` (jsonb) - stored graph snapshots
      - `created_at` (timestamptz)
    
    - `chat_history`
      - `id` (uuid, primary key)
      - `message` (text) - user or AI message
      - `role` (text) - 'user' or 'assistant'
      - `context` (jsonb) - parameter and data context
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (demo purposes)
*/

CREATE TABLE IF NOT EXISTS sensor_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz NOT NULL DEFAULT now(),
  data_type text NOT NULL CHECK (data_type IN ('idle', 'realtime')),
  parameter text NOT NULL CHECK (parameter IN ('load', 'current', 'speed', 'temperature')),
  axis text CHECK (axis IN ('x', 'y', 'z')),
  value numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_lookup 
  ON sensor_readings(data_type, parameter, axis, timestamp DESC);

CREATE TABLE IF NOT EXISTS anomalies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp timestamptz NOT NULL DEFAULT now(),
  parameter text NOT NULL,
  axis text,
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
  defect_probability numeric CHECK (defect_probability >= 0 AND defect_probability <= 100),
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_anomalies_timestamp 
  ON anomalies(timestamp DESC);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_date date NOT NULL DEFAULT CURRENT_DATE,
  summary text NOT NULL,
  anomaly_count integer DEFAULT 0,
  recommendations text,
  graph_data jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_date 
  ON reports(report_date DESC);

CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  context jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_history_created 
  ON chat_history(created_at DESC);

ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to sensor_readings"
  ON sensor_readings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to sensor_readings"
  ON sensor_readings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public read access to anomalies"
  ON anomalies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to anomalies"
  ON anomalies FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public read access to reports"
  ON reports FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to reports"
  ON reports FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public read access to chat_history"
  ON chat_history FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to chat_history"
  ON chat_history FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);