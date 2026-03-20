import { BaseResponse } from './auth.model';

export interface StockAdvice {
  id?: number;
  metadataId?: number;
  tradingSymbol: string;
  companyName?: string;
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  pnl?: number;
  pnlPercentage?: number;
  recommendation: "BUY" | "SELL" | "HOLD";
  targetPrice3M?: number;
  targetPrice1Y: number;
  stopLoss?: number;
  riskLevel?: "LOW" | "MEDIUM" | "HIGH";
  reasoning?: string;
  technicalSummary?: string;
  fundamentalSummary?: string;
  newsSentiment?: "POSITIVE" | "NEUTRAL" | "NEGATIVE";
  trendDirection?: string;
  forecastedReturnPct?: number;
  suggestedAction?: string;
}

export interface PortfolioAnalysis {
  id: number;
  userId: number;
  status: string;
  interval: string;
  range: string;
  totalInvested: number;
  currentValue: number;
  overallPnl: number;
  overallPnlPct: number;
  diversificationScore?: string;
  riskProfile?: string;
  topPerformer?: string;
  worstPerformer?: string;
  rebalancingNeeded: boolean;
  portfolioSummary?: string;
  createdAt: string;
  updatedAt: string;
  snapshots?: StockAdvice[];
  stockAdvices?: StockAdvice[]; // Adding this for consistency with template
  _count?: {
    snapshots: number;
  };
}

export interface AnalysisResponse extends BaseResponse<PortfolioAnalysis> {}
export interface RecentAnalysesResponse extends BaseResponse<PortfolioAnalysis[]> {}
