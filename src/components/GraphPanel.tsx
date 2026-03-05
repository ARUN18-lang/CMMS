import { useEffect, useState } from 'react';
import Plot from 'react-plotly.js';
import { SensorReading, ParameterSelection } from '../types/cnc';
import { supabase } from '../lib/supabase';

interface GraphPanelProps {
  selection: ParameterSelection;
}

export default function GraphPanel({ selection }: GraphPanelProps) {
  const [idleData, setIdleData] = useState<SensorReading[]>([]);
  const [realtimeData, setRealtimeData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchRealtimeData, 2000);
    return () => clearInterval(interval);
  }, [selection]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let idleQuery = supabase
        .from('sensor_readings')
        .select('*')
        .eq('data_type', 'idle')
        .eq('parameter', selection.parameter)
        .order('timestamp', { ascending: true })
        .limit(100);

      let realtimeQuery = supabase
        .from('sensor_readings')
        .select('*')
        .eq('data_type', 'realtime')
        .eq('parameter', selection.parameter)
        .order('timestamp', { ascending: true })
        .limit(100);

      if (selection.axis) {
        idleQuery = idleQuery.eq('axis', selection.axis);
        realtimeQuery = realtimeQuery.eq('axis', selection.axis);
      } else {
        idleQuery = idleQuery.is('axis', null);
        realtimeQuery = realtimeQuery.is('axis', null);
      }

      const [idleResult, realtimeResult] = await Promise.all([
        idleQuery,
        realtimeQuery
      ]);

      const idle = idleResult.data || [];
      const realtime = realtimeResult.data || [];

      // If no data returned (migration/shim), use generated sample data
      if (idle.length === 0 || realtime.length === 0) {
        const sample = generateSampleData(selection);
        setIdleData(sample.idle);
        setRealtimeData(sample.realtime);
      } else {
        setIdleData(idle);
        setRealtimeData(realtime);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRealtimeData = async () => {
    try {
      let query = supabase
        .from('sensor_readings')
        .select('*')
        .eq('data_type', 'realtime')
        .eq('parameter', selection.parameter)
        .order('timestamp', { ascending: true })
        .limit(100);

      if (selection.axis) {
        query = query.eq('axis', selection.axis);
      } else {
        query = query.is('axis', null);
      }

      const { data } = await query;
      if (!data || data.length === 0) {
        const sample = generateSampleData(selection);
        setRealtimeData(sample.realtime);
      } else {
        setRealtimeData(data);
      }
    } catch (error) {
      console.error('Error fetching realtime data:', error);
    }
  };

  const generateSampleData = (sel: ParameterSelection) => {
    const now = Date.now();
    const idle: SensorReading[] = [];
    const realtime: SensorReading[] = [];
    const points = 60;
    const base = sel.parameter === 'temperature' ? 45 : sel.parameter === 'speed' ? 3000 : sel.parameter === 'current' ? 12 : 75;

    for (let i = points; i >= 0; i--) {
      const t = new Date(now - i * 1000).toISOString();
      const noise = (Math.sin(i / 5) + (Math.random() - 0.5) * 0.5) * 0.02;
      idle.push({
        id: `idle-${i}`,
        timestamp: t,
        data_type: 'idle',
        parameter: sel.parameter,
        axis: sel.axis,
        value: base * (1 + noise * 0.5),
        created_at: t,
      });
      realtime.push({
        id: `rt-${i}`,
        timestamp: t,
        data_type: 'realtime',
        parameter: sel.parameter,
        axis: sel.axis,
        value: base * (1 + noise + (Math.random() - 0.5) * 0.08),
        created_at: t,
      });
    }

    return { idle, realtime };
  };

  const getPlotData = (data: SensorReading[], name: string, color: string) => {
    return {
      x: data.map(d => new Date(d.timestamp)),
      y: data.map(d => d.value),
      type: 'scatter' as const,
      mode: 'lines' as const,
      name: name,
      line: { color: color, width: 2 },
    };
  };

  const layout = {
    paper_bgcolor: '#111827',
    plot_bgcolor: '#1f2937',
    font: { color: '#e5e7eb' },
    xaxis: {
      title: 'Time',
      gridcolor: '#374151',
      color: '#9ca3af',
    },
    yaxis: {
      title: `${selection.parameter.charAt(0).toUpperCase() + selection.parameter.slice(1)} Value`,
      gridcolor: '#374151',
      color: '#9ca3af',
    },
    margin: { t: 40, r: 40, b: 60, l: 60 },
    height: 300,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        Loading data...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <h3 className="text-lg font-semibold mb-3 text-blue-400">Idle Reference Data</h3>
        <Plot
          data={[getPlotData(idleData, 'Idle Reference', '#10b981')]}
          layout={{ ...layout, title: 'Idle Reference Pattern' }}
          config={{ responsive: true, displayModeBar: true }}
          className="w-full"
        />
      </div>

      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <h3 className="text-lg font-semibold mb-3 text-blue-400">Real-Time Streaming Data</h3>
        <Plot
          data={[getPlotData(realtimeData, 'Real-Time', '#ef4444')]}
          layout={{ ...layout, title: 'Real-Time Monitoring' }}
          config={{ responsive: true, displayModeBar: true }}
          className="w-full"
        />
      </div>
    </div>
  );
}
