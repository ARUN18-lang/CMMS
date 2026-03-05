import { useState, useEffect } from 'react';
import { FileText, Download, Eye, Plus } from 'lucide-react';
import { Report } from '../types/cnc';
import jsPDF from 'jspdf';

export default function ReportsSection() {
  const [reports, setReports] = useState<Report[]>([]);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const apiBase = import.meta.env.VITE_REPORTS_API_URL;
      if (apiBase) {
        try {
          const res = await fetch(`${apiBase}/reports`);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              setReports(data);
              return;
            }
          }
        } catch (e) {
          console.error('Error fetching reports from API:', e);
        }
      }

      // fallback sample reports when backend not available
      const sampleReports: Report[] = [
        {
          id: 'sample-1',
          report_date: new Date().toISOString().split('T')[0],
          summary: 'Sample report: System operating normally. Minor deviations observed in current (Y axis).',
          anomaly_count: 1,
          recommendations: 'Monitor current trend; schedule inspection if deviation increases.',
          graph_data: {},
          created_at: new Date().toISOString(),
        },
        {
          id: 'sample-2',
          report_date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
          summary: 'Sample report: No anomalies detected. Idle reference stable.',
          anomaly_count: 0,
          recommendations: 'Continue normal monitoring.',
          graph_data: {},
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ];

      setReports(sampleReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const apiBase = import.meta.env.VITE_REPORTS_API_URL;
      let anomalies: any[] = [];
      if (apiBase) {
        try {
          const res = await fetch(`${apiBase}/anomalies?since=${today}`);
          if (res.ok) anomalies = await res.json();
        } catch (e) {
          console.error('Error fetching anomalies from API:', e);
        }
      }

      const anomalyCount = anomalies?.length || 0;
      const highSeverityCount = anomalies?.filter((a: any) => a.severity === 'high').length || 0;

      let summary = `Daily CNC Monitoring Report for ${new Date().toLocaleDateString()}\n\n`;
      summary += `Total Anomalies Detected: ${anomalyCount}\n`;
      summary += `High Severity Issues: ${highSeverityCount}\n\n`;

      if (anomalyCount === 0) {
        summary += 'All systems operated within normal parameters today. No significant anomalies detected.';
      } else {
        summary += 'Summary of detected anomalies:\n';
        anomalies?.forEach((a: any, i: number) => {
          summary += `${i + 1}. ${a.description} (${(a.severity || '').toUpperCase()})\n`;
        });
      }

      let recommendations = 'Maintenance Recommendations:\n\n';
      if (highSeverityCount > 0) {
        recommendations += '• Immediate inspection required for high-severity anomalies\n';
        recommendations += '• Schedule preventive maintenance\n';
        recommendations += '• Review operating parameters\n';
      } else if (anomalyCount > 3) {
        recommendations += '• Monitor trending patterns\n';
        recommendations += '• Consider routine maintenance check\n';
      } else {
        recommendations += '• Continue normal operations\n';
        recommendations += '• Maintain current monitoring schedule\n';
      }

      // For now create a local in-memory report entry
      const newReport: Report = {
        id: `local-${Date.now()}`,
        report_date: today,
        summary,
        anomaly_count: anomalyCount,
        recommendations,
        graph_data: {},
        created_at: new Date().toISOString(),
      };
      setReports([newReport, ...reports]);
      // Report is added locally; open it via the report page if needed
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setGenerating(false);
    }
  };

  const downloadPDF = (report: Report) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    let yPosition = 20;

    doc.setFontSize(16);
    doc.text('CNC Monitoring Report', margin, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.text(`Date: ${new Date(report.report_date).toLocaleDateString()}`, margin, yPosition);
    yPosition += 10;

    doc.setFontSize(12);
    doc.text('Summary:', margin, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    const summaryLines = doc.splitTextToSize(report.summary, pageWidth - 2 * margin);
    doc.text(summaryLines, margin, yPosition);
    yPosition += summaryLines.length * 5 + 10;

    doc.setFontSize(12);
    doc.text('Recommendations:', margin, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    const recLines = doc.splitTextToSize(report.recommendations || '', pageWidth - 2 * margin);
    doc.text(recLines, margin, yPosition);

    doc.save(`cnc-report-${report.report_date}.pdf`);
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--text-color)' }}>
          <FileText size={20} />
          Reports
        </h2>
        <button
          onClick={generateReport}
          disabled={generating}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm disabled:cursor-not-allowed"
        >
          <Plus size={16} />
          {generating ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      <div className="space-y-2 mb-4 max-h-[200px] overflow-y-auto">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-gray-800 border border-gray-700 rounded-lg p-3 hover:border-blue-500 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-medium text-gray-100">
                  Report - {new Date(report.report_date).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-400">
                  {report.anomaly_count} anomalies detected
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => (window.location.hash = `#reports/${report.id}`)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                  title="Open Report Page"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => downloadPDF(report)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
                  title="Download PDF"
                >
                  <Download size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reports open on their own page; details are not shown inline in sidebar */}
    </div>
  );
}
