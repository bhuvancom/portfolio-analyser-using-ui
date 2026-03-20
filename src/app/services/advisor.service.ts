import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";
import { HoldingsResponse } from "../models/holding.model";
import { AnalysisResponse, RecentAnalysesResponse } from "../models/portfolio-advice.model";
import { BaseResponse } from "../models/auth.model";
import { BehaviorSubject, tap } from "rxjs";

@Injectable({ providedIn: "root" })
export class AdvisorService {
  private readonly baseUrl = environment.apiUrl;

  private holdingsSubject = new BehaviorSubject<HoldingsResponse | null>(null);
  holdings$ = this.holdingsSubject.asObservable();

  private recentAnalysesSubject = new BehaviorSubject<RecentAnalysesResponse | null>(null);
  recentAnalyses$ = this.recentAnalysesSubject.asObservable();

  constructor(private http: HttpClient) {}

  getHoldings(force = false): Observable<HoldingsResponse> {
    if (!force && this.holdingsSubject.value) {
      return new BehaviorSubject(this.holdingsSubject.value).asObservable();
    }
    return this.http.get<HoldingsResponse>(`${this.baseUrl.replace('/advisor', '/holdings')}`).pipe(
      tap(res => this.holdingsSubject.next(res))
    );
  }

  addDemoHoldings(): Observable<BaseResponse<any>> {
    return this.http.post<BaseResponse<any>>(`${this.baseUrl.replace('/advisor', '/holdings/demo')}`, {}).pipe(
      tap(() => this.getHoldings(true).subscribe())
    );
  }

  addHolding(holding: any): Observable<BaseResponse<any>> {
    return this.http.post<BaseResponse<any>>(`${this.baseUrl.replace('/advisor', '/holdings')}`, holding);
  }

  importHoldings(payload: any): Observable<BaseResponse<any>> {
    return this.http.post<BaseResponse<any>>(`${this.baseUrl.replace('/advisor', '/holdings/import')}`, payload).pipe(
      tap(() => this.getHoldings(true).subscribe())
    );
  }

  triggerAnalysis(): Observable<AnalysisResponse> {
    return this.http.post<AnalysisResponse>(`${this.baseUrl.replace('/advisor', '/analysis/refresh')}`, {}).pipe(
      tap(() => this.getRecentAnalyses(true).subscribe())
    );
  }

  getRecentAnalyses(force = false): Observable<RecentAnalysesResponse> {
    if (!force && this.recentAnalysesSubject.value) {
       return new BehaviorSubject(this.recentAnalysesSubject.value).asObservable();
    }
    return this.http.get<RecentAnalysesResponse>(`${this.baseUrl.replace('/advisor', '/analysis')}`).pipe(
      tap(res => this.recentAnalysesSubject.next(res))
    );
  }

  deleteHoldingsBulk(ids: number[]): Observable<BaseResponse<any>> {
    return this.http.post<BaseResponse<any>>(`${this.baseUrl.replace('/advisor', '/holdings/bulk-delete')}`, { ids }).pipe(
      tap(() => this.getHoldings(true).subscribe())
    );
  }

  deleteAnalysesBulk(ids: number[]): Observable<BaseResponse<any>> {
    return this.http.post<BaseResponse<any>>(`${this.baseUrl.replace('/advisor', '/analysis/bulk-delete')}`, { ids }).pipe(
      tap(() => this.getRecentAnalyses(true).subscribe())
    );
  }

  getAnalysisDetails(id: string): Observable<AnalysisResponse> {
    return this.http.get<AnalysisResponse>(`${this.baseUrl.replace('/advisor', '/analysis')}/${id}`);
  }

  refreshExistingAnalysis(id: string, interval: string, range: string): Observable<AnalysisResponse> {
    return this.http.post<AnalysisResponse>(`${this.baseUrl.replace('/advisor', '/analysis')}/${id}/refresh`, { interval, range }).pipe(
      tap(() => this.getRecentAnalyses(true).subscribe())
    );
  }

  deleteAnalysis(id: string): Observable<BaseResponse<any>> {
    return this.http.delete<BaseResponse<any>>(`${this.baseUrl.replace('/advisor', '/analysis')}/${id}`).pipe(
      tap(() => this.getRecentAnalyses(true).subscribe())
    );
  }
}
