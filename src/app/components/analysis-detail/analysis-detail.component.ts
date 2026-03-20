import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdvisorService } from '../../services/advisor.service';
import { PortfolioAnalysis, StockAdvice } from '../../models/portfolio-advice.model';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';

@Component({
  selector: 'app-analysis-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, NgChartsModule, FormsModule],
  templateUrl: './analysis-detail.component.html',
  styleUrls: ['./analysis-detail.component.scss']
})
export class AnalysisDetailComponent implements OnInit, OnDestroy {
  analysis?: PortfolioAnalysis;
  isLoading = true;
  error?: string;
  showRefreshModal = false;
  refreshParams = { interval: '1d', range: '1y' };
  private pollInterval: any;

  chartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: []
  };

  chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: '#dfe7ff' } }
    },
    scales: {
      x: { ticks: { color: '#dfe7ff' }, grid: { display: false } },
      y: { ticks: { color: '#dfe7ff' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private advisorService: AdvisorService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadDetails(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  loadDetails(id: string): void {
    this.advisorService.getAnalysisDetails(id).subscribe({
      next: (res) => {
        const data = res.data;
        if (data.snapshots && data.snapshots.length > 0) {
          data.stockAdvices = data.snapshots.map((s: any) => ({
            tradingSymbol: s.tradingSymbol,
            quantity: s.quantity,
            avgBuyPrice: s.averagePrice,
            recommendation: s.advice,
            reasoning: s.reasoning,
            currentPrice: s.rawJson?.currentPrice || s.averagePrice,
            targetPrice1Y: s.rawJson?.targetPrice1Y || s.averagePrice,
            technicalSummary: s.rawJson?.technicalSummary || ''
          }));
        }

        this.analysis = data;
        this.refreshParams.interval = data.interval || '1d';
        this.refreshParams.range = data.range || '1y';
        this.buildChart(data.stockAdvices || []);
        this.isLoading = false;

        // If it's still refreshing, start polling if not already
        if (data.status === 'refreshing') {
          this.startPolling(id);
        } else {
          this.stopPolling();
        }
      },
      error: () => {
        this.error = 'Unable to load analysis details.';
        this.isLoading = false;
        this.stopPolling();
      }
    });
  }

  private startPolling(id: string): void {
    if (this.pollInterval) return;
    this.pollInterval = setInterval(() => {
      this.advisorService.getAnalysisDetails(id).subscribe({
        next: (res) => {
          const data = res.data;
          if (data.snapshots && data.snapshots.length > 0) {
            data.stockAdvices = data.snapshots.map((s: any) => ({
              tradingSymbol: s.tradingSymbol,
              quantity: s.quantity,
              avgBuyPrice: s.averagePrice,
              recommendation: s.advice,
              reasoning: s.reasoning,
              currentPrice: s.rawJson?.currentPrice || s.averagePrice,
              targetPrice1Y: s.rawJson?.targetPrice1Y || s.averagePrice,
              technicalSummary: s.rawJson?.technicalSummary || ''
            }));
          }
          this.analysis = data;
          this.buildChart(data.stockAdvices || []);
          
          if (data.status !== 'refreshing') {
            this.stopPolling();
          }
        }
      });
    }, 5000); // Poll every 5 seconds
  }

  private stopPolling(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  buildChart(advices: StockAdvice[]): void {
    const labels = advices.map(a => a.tradingSymbol);
    const current = advices.map(a => a.currentPrice);
    const target = advices.map(a => a.targetPrice1Y);

    this.chartData = {
      labels,
      datasets: [
        { data: current, label: 'Current', backgroundColor: '#4b6efb' },
        { data: target, label: 'Target 1Y', backgroundColor: '#f97316' }
      ]
    };
  }

  confirmRefresh(): void {
    if (!this.analysis?.id) return;
    
    this.isLoading = true;
    this.showRefreshModal = false;
    
    this.advisorService.refreshExistingAnalysis(
      this.analysis.id.toString(), 
      this.refreshParams.interval, 
      this.refreshParams.range
    ).subscribe({
      next: () => {
        // Redirection to home or wait here? 
        // Best to go home and see the 'refreshing' status
        this.router.navigate(['/home']);
      },
      error: () => {
        this.error = 'Failed to trigger refresh.';
        this.isLoading = false;
      }
    });
  }

  deleteAnalysis(): void {
    if (!this.analysis?.id || !confirm('Delete this analysis report?')) return;
    
    this.isLoading = true;
    this.advisorService.deleteAnalysis(this.analysis.id.toString()).subscribe({
      next: () => this.router.navigate(['/home']),
      error: () => {
        this.error = 'Failed to delete analysis.';
        this.isLoading = false;
      }
    });
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  }
}
