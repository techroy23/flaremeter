# flaremeter

A sleek network speed test web app powered by Cloudflare's edge network. Features animated D3.js gauges, live sparklines, and history tracking.

![Speed Test](https://img.shields.io/badge/speed-CF%20cdn-blue)
![Python](https://img.shields.io/badge/python-3.11+-green)
![Flask](https://img.shields.io/badge/flask-3.1.3-lightgrey)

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
| Backend | Python 3 + Flask / Gunicorn |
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
docker run -d --name speed --restart always -p 3000:3000 flaremeter
```

The local Python command is for development only and binds to loopback. Docker runs Gunicorn as an unprivileged user; set `PORT` and map the corresponding container port if needed. For a public deployment, terminate HTTPS at a trusted reverse proxy and configure HSTS there.

## Security & privacy

- Speed tests use the visitor's connection directly to Cloudflare, which receives IP information and completed measurement results. History stays in browser local storage. Hosting infrastructure and asset CDNs may receive ordinary connection information.
- Browser assets are version-pinned but still externally hosted. The script/style CSP is report-only while Tailwind's runtime CDN remains; the framing, base, form and object restrictions are enforced. A fully self-hosted frontend with integrity-verified assets is a follow-up.
- GHCR publishing uses the repository's short-lived `GITHUB_TOKEN` only after main-branch tests pass. If an existing package rejects publishing, grant this repository Actions access in its package settings.
- Run the checks with `python -m unittest discover -s tests` and `node --test tests/history.test.cjs`.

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