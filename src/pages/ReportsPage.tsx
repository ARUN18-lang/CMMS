import { useEffect, useState } from 'react';
import { Report } from '../types/cnc';

export default function ReportsPage() {
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => {
    const hash = window.location.hash || '';
    const id = hash.replace('#reports/', '') || '';

    const fetchReport = async () => {
      const apiBase = import.meta.env.VITE_REPORTS_API_URL;
      if (apiBase && id) {
        try {
          const res = await fetch(`${apiBase}/reports/${id}`);
          if (res.ok) {
            const data = await res.json();
            setReport(data);
            return;
          }
        } catch (e) {
          console.error('Error fetching report:', e);
        }
      }

      // fallback sample report
      setReport({
        id: id || 'sample-1',
        report_date: new Date().toISOString().split('T')[0],
        summary: 'Sample report page: system analysis and details would appear here.',
        anomaly_count: 1,
        recommendations: 'Monitor and schedule inspection if needed.',
        graph_data: {},
        created_at: new Date().toISOString(),
      });
    };

    fetchReport();
  }, []);

  if (!report) return <div className="p-6">Loading report...</div>;

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Report - {new Date(report.report_date).toLocaleDateString()}</h1>
        <div className="bg-gray-800 p-4 rounded mb-4">
          <h2 className="font-semibold mb-2">Summary</h2>
          <p className="text-sm whitespace-pre-wrap">{report.summary}</p>
        </div>
        <div className="bg-gray-800 p-4 rounded">
          <h2 className="font-semibold mb-2">Recommendations</h2>
          <p className="text-sm whitespace-pre-wrap">{report.recommendations}</p>
        </div>
        <div className="mt-6">
          <button onClick={() => (window.location.hash = '')} className="px-3 py-2 bg-blue-600 rounded text-white">Back to dashboard</button>
        </div>
      </div>
    </div>
  );
}
