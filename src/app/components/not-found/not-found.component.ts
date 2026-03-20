import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { APP_CONFIG } from '../../constants/app.config';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="not-found-container">
      <div class="glass-box">
        <div class="error-code">404</div>
        <h1>Lost in the Market?</h1>
        <p>The page you are looking for has been delisted or moved to another exchange.</p>
        <button class="action-btn primary" routerLink="/home">Back to Dashboard</button>
      </div>
    </div>
  `,
  styles: [`
    @import '../../../styles.scss';
    .not-found-container {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      background: var(--bg);
      text-align: center;
    }
    .glass-box {
      background: var(--panel);
      backdrop-filter: blur(20px);
      border: 1px solid var(--stroke);
      padding: 4rem 2rem;
      border-radius: 24px;
      max-width: 500px;
      width: 100%;
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    }
    .error-code {
      font-size: 6rem;
      font-weight: 800;
      color: var(--accent);
      line-height: 1;
      margin-bottom: 1rem;
      opacity: 0.8;
    }
    h1 { font-size: 2rem; margin-bottom: 1rem; }
    p { color: rgba(245, 245, 245, 0.6); margin-bottom: 2.5rem; }
    .action-btn {
      padding: 1rem 2.5rem;
      border-radius: 99px;
      border: none;
      font-weight: 600;
      background: var(--accent);
      color: white;
      cursor: pointer;
      transition: all 0.2s ease;
      &:hover { transform: scale(1.05); }
    }
  `]
})
export class NotFoundComponent {}
