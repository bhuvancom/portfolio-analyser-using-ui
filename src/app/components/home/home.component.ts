import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdvisorService } from '../../services/advisor.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Holding } from '../../models/holding.model';
import { PortfolioAnalysis } from '../../models/portfolio-advice.model';
import { APP_CONFIG } from '../../constants/app.config';
import { AddHoldingComponent } from '../add-holding/add-holding.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, AddHoldingComponent, FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  holdings: Holding[] = [];
  recentAnalyses: PortfolioAnalysis[] = [];
  isLoading = true;
  isActionLoading = false;
  isServerOffline = false;
  showAddModal = false;
  totalValue = 0;
  demoValue = 0;
  error?: string;
  readonly config = APP_CONFIG;

  selectedHoldingIds: Set<number> = new Set();
  selectedAnalysisIds: Set<number> = new Set();
  isSelectionMode = false;
  pollTimeout: any;

  isProfileMenuOpen = false;
  showImportModalDialog = false;
  importPayload = { platform: 'groww', apiKey: '', apiSecret: '' };

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    this.isProfileMenuOpen = false;
  }

  @ViewChild('scrollContainer') scrollContainer!: ElementRef<HTMLElement>;

  constructor(
    private advisorService: AdvisorService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    if (this.pollTimeout) {
      clearTimeout(this.pollTimeout);
    }
  }

  loadData(force = false): void {
    this.isLoading = true;
    this.error = undefined;
    
    this.advisorService.getHoldings(force).subscribe({
      next: (res) => {
        this.holdings = res.data || [];
        this.calculateTotals();
        this.isServerOffline = false;
        this.loadHistory(force);
      },
      error: (err) => {
        if (err.status === 0) {
          this.isServerOffline = true;
          this.error = this.config.offlineMessage;
        } else {
          this.error = 'Failed to load holdings.';
        }
        this.isLoading = false;
      }
    });
  }

  calculateTotals(): void {
    this.totalValue = this.holdings.reduce((sum, h) => sum + (h.quantity * h.averagePrice), 0);
    this.demoValue = this.holdings
      .filter(h => h.platform?.toString().includes('DEMO'))
      .reduce((sum, h) => sum + (h.quantity * h.averagePrice), 0);
  }

  loadHistory(force = false): void {
    if (this.pollTimeout) clearTimeout(this.pollTimeout);
    this.advisorService.getRecentAnalyses(force).subscribe({
      next: (res) => {
        this.recentAnalyses = (res.data || []).slice(0, 5);
        this.isLoading = false;

        const isRunning = this.recentAnalyses.some(a => a.status === 'refreshing');
        if (isRunning) {
          this.pollTimeout = setTimeout(() => this.loadHistory(true), 3000);
        }
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  addDemoHoldings(): void {
    this.isActionLoading = true;
    this.advisorService.addDemoHoldings().subscribe({
      next: () => {
        this.loadData();
        this.toastService.showSuccess('Demo holdings added.');
        this.isActionLoading = false;
      },
      error: (err) => {
        this.isActionLoading = false;
        const msg = err.error?.message || err.error?.error || 'Failed to add demo holdings.';
        this.toastService.showError(msg);
      }
    });
  }

  triggerAnalysis(): void {
    this.isActionLoading = true;
    this.advisorService.triggerAnalysis().subscribe({
      next: () => {
        this.loadHistory();
        this.toastService.showSuccess('Analysis started successfully.');
        this.isActionLoading = false;
      },
      error: (err) => {
        this.isActionLoading = false;
        const msg = err.error?.message || err.error?.error || 'Failed to start analysis.';
        this.toastService.showError(msg);
      }
    });
  }

  retryAnalysis(id: number, event: Event): void {
    event.stopPropagation(); // Don't navigate to details
    this.isActionLoading = true;
    this.advisorService.refreshExistingAnalysis(id.toString(), '1d', '1y').subscribe({
      next: () => {
        this.loadHistory();
        this.toastService.showSuccess('Analysis retry started.');
        this.isActionLoading = false;
      },
      error: (err) => {
        this.isActionLoading = false;
        const msg = err.error?.message || err.error?.error || 'Failed to retry analysis.';
        this.toastService.showError(msg);
      }
    });
  }

  logout(): void {
    this.authService.logout();
    window.location.reload(); // Simple way to reset app state
  }

  refreshAll(): void {
    this.loadData(true);
  }

  toggleProfileMenu(event: Event): void {
    event.stopPropagation();
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  openImportModal(): void {
    this.isProfileMenuOpen = false;
    this.showImportModalDialog = true;
    this.importPayload = { platform: 'groww', apiKey: '', apiSecret: '' };
  }

  submitImport(): void {
    if (!this.importPayload.platform || !this.importPayload.apiKey) {
       this.error = 'Platform and API Key are required';
       return;
    }
    this.isActionLoading = true;
    this.showImportModalDialog = false;
    this.advisorService.importHoldings(this.importPayload).subscribe({
      next: (res) => {
         this.loadData(true);
         this.toastService.showSuccess('Holdings imported.');
         this.isActionLoading = false;
      },
      error: (err) => {
         this.isActionLoading = false;
         this.error = err.error?.message || 'Failed to import holdings';
         this.toastService.showError(this.error!);
      }
    });
  }

  toggleHoldingSelection(id: number, event: Event): void {
    event.stopPropagation();
    if (this.selectedHoldingIds.has(id)) {
      this.selectedHoldingIds.delete(id);
    } else {
      this.selectedHoldingIds.add(id);
    }
    this.updateSelectionMode();
  }

  toggleAnalysisSelection(id: number, event: Event): void {
    event.stopPropagation();
    if (this.selectedAnalysisIds.has(id)) {
      this.selectedAnalysisIds.delete(id);
    } else {
      this.selectedAnalysisIds.add(id);
    }
    this.updateSelectionMode();
  }

  private updateSelectionMode(): void {
    this.isSelectionMode = this.selectedHoldingIds.size > 0 || this.selectedAnalysisIds.size > 0;
  }

  clearSelection(): void {
    this.selectedHoldingIds.clear();
    this.selectedAnalysisIds.clear();
    this.isSelectionMode = false;
  }

  selectAll(): void {
    this.holdings.forEach(h => this.selectedHoldingIds.add(h.id));
    this.recentAnalyses.forEach(a => this.selectedAnalysisIds.add(a.id));
    this.updateSelectionMode();
  }

  deleteSelected(): void {
    if (this.selectedHoldingIds.size > 0) {
      const ids = Array.from(this.selectedHoldingIds);
      this.isActionLoading = true;
      this.advisorService.deleteHoldingsBulk(ids).subscribe({
        next: () => {
          this.selectedHoldingIds.clear();
          this.updateSelectionMode();
          this.isActionLoading = false;
          this.toastService.showSuccess('Holdings deleted.');
          this.loadData(true);
        },
        error: (err) => {
          this.isActionLoading = false;
          const msg = err.error?.message || err.error?.error || 'Failed to delete holdings.';
          this.toastService.showError(msg);
        }
      });
    }

    if (this.selectedAnalysisIds.size > 0) {
      const ids = Array.from(this.selectedAnalysisIds);
      this.isActionLoading = true;
      this.advisorService.deleteAnalysesBulk(ids).subscribe({
        next: () => {
          this.selectedAnalysisIds.clear();
          this.updateSelectionMode();
          this.isActionLoading = false;
          this.toastService.showSuccess('Analyses deleted.');
          this.loadHistory(true);
        },
        error: (err) => {
          this.isActionLoading = false;
          const msg = err.error?.message || err.error?.error || 'Failed to delete analyses.';
          this.toastService.showError(msg);
        }
      });
    }
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  }

  scroll(direction: 'left' | 'right'): void {
    const container = this.scrollContainer.nativeElement;
    const scrollAmount = 300; // Scroll by 300px
    const target = direction === 'left' 
      ? container.scrollLeft - scrollAmount 
      : container.scrollLeft + scrollAmount;
    
    container.scrollTo({
      left: target,
      behavior: 'smooth'
    });
  }
}
