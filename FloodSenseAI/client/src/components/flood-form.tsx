import { useForm } from "react-hook-form";
import { FloodPredictionRequest, defaultValues } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CloudRain, Thermometer, Wind, Droplets, Calendar, Waves, Sun } from "lucide-react";
import { useState } from "react";

interface FloodFormProps {
  onSubmit: (data: FloodPredictionRequest) => void;
  isLoading: boolean;
}

export function FloodForm({ onSubmit, isLoading }: FloodFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<FloodPredictionRequest>({
    defaultValues
  });

  return (
    <Card className="w-full h-full overflow-y-auto border-t-4 border-t-primary shadow-md">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Waves className="w-5 h-5 text-primary" />
          Environmental Parameters
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Weather Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <CloudRain className="w-4 h-4" /> Weather Metrics
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="Average_temp">Avg Temp (°C)</Label>
                <div className="relative">
                  <Thermometer className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="Average_temp" type="number" step="0.1" className="pl-9" {...register("Average_temp", { valueAsNumber: true })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="humidity">Humidity (%)</Label>
                <div className="relative">
                  <Droplets className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="humidity" type="number" step="0.1" className="pl-9" {...register("humidity", { valueAsNumber: true })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="precip">Precipitation (mm)</Label>
                <Input id="precip" type="number" step="0.01" {...register("precip", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="windspeed">Wind Speed (km/h)</Label>
                <div className="relative">
                  <Wind className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="windspeed" type="number" step="0.1" className="pl-9" {...register("windspeed", { valueAsNumber: true })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sealevelpressure">Pressure (hPa)</Label>
                <Input id="sealevelpressure" type="number" step="0.1" {...register("sealevelpressure", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cloudcover">Cloud Cover (%)</Label>
                <Input id="cloudcover" type="number" step="0.1" {...register("cloudcover", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="solarradiation">Solar Radiation</Label>
                <div className="relative">
                  <Sun className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="solarradiation" type="number" step="0.1" className="pl-9" {...register("solarradiation", { valueAsNumber: true })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="severerisk">Severe Risk Index</Label>
                <Input id="severerisk" type="number" step="0.1" {...register("severerisk", { valueAsNumber: true })} />
              </div>
            </div>
          </div>

          <Separator />

          {/* Historical/Lag Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Waves className="w-4 h-4" /> Historical Indicators
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5].map((lag) => (
                <div key={lag} className="space-y-2">
                  <Label htmlFor={`flood_lag_${lag}`}>Flood Lag {lag}</Label>
                  <Input id={`flood_lag_${lag}`} type="number" step="0.1" {...register(`flood_lag_${lag}` as keyof FloodPredictionRequest, { valueAsNumber: true })} />
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Other Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Other Factors</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="SMI_linear_norm">SMI (Linear Norm)</Label>
                <Input id="SMI_linear_norm" type="number" step="0.0001" {...register("SMI_linear_norm", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="month">Month (1-12)</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input id="month" type="number" min="1" max="12" className="pl-9" {...register("month", { valueAsNumber: true })} />
                </div>
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-lg font-semibold shadow-lg hover:shadow-xl transition-all bg-primary hover:bg-primary/90"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                Analyzing Data...
              </span>
            ) : (
              "Predict Flood Risk"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
