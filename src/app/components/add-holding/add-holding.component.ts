import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdvisorService } from '../../services/advisor.service';

@Component({
  selector: 'app-add-holding',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-overlay" (click)="onClose()">
      <div class="modal-content panel" (click)="$event.stopPropagation()">
        <header>
          <h3>Add New Holding</h3>
          <button class="close-btn" (click)="onClose()">×</button>
        </header>

        <form [formGroup]="holdingForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Trading Symbol (e.g. RELIANCE)</label>
            <input type="text" formControlName="tradingSymbol" placeholder="RELIANCE">
          </div>
          
          <div class="form-group">
            <label>Quantity</label>
            <input type="number" formControlName="quantity" placeholder="0">
          </div>

          <div class="form-group">
            <label>Average Price (INR)</label>
            <input type="number" formControlName="averagePrice" placeholder="0.00">
          </div>

          <div class="error-msg" *ngIf="error">{{ error }}</div>

          <button type="submit" [disabled]="isLoading" class="submit-btn primary">
            {{ isLoading ? 'Adding...' : 'Add to Portfolio' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    @import '../../../styles.scss';
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.8);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      padding: 1.5rem;
    }
    .modal-content {
      width: 100%;
      max-width: 400px;
      padding: 2rem;
      border-radius: 20px;
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        h3 { margin: 0; font-size: 1.25rem; }
        .close-btn {
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
        }
      }
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      label { font-size: 0.85rem; color: rgba(245,245,245,0.6); }
      input {
        background: rgba(255,255,255,0.05);
        border: 1px solid var(--stroke);
        padding: 0.85rem;
        border-radius: 12px;
        color: white;
        &:focus { border-color: var(--accent); outline: none; }
      }
    }
    .submit-btn {
      width: 100%;
      padding: 1rem;
      border-radius: 12px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      &.primary { background: var(--accent); color: white; }
      &:disabled { opacity: 0.5; }
    }
    .error-msg { color: #f87171; font-size: 0.85rem; margin-bottom: 1rem; }
  `]
})
export class AddHoldingComponent {
  @Output() close = new EventEmitter<void>();
  @Output() added = new EventEmitter<void>();

  holdingForm: FormGroup;
  isLoading = false;
  error?: string;

  constructor(private fb: FormBuilder, private advisorService: AdvisorService) {
    this.holdingForm = this.fb.group({
      tradingSymbol: ['', Validators.required],
      quantity: [null, [Validators.required, Validators.min(1)]],
      averagePrice: [null, [Validators.required, Validators.min(0.01)]],
      isin: ['TBD'], // Placeholder as required by some models
      platform: ['MANUAL']
    });
  }

  onClose() { this.close.emit(); }

  onSubmit() {
    if (this.holdingForm.invalid) {
      this.error = 'Please check all fields.';
      return;
    }

    this.isLoading = true;
    this.error = undefined;
    
    // We'll reuse updateHoldings or similar if available, otherwise just use a generic call
    this.advisorService.addHolding(this.holdingForm.value).subscribe({
      next: () => {
        this.added.emit();
        this.onClose();
      },
      error: (err) => {
        this.error = 'Failed to add holding. Please try again.';
        this.isLoading = false;
      }
    });
  }
}
