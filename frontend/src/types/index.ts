export interface Booking {
  booking_id: string;
  project_name: string;
  unit_number: string;
  buyer_name: string;
  booking_date: string;
  booking_fee: number;
  status: string;
  loan_status: string;
  legal_status: string;
  documents_received_percentage: number;
  conversion_score: number;
  risk_level: 'RED' | 'AMBER' | 'GREEN';
  bank_name?: string;
  spa_target_date?: string;
}

export interface ScoreBreakdown {
  buyer_quality: { score: number; weight: number; contribution: number };
  application_health: { score: number; weight: number; contribution: number };
  documentation: { score: number; weight: number; contribution: number };
  time_factor: { score: number; weight: number; contribution: number };
  team_confidence: { score: number; weight: number; contribution: number };
}

export interface BookingDetail extends Booking {
  sales_confidence: number;
  sales_notes?: string;
  loan_submission_date?: string;
  bank_last_update?: string;
  credit_confidence: number;
  legal_confidence: number;
  score_breakdown: ScoreBreakdown;
  risk_factors: string[];
  recommended_intervention: string;
}

export interface DashboardData {
  total_active_bookings: number;
  total_bookings: number;
  converted: number;
  released: number;
  risk_distribution: { RED: number; AMBER: number; GREEN: number };
  score_distribution: { high: number; medium: number; low: number };
  units_at_risk: number;
  expected_spa_cashflow: number;
  projects: string[];
}

export interface Exception {
  booking_id: string;
  unit_number: string;
  buyer_name: string;
  issue: string;
  risk_level: string;
}

export interface Intervention {
  booking_id: string;
  unit_number: string;
  buyer_name: string;
  risk_level: string;
  risk_factors: string[];
  recommended_intervention: string;
  conversion_score: number;
}