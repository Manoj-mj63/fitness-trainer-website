# FitConnect — Fitness Trainer Booking Website

A responsive frontend capstone project for a fitness trainer booking platform.

## Features
- Browse certified trainers with specialties, ratings, and availability
- Book sessions through a modal booking form (date + time slot + validation)
- Filterable workout plan library (All / Beginner / Advanced)
- Sticky, mobile-responsive navigation with hamburger menu and scroll-spy active links
- Mobile-first responsive design (1 column → 2 columns → 3 columns)
- Ambient "session clock" signature element on the hero

## Tech Stack
- HTML5
- CSS3 (Flexbox + Grid, custom properties, CSS animations)
- Vanilla JavaScript (ES6+)

## Project Structure
```
fitness-trainer-website/
├── index.html
├── styles/
│   ├── main.css
│   └── utilities.css
├── scripts/
│   └── app.js
├── images/
└── README.md
```

## Running Locally
Just open `index.html` in a browser — no build step required.

For a local server (recommended for consistent relative paths):
```bash
npx serve .
# or
python3 -m http.server 8000
```

## Deployment
### GitHub Pages
1. Push this folder to a GitHub repository
2. Repository Settings → Pages → set source to the main branch
3. Visit `https://[your-username].github.io/fitness-trainer-website`

### Vercel
1. Import the repository at vercel.com
2. Framework preset: "Other" (static site)
3. Deploy — no build command needed

## Notes
Trainer photos are represented with generated initials/avatars rather than
stock photography — swap in real photos under `images/` and update the
`TRAINERS` array in `scripts/app.js` when going live.
