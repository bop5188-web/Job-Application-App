# Launch27

Personal job HQ for **Brielle Picard** — Penn State B.S. Human-Centered Design & Development (Social Media Trends & Analytics), graduating **May 2027**.

A static web app you can host on **GitHub Pages** to:

- Browse **Summer 2027 internships**, **2027 new-grad roles**, and **dream companies**
- Prefer **Boston / Greater Boston**, with Apple, Google, Amazon, Meta, Microsoft, J&J, and more
- Track **Applied · Interview stages · Offer · Notes** (saved in your browser)
- Follow a **weekly application plan**
- **Export CSV + JSON backup** of your progress

Roles were matched to your resume: product/UX design, measurable digital growth (Sales Gauge), healthcare UX (Emerson Hospital), Figma, Google Analytics, SEO/social analytics, and front-end fundamentals.

## Quick start (local)

Open `index.html` in a browser, or from this folder:

```bash
python3 -m http.server 8080
```

Then visit [http://localhost:8080](http://localhost:8080).

## Host on GitHub Pages

1. Create a new GitHub repo (e.g. `launch27` or `job-tracker`).
2. Push this folder to the repo’s default branch (`main`).
3. On GitHub: **Settings → Pages → Build and deployment**.
4. Set **Source** to **Deploy from a branch**.
5. Branch: `main` / folder: `/ (root)` → Save.
6. Your app will be at `https://<username>.github.io/<repo>/`.

Optional: rename the repo to `<username>.github.io` to serve from the root domain.

## How to use

1. Start on **Summer 2027 Internships** — filter **Boston area only** and **High match**.
2. Click **Careers page**, apply, then check **Applied** and set the interview stage.
3. Use **Full Tracker** as your master spreadsheet view.
4. Check **Weekly Plan** for timing (peak push **Aug–Oct 2026**).
5. Click **Export CSV + backup** regularly so progress isn’t lost if you clear browser data.

## Fit labels

| Label | Meaning |
| --- | --- |
| High match | Strong overlap with your experience + often Boston |
| Strong | Very relevant role family / company |
| Good | Worth applying; solid growth path |
| Dream / stretch | Competitive (still apply) |

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell |
| `styles.css` | Design |
| `data.js` | Curated company / role list |
| `app.js` | Filters, tracker, export/import |
| `README.md` | This file |

## Disclaimer

Salary ranges and application windows are **estimates** from recent hiring cycles. Postings open/close on rolling timelines — always confirm on the official careers page.
