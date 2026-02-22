export interface DamageItem {
  part: string;
  description: string;
  severity: "Minor" | "Moderate" | "Severe";
  repair_type: string;
  estimated_cost_low: number;
  estimated_cost_high: number;
}

export interface DamageReport {
  overall_condition: string;
  damages: DamageItem[];
  total_cost_low: number;
  total_cost_high: number;
  summary: string;
  recommendations: string[];
}
