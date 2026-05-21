# FarmSense — Frontend Dashboard

Clean, bilingual (Arabic/English) farm monitoring dashboard.  
Built with plain HTML, CSS, and JavaScript — no build tools, no dependencies to install.

---

## Running locally

Just open `index.html` in any browser. That's it.  
No server needed for the demo.

---

## Deploying to GitHub Pages (free hosting)

1. Push this folder to a GitHub repo
2. Go to repo Settings → Pages
3. Set source to `main` branch, root `/`
4. Your live URL: `https://yourusername.github.io/farmsense`

---

## Deploying to Netlify (recommended — instant)

1. Go to netlify.com → "Add new site" → "Deploy manually"
2. Drag and drop this entire folder
3. Done — live URL in seconds, e.g. `https://farmsense.netlify.app`

---

## File structure

```
farmsense/
├── index.html        Main dashboard
├── css/
│   └── styles.css    All styling
├── js/
│   └── app.js        Data, logic, rendering
└── README.md
```

---

## What's simulated vs real

| Feature | Now (demo) | When sensors arrive |
|---|---|---|
| Soil moisture / temp / NPK | Simulated in app.js | Replace with API fetch from backend |
| AI recommendations | Hardcoded per zone | Anthropic API call with real sensor data |
| Disease alerts | Static list | Camera + AI model pipeline |
| "Refresh data" button | Randomizes values | Pulls live sensor reading |

The frontend structure doesn't change — only the data source switches.
