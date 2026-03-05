import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { Anomaly, ParameterSelection } from '../types/cnc';
import { supabase } from '../lib/supabase';

interface AlertBoxProps {
  selection: ParameterSelection;
}

export default function AlertBox({ selection }: AlertBoxProps) {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);

  useEffect(() => {
    fetchAnomalies();
    const interval = setInterval(fetchAnomalies, 5000);
    return () => clearInterval(interval);
  }, [selection]);

  const fetchAnomalies = async () => {
    try {
      let query = supabase
        .from('anomalies')
        .select('*')
        .eq('parameter', selection.parameter)
        .order('timestamp', { ascending: false })
        .limit(5);

      if (selection.axis) {
        query = query.eq('axis', selection.axis);
      }

      const { data } = await query;
      if (data) setAnomalies(data);
    } catch (error) {
      console.error('Error fetching anomalies:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-900 border-red-600 text-red-200';
      case 'medium':
        return 'bg-yellow-900 border-yellow-600 text-yellow-200';
      case 'low':
        return 'bg-green-900 border-green-600 text-green-200';
      default:
        return 'bg-gray-800 border-gray-600 text-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <AlertTriangle className="text-red-400" size={20} />;
      case 'medium':
        return <AlertCircle className="text-yellow-400" size={20} />;
      case 'low':
        return <CheckCircle className="text-green-400" size={20} />;
      default:
        return <AlertCircle className="text-gray-400" size={20} />;
    }
  };

  return (
    <div className="p-6">
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
        <h3 className="text-lg font-semibold mb-4 text-blue-400 flex items-center gap-2">
          <AlertTriangle size={20} />
          Alert Monitor
        </h3>

        {anomalies.length === 0 ? (
          <div className="flex items-center gap-3 p-4 bg-green-900 border border-green-600 rounded-lg">
            <CheckCircle className="text-green-400" size={24} />
            <div>
              <p className="font-semibold text-green-200">All Systems Normal</p>
              <p className="text-sm text-green-300">No anomalies detected</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {anomalies.map((anomaly) => (
              <div
                key={anomaly.id}
                className={`p-4 rounded-lg border-2 ${getSeverityColor(anomaly.severity)}`}
              >
                <div className="flex items-start gap-3">
                  {getSeverityIcon(anomaly.severity)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold uppercase text-sm">
                        {anomaly.severity} Severity
                      </span>
                      <span className="text-sm">
                        {new Date(anomaly.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm mb-2">{anomaly.description}</p>
                    <div className="flex items-center gap-4 text-xs">
                      <span>
                        Parameter: <strong>{anomaly.parameter}</strong>
                        {anomaly.axis && ` (${anomaly.axis.toUpperCase()})`}
                      </span>
                      <span>
                        Defect Probability: <strong>{anomaly.defect_probability.toFixed(1)}%</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
