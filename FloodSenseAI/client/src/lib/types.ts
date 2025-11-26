export interface FloodPredictionRequest {
  Average_temp: number;
  humidity: number;
  precip: number;
  windspeed: number;
  sealevelpressure: number;
  cloudcover: number;
  solarradiation: number;
  severerisk: number;
  flood_lag_1: number;
  flood_lag_2: number;
  flood_lag_3: number;
  flood_lag_4: number;
  flood_lag_5: number;
  SMI_linear_norm: number;
  month: number;
}

export interface FloodPredictionResponse {
  flood_probability_percent: number;
  flood_risk_score_percent: number;
  severity_class: string;
  model_votes: string[];
  final_flood: boolean;
}

export const defaultValues: FloodPredictionRequest = {
  Average_temp: 20,
  humidity: 30,
  precip: 0,
  windspeed: 10,
  sealevelpressure: 1013, // adjusted to normal pressure
  cloudcover: 0,
  solarradiation: 0,
  severerisk: 0,
  flood_lag_1: 0,
  flood_lag_2: 0,
  flood_lag_3: 0,
  flood_lag_4: 0,
  flood_lag_5: 0,
  SMI_linear_norm: 0,
  month: 1
};
