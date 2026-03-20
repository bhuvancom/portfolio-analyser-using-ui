# Vantage AI Advisor - Frontend (Angular) 🎨✨

Welcome to the frontend of **Vantage AI Advisor**! This is the "face" of our application. It's built with **Angular**, a powerful framework for creating modern websites.

---

## 🏗️ How it's Built

### 1. Angular: The Lego Set 🧱
**What is it?** Angular is a framework from Google. It lets us build a website using "Components" (like Lego bricks).
- **Components:** Each part of the screen—the sidebar, the stock card, the login form—is its own independent component.
- **HTML + CSS + TS:** Every component has:
  - `.html`: The structure (what labels and buttons are there).
  - `.scss`: The style (what colors and animations we use).
  - `.ts`: The logic (what happens when you click a button).

### 2. Services: The Data Fetchers 📡
**What is it?** In Angular, we use "Services" (like `AdvisorService`) to talk to the backend.
- Instead of every component trying to talk to the database themselves, they all ask the **Service** to do it. This keeps our code clean!

### 3. RxJS & BehaviorSubject: The App's Memory 🧠
**Problem:** Usually, when you move from page to page, the website "forgets" what it just saw and has to ask the backend again. This makes it look jumpy.
**Solution:** We use `BehaviorSubject` (from a library called RxJS). It's like a small notebook inside the browser.
- When we fetch your stocks, we write them in the notebook.
- When you go back to the Home page, Angular checks the notebook first. If the data is there, it shows it **instantly** without waiting for the server!

### 4. Chart.js: The Artist 📊
This library takes raw numbers (like stock prices) and draws the beautiful bar charts you see in the analysis reports.

---

## 📂 Project Walkthrough

- `src/app/components/`: This is where all the "bricks" are stored.
  - `home/`: The main dashboard.
  - `analysis-detail/`: The deep-dive report view.
- `src/app/services/`: The logic for talking to the backend.
- `src/styles.scss`: The global "Brand Identity". This is where we define our **Emerald/Teal** colors and neon gradients.

---

## 🛠️ Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Dev Server**
   ```bash
   npm start
   ```
   The app will run at `http://localhost:4200`.

3. **Connect to Backend**
   Ensure your backend (Vantage AI Backend) is running on port 3000. The frontend is pre-configured to look for it there.

---

## 💡 Pro Tips for Beginners
- Check out `src/app/services/advisor.service.ts` to see how we use **Observables**. It's the "secret sauce" of modern Angular apps!
- Look at `home.component.scss` to see how we use modern CSS features like **Glassmorphism** (semi-transparent blurred backgrounds).

---

> [!NOTE]
> **Vantage AI** is designed to be **Mobile-First**. This means we built it to look great on a phone first, and then added extra space for laptops. Try resizing your browser to see it adapt!
