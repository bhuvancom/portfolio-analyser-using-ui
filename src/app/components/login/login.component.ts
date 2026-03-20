import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { APP_CONFIG } from '../../constants/app.config';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  registerForm: FormGroup;
  isLogin = true;
  isLoading = false;
  error?: string;
  readonly config = APP_CONFIG;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.error = undefined;
  }

  onSubmit() {
    if (this.isLoading) return;
    
    this.error = undefined;
    const form = this.isLogin ? this.loginForm : this.registerForm;
    
    if (form.invalid) {
      this.error = 'Please fill all fields correctly.';
      return;
    }

    this.isLoading = true;
    const action = this.isLogin 
      ? this.authService.login(form.value)
      : this.authService.register(form.value);

    action.subscribe({
      next: (res: any) => {
        if (res.success && res.data.token) {
          localStorage.setItem('token', res.data.token);
          this.authService.updateLoggedInStatus(true);
          this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Something went wrong. Please try again.';
        this.isLoading = false;
      }
    });
  }
}
