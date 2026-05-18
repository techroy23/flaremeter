# flaremeter

A sleek network speed test web app powered by Cloudflare's edge network. Features animated D3.js gauges, live sparklines, and history tracking.

![Speed Test](https://img.shields.io/badge/speed-CF%20cdn-blue)
![Python](https://img.shields.io/badge/python-3.11+-green)
![Flask](https://img.shields.io/badge/flask-2.0+-lightgrey)

## Features

- **Download/Upload Speed** - Measures bandwidth via Cloudflare's global CDN
- **Latency & Jitter** - Real-time network quality metrics
- **Animated Gauges** - Smooth needle-style speedometers with car-like feel
- **Live Sparklines** - Visual feedback during testing
- **History Tracking** - LocalStorage + Chart.js visualization
- **Server Info** - Shows CF PoP, client IP, and ISP

## Tech Stack

| Component | Tech |
|-----------|------|
| Backend | Python 3 + Flask |
| Speed Test | @cloudflare/speedtest |
| Styling | Tailwind CSS (CDN) |
| History Chart | Chart.js |
| Gauges | D3.js |

## Quick Start

```bash
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:3000

## Docker

```bash
docker build -t flaremeter .
docker run -d --name speed --restart always -p 3000:3000 ghcr.io/techroy23/flaremeter
```

## Project Structure

```
flaremeter/
├── app.py                    # Flask app (port 3000)
├── Dockerfile                # Container config
├── requirements.txt          # Python deps
├── static/
│   ├── css/style.css
│   └── js/
│       ├── app.js            # Speed test logic
│       └── meta.js           # Server info fetcher
└── templates/
    └── index.html            # UI
```

## License

MIT