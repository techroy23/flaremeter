# CFS - Cloudflare Speedtest

## Description
Flask-based speedtest UI powered by Cloudflare's speedtest library with D3.js visualizations.

## Tech Stack
- Python 3 + Flask
- @cloudflare/speedtest (via Skypack CDN)
- Tailwind CSS (via CDN)
- Chart.js (history chart)
- D3.js (gauges + sparklines)
- localStorage for history

## Current Status
- Working: D3.js needle-style speedometer gauges
- Working: Live sparkline charts showing latency/jitter min/max
- Working: Speed history line chart (Chart.js)
- Working: Results sidebar with recent tests
- Working: Clear history button
- Working: Server info display with /meta endpoint

## Goals
- Add more gauge styling (gradients, glow effects)
- Polish animations

## Project Structure
```
cfs/
├── app.py
├── requirements.txt
├── README.md
├── static/
│   └── js/
│       ├── app.js      # Main speedtest logic
│       └── meta.js     # Server info (PoP) fetcher
└── templates/
    └── index.html
```

## Running
```bash
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000

## Recent Changes
- Refactored JS into separate files: app.js + meta.js
- Added server info display (Colo IATA + city) on page load
- Fixed module/script loading order for SpeedTest library