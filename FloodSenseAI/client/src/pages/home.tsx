import { useState } from "react";
import { FloodForm } from "@/components/flood-form";
import { ResultsDisplay } from "@/components/results-display";
import { FloodPredictionRequest, FloodPredictionResponse } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Droplets } from "lucide-react";

export default function Home() {
  const [results, setResults] = useState<FloodPredictionResponse | null>(null);
  const [inputs, setInputs] = useState<FloodPredictionRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handlePredict = async (data: FloodPredictionRequest) => {
    setIsLoading(true);
    setInputs(data);
    try {
      const response = await fetch("https://flood-ai-backend-3.onrender.com/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "accept": "application/json"
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error("Prediction failed");
      }

      const resultData: FloodPredictionResponse = await response.json();
      setResults(resultData);
      toast({
        title: "Prediction Complete",
        description: `Flood Probability: ${resultData.flood_probability_percent}%`,
        variant: resultData.final_flood ? "destructive" : "default"
      });

    } catch (error) {
      console.error("API request failed, falling back to simulation", error);
      
      // Fallback mock data for demo if API fails
      setTimeout(() => {
        // Calculate dynamic risk based on inputs for simulation
        const precipFactor = data.precip * 2; // Higher precip = higher risk
        const humidityFactor = data.humidity * 0.5;
        const lagFactor = (data.flood_lag_1 + data.flood_lag_2 + data.flood_lag_3) * 5;
        
        const totalRiskScore = Math.min(98, Math.max(2, precipFactor + humidityFactor + lagFactor));
        const isFlood = totalRiskScore > 50;
        
        let severity = "low";
        if (totalRiskScore > 75) severity = "high";
        else if (totalRiskScore > 40) severity = "medium";

        setResults({
          flood_probability_percent: totalRiskScore,
          flood_risk_score_percent: totalRiskScore * 0.8,
          severity_class: severity,
          model_votes: [
             `CatBoost prob: ${(totalRiskScore / 100).toFixed(2)} ${isFlood ? 'yes' : 'no'}/no no`,
             `XGBoost risk_score: ${(totalRiskScore / 100).toFixed(2)}`,
             `LSTM: ${isFlood ? 'yes' : 'no'} (class=${isFlood ? 2 : 0}, conf=${(0.7 + Math.random() * 0.2).toFixed(2)})`,
             "Autoencoder MSE: 1141.32288"
          ],
          final_flood: isFlood
        });
        
        toast({
          title: "Prediction Complete (Simulation)",
          description: "Live API unavailable. Showing simulated results based on your inputs.",
          variant: "default",
          className: "border-l-4 border-l-yellow-500"
        });
        
        setIsLoading(false);
      }, 1000);
      return; // Return early to avoid setting loading false twice
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans text-slate-900">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-primary tracking-tight flex items-center gap-3">
            <Droplets className="w-10 h-10 fill-current" />
            AI Flood Outbreak Prediction
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Advanced multi-model analysis for real-time flood risk assessment
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium bg-white px-4 py-2 rounded-full shadow-sm border">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          System Operational
        </div>
      </header>

      <main className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="xl:col-span-4">
          <FloodForm onSubmit={handlePredict} isLoading={isLoading} />
        </div>

        {/* Right Column: Results */}
        <div className="xl:col-span-8">
          {results && inputs ? (
            <ResultsDisplay results={results} inputs={inputs} />
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl bg-slate-50/50 p-8 text-center">
              <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                <Droplets className="w-12 h-12 text-primary/20" />
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">Ready for Analysis</h3>
              <p className="max-w-md">
                Enter weather and environmental parameters in the form to generate a comprehensive flood risk assessment using our multi-model AI system.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
