# CFS - Cloudflare Speedtest

A sleek, modern network speed test web application powered by Cloudflare's edge network. Built with Flask, D3.js, and Tailwind CSS.

## Features

- **Download/Upload Speed Testing** - Measures bandwidth using Cloudflare's global CDN
- **Latency & Jitter Monitoring** - Real-time network quality metrics
- **Animated D3.js Gauges** - Needle-style speedometers with smooth animations
- **Live Sparkline Charts** - Visual feedback during testing
- **History Tracking** - LocalStorage-powered test history with Chart.js visualization
- **Server Information** - Shows connected Cloudflare PoP (Point of Presence)

## Tech Stack

- Python 3 + Flask
- @cloudflare/speedtest (CDN)
- Tailwind CSS (CDN)
- Chart.js (history chart)
- D3.js (gauges + sparklines)

## Installation

```bash
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000

## Project Structure

```
cfs/
├── app.py              # Flask application
├── requirements.txt    # Python dependencies
├── static/
│   └── js/
│       ├── app.js      # Main speedtest logic
│       └── meta.js     # Server info fetcher
└── templates/
    └── index.html      # Speed test UI
```

## License

MIT