import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { MongoClient } from "npm:mongodb";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { message, context } = await req.json();

    const mongoUri = Deno.env.get('MONGODB_URI')!;
    const mongoDbName = Deno.env.get('MONGODB_DB') || 'cnc_monitoring';
    const client = new MongoClient({});
    await client.connect(mongoUri);
    const db = client.database(mongoDbName);

    let analysisResponse = '';

    if (context && context.parameter) {
      const sensorCol = db.collection('sensor_readings');
      const anomaliesCol = db.collection('anomalies');

      const realtimeFilter: any = { parameter: context.parameter, data_type: 'realtime' };
      const idleFilter: any = { parameter: context.parameter, data_type: 'idle' };
      if (context.axis) {
        realtimeFilter.axis = context.axis;
        idleFilter.axis = context.axis;
      }

      const realtimeCursor = sensorCol.find(realtimeFilter).sort({ timestamp: -1 }).limit(50);
      const realtimeData = await realtimeCursor.toArray();

      const idleCursor = sensorCol.find(idleFilter).sort({ timestamp: -1 }).limit(50);
      const idleData = await idleCursor.toArray();

      const anomaliesCursor = anomaliesCol.find({ parameter: context.parameter }).sort({ timestamp: -1 }).limit(10);
      const anomalies = await anomaliesCursor.toArray();

      const toNumber = (v: any) => (typeof v === 'number' ? v : parseFloat(v) || 0);

      const realtimeAvg = realtimeData?.reduce((sum: number, r: any) => sum + toNumber(r.value), 0) / (realtimeData?.length || 1);
      const idleAvg = idleData?.reduce((sum: number, r: any) => sum + toNumber(r.value), 0) / (idleData?.length || 1);
      const deviation = Math.abs(realtimeAvg - idleAvg);
      const deviationPercent = ((deviation / (idleAvg || 1)) * 100).toFixed(2);

      analysisResponse = `Analysis for ${context.parameter}${context.axis ? ` (${context.axis.toUpperCase()} axis)` : ''}:\n\n`;

      if (message.toLowerCase().includes('anomaly') || message.toLowerCase().includes('defect')) {
        if (anomalies && anomalies.length > 0) {
          analysisResponse += `🔴 ${anomalies.length} anomalies detected in recent data:\n\n`;
          anomalies.slice(0, 3).forEach((a: any, i: number) => {
            analysisResponse += `${i + 1}. ${a.description}\n   Severity: ${((a.severity || '') as string).toUpperCase()}, Defect Probability: ${((a.defect_probability || 0) as number).toFixed(1)}%\n\n`;
          });
        } else {
          analysisResponse += `✅ No anomalies detected. System operating normally.\n\n`;
        }
      }

      if (message.toLowerCase().includes('trend') || message.toLowerCase().includes('compare')) {
        analysisResponse += `📊 Trend Analysis:\n`;
        analysisResponse += `• Idle Reference Average: ${idleAvg.toFixed(2)}\n`;
        analysisResponse += `• Real-Time Average: ${realtimeAvg.toFixed(2)}\n`;
        analysisResponse += `• Deviation: ${deviationPercent}%\n\n`;

        if (parseFloat(deviationPercent) > 10) {
          analysisResponse += `⚠️ Significant deviation detected (>${deviationPercent}%). This may indicate:\n`;
          analysisResponse += `• Abnormal operating conditions\n`;
          analysisResponse += `• Potential component wear\n`;
          analysisResponse += `• Recommendation: Schedule inspection\n`;
        } else {
          analysisResponse += `✅ Deviation within acceptable range (<10%).\n`;
        }
      }

      if (message.toLowerCase().includes('maintenance') || message.toLowerCase().includes('recommend')) {
        analysisResponse += `\n🔧 Maintenance Recommendations:\n`;

        const highSeverity = anomalies?.filter((a: any) => a.severity === 'high').length || 0;

        if (highSeverity > 0) {
          analysisResponse += `• URGENT: ${highSeverity} high-severity issue(s) detected\n`;
          analysisResponse += `• Immediate inspection required\n`;
          analysisResponse += `• Consider shutting down for preventive maintenance\n`;
        } else if (parseFloat(deviationPercent) > 15) {
          analysisResponse += `• Schedule maintenance within 48 hours\n`;
          analysisResponse += `• Check servo motor alignment and calibration\n`;
          analysisResponse += `• Inspect for mechanical wear\n`;
        } else {
          analysisResponse += `• Continue regular monitoring\n`;
          analysisResponse += `• Next scheduled maintenance as planned\n`;
          analysisResponse += `• System operating within normal parameters\n`;
        }
      }

      if (!analysisResponse.includes('Analysis') || analysisResponse.split('\n').length < 5) {
        analysisResponse = `I'm analyzing the ${context.parameter} data${context.axis ? ` for ${context.axis.toUpperCase()} axis` : ''}.\n\n`;
        analysisResponse += `Current Status:\n`;
        analysisResponse += `• Real-time average: ${realtimeAvg.toFixed(2)}\n`;
        analysisResponse += `• Idle reference: ${idleAvg.toFixed(2)}\n`;
        analysisResponse += `• Deviation: ${deviationPercent}%\n`;
        analysisResponse += `• Recent anomalies: ${anomalies?.length || 0}\n\n`;
        analysisResponse += `Ask me about anomalies, trends, or maintenance recommendations for detailed analysis.`;
      }
    } else {
      analysisResponse = "Please select a parameter from the sidebar to analyze specific sensor data. I can help you detect anomalies, analyze trends, and provide maintenance recommendations.";
    }

    return new Response(
      JSON.stringify({ response: analysisResponse }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
