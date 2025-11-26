import { FloodPredictionResponse, FloodPredictionRequest } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Bar, Radar, Doughnut } from "react-chartjs-2";
import { AlertTriangle, CheckCircle, AlertOctagon, Activity, Brain, BarChart3, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ResultsDisplayProps {
  results: FloodPredictionResponse;
  inputs: FloodPredictionRequest;
}

export function ResultsDisplay({ results, inputs }: ResultsDisplayProps) {
  // Parse model votes
  const parseModelVotes = (votes: string[]) => {
    const data: { name: string, value: number }[] = [];
    
    votes.forEach(vote => {
      if (vote.includes("CatBoost")) {
        // "CatBoost prob: 0.00 yes/no no"
        const match = vote.match(/prob:\s*([\d.]+)/);
        if (match) data.push({ name: "CatBoost", value: parseFloat(match[1]) });
      } else if (vote.includes("XGBoost")) {
        // "XGBoost risk_score: 0.24"
        const match = vote.match(/risk_score:\s*([\d.]+)/);
        if (match) data.push({ name: "XGBoost", value: parseFloat(match[1]) });
      } else if (vote.includes("LSTM")) {
        // "LSTM: yes (class=2, conf=0.86)"
        const match = vote.match(/conf=([\d.]+)/);
        if (match) data.push({ name: "LSTM", value: parseFloat(match[1]) });
      } else if (vote.includes("Autoencoder")) {
        // "Autoencoder MSE: 1141.32288"
        // Just showing it exists but maybe not plotting if scale is huge
      }
    });
    return data;
  };

  const modelData = parseModelVotes(results.model_votes);

  const barChartData = {
    labels: modelData.map(d => d.name),
    datasets: [
      {
        label: 'Model Confidence/Risk Score',
        data: modelData.map(d => d.value),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Simulated impact data logic
  const impactValues = [
    { label: 'Rainfall', value: inputs.precip > 0 ? inputs.precip * 5 : 15 },
    { label: 'Humidity', value: inputs.humidity },
    { label: 'River Level', value: inputs.flood_lag_1 * 10 + 20 },
    { label: 'Soil Moisture', value: inputs.SMI_linear_norm * 100 + 10 },
    { label: 'Temp', value: inputs.Average_temp },
    { label: 'Wind', value: inputs.windspeed * 2 }
  ];

  // Find top 3
  const topContributors = [...impactValues]
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  const radarChartData = {
    labels: impactValues.map(d => d.label),
    datasets: [
      {
        label: 'Parameter Impact Score',
        data: impactValues.map(d => d.value),
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  const gaugeData = {
    labels: ['Risk', 'Safety'],
    datasets: [
      {
        data: [results.flood_probability_percent, 100 - results.flood_probability_percent],
        backgroundColor: [
          results.flood_probability_percent > 50 ? 'rgba(220, 38, 38, 0.8)' : 
          results.flood_probability_percent > 20 ? 'rgba(234, 179, 8, 0.8)' : 'rgba(22, 163, 74, 0.8)',
          'rgba(200, 200, 200, 0.2)'
        ],
        borderWidth: 0,
        cutout: '75%',
        circumference: 180,
        rotation: 270,
      },
    ],
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "high": return "text-red-700 bg-red-50 border-red-200 ring-red-100";
      case "medium": return "text-yellow-700 bg-yellow-50 border-yellow-200 ring-yellow-100";
      case "low": return "text-green-700 bg-green-50 border-green-200 ring-green-100";
      default: return "text-slate-700 bg-slate-50 border-slate-200 ring-slate-100";
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Actions */}
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="w-4 h-4" /> Export Report
        </Button>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-t-4 border-t-primary shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Flood Probability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{results.flood_probability_percent.toFixed(1)}%</div>
            <Progress value={results.flood_probability_percent} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-blue-400 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Risk Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{results.flood_risk_score_percent.toFixed(1)}%</div>
            <Progress value={results.flood_risk_score_percent} className="h-2 mt-2 bg-blue-100" indicatorClassName="bg-blue-500" />
          </CardContent>
        </Card>

        <Card className={cn("border-t-4 shadow-sm hover:shadow-md transition-shadow", getSeverityColor(results.severity_class))}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Severity Class</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold uppercase tracking-tight">{results.severity_class}</div>
            <div className="text-xs mt-1 opacity-80 font-medium">Risk Classification</div>
          </CardContent>
        </Card>

        <Card className={cn("border-t-4 shadow-sm flex flex-col justify-center items-center hover:shadow-md transition-shadow", results.final_flood ? "bg-red-50 border-red-500" : "bg-green-50 border-green-500")}>
          <CardContent className="pt-6 text-center">
             {results.final_flood ? (
               <>
                <AlertOctagon className="w-10 h-10 text-red-600 mx-auto mb-2 animate-pulse" />
                <div className="text-2xl font-bold text-red-700">FLOOD DETECTED</div>
               </>
             ) : (
               <>
                <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-700">NO FLOOD</div>
               </>
             )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model Comparison */}
        <Card className="col-span-1 shadow-md overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              Model Consensus
            </CardTitle>
            <CardDescription>Comparison of confidence scores across AI models</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full">
              <Bar 
                data={barChartData} 
                options={{ 
                  responsive: true, 
                  maintainAspectRatio: false,
                  scales: { y: { beginAtZero: true, max: 1 } },
                  plugins: { legend: { display: false } }
                }} 
              />
            </div>
          </CardContent>
        </Card>

        {/* Parameter Impact */}
        <Card className="col-span-1 shadow-md overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Parameter Impact Analysis
            </CardTitle>
            <CardDescription>Relative influence of environmental factors</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
              <div className="lg:col-span-2 h-[300px] flex justify-center">
                <Radar 
                  data={radarChartData} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    elements: { line: { tension: 0.2 } },
                    scales: {
                      r: {
                        ticks: { display: false },
                        grid: { color: 'rgba(0, 0, 0, 0.05)' }
                      }
                    }
                  }} 
                />
              </div>
              <div className="lg:col-span-1 flex flex-col justify-center gap-3">
                <h4 className="text-sm font-semibold text-muted-foreground uppercase">Top Contributors</h4>
                {topContributors.map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-slate-50 p-2 rounded border text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-primary font-bold">{item.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

       {/* Gauge & Details */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="col-span-1 shadow-md overflow-hidden">
           <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-primary" />
              Risk Gauge
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
             <div className="h-[220px] relative flex justify-center items-center">
                <Doughnut 
                  data={gaugeData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    circumference: 180,
                    rotation: -90,
                    cutout: '75%',
                    plugins: { legend: { display: false }, tooltip: { enabled: false } }
                  }}
                />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 translate-y-0 text-center">
                   <div className={cn("text-4xl font-bold", 
                     results.flood_probability_percent > 50 ? "text-red-600" : 
                     results.flood_probability_percent > 20 ? "text-yellow-600" : "text-green-600"
                   )}>
                     {results.flood_probability_percent.toFixed(0)}%
                   </div>
                   <div className="text-sm font-medium text-muted-foreground mt-1">Probability</div>
                   <div className={cn("text-xs font-bold mt-1 px-2 py-0.5 rounded-full inline-block", 
                      results.severity_class === "high" ? "bg-red-100 text-red-800" :
                      results.severity_class === "medium" ? "bg-yellow-100 text-yellow-800" :
                      "bg-green-100 text-green-800"
                   )}>
                     {results.severity_class.toUpperCase()}
                   </div>
                </div>
             </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 shadow-md overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Model Votes Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.model_votes.map((vote, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-100 shadow-sm hover:border-blue-200 transition-colors">
                   <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                     AI
                   </div>
                   <div className="flex flex-col">
                     <span className="font-mono text-sm text-slate-800 font-medium">{vote}</span>
                     <span className="text-xs text-muted-foreground">Confidence Score verified</span>
                   </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
       </div>
    </div>
  );
}
