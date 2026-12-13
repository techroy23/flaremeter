# flaremeter

## What It Does
Network speed test web app using Cloudflare's edge network with animated gauges and history tracking.

## Tech Stack
- Python 3 + Flask / Gunicorn
- @cloudflare/speedtest (CDN)
- Tailwind CSS (CDN)
- Chart.js (history)
- D3.js (gauges + sparklines)

## Current Status
- Working: D3.js needle gauges with smooth animation
- Working: Auto-expand gauges based on speed
- Working: Live sparklines during test
- Working: History chart (Chart.js)
- Working: Dynamic unit labels (kbps/Mbps/Gbps)
- Working: Server info display (PoP, IP, ISP)
- Working: Privacy notice
- Working: Docker Compose + test-only CI

## Goals
- [ ] Add dark/light theme toggle
- [ ] Add share results feature
- [ ] Add ping/jitter history

## Project Structure
```
flaremeter/
├── app.py
├── Dockerfile
├── compose.yaml
├── requirements.txt
├── README.md
├── static/
│   ├── css/style.css
│   └── js/
│       ├── app.js
│       └── meta.js
└── templates/
    └── index.html
```

## Running
```bash
pip install -r requirements.txt
python app.py
```
Port: 3000 (local development binds to loopback; Docker uses Gunicorn).

## Docker
```bash
docker compose up -d --build
```

## Recent Changes
- Auto-expand gauges: starts at 100, grows to 200/300/500 etc
- Smooth gauge needle animation (600ms, cubic ease-out)
- Dynamic unit labels for all speed displays
- Docker Compose on port 3000, local builds and test-only CI
- Fixed: debug mode disabled in production (app.py)
- Fixed: race condition in meta.js server info fetch
- Fixed: localStorage error handling in app.js
- Fixed: removed undefined variable reference