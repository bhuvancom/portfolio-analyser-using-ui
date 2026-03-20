import { BaseResponse } from './auth.model';

export interface Holding {
  id: number;
  userId: number;
  tradingSymbol: string;
  isin?: string;
  quantity: number;
  averagePrice: number;
  platform: string;
  createdAt: string;
  updatedAt: string;
}

export interface HoldingsResponse extends BaseResponse<Holding[]> {}
