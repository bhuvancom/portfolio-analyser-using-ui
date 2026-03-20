import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.scss']
})
export class ToastComponent implements OnInit, OnDestroy {
  toasts: (ToastMessage & { hovering: boolean; timeoutId?: any })[] = [];
  private subscription!: Subscription;

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.subscription = this.toastService.toasts$.subscribe(messages => {
      // Find new messages and start their timers
      const currentIds = this.toasts.map(t => t.id);
      
      messages.forEach(msg => {
        if (!currentIds.includes(msg.id)) {
          const newToast = { ...msg, hovering: false };
          this.toasts.push(newToast);
          this.startTimer(newToast);
        }
      });
      
      // Remove messages that were dismissed via service
      const newIds = messages.map(t => t.id);
      this.toasts = this.toasts.filter(t => newIds.includes(t.id));
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.toasts.forEach(t => {
      if (t.timeoutId) clearTimeout(t.timeoutId);
    });
  }

  startTimer(toast: typeof this.toasts[0]) {
    if (toast.timeoutId) clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => {
      if (!toast.hovering) {
        this.close(toast.id);
      }
    }, 5000); // Autoclose after 5s
  }

  onMouseEnter(toast: typeof this.toasts[0]) {
    toast.hovering = true;
    if (toast.timeoutId) clearTimeout(toast.timeoutId);
  }

  onMouseLeave(toast: typeof this.toasts[0]) {
    toast.hovering = false;
    this.startTimer(toast);
  }

  close(id: number) {
    // Optimistic removal for smoother UI interaction
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.toastService.remove(id);
  }
}
