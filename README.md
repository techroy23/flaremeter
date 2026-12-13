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

## Docker Compose

```bash
git clone https://github.com/techroy23/flaremeter.git
cd flaremeter
docker compose up -d --build
```

Open http://localhost:3000 (or your server's address on port 3000). The image is built locally; no GHCR image or registry credentials are required. The service uses Docker's built-in `bridge` network rather than creating a Compose project network. To change the host port, set `FLAREMETER_PORT` in a local `.env` file.

To update:

```bash
git pull
docker compose up -d --build
```

To view logs or stop the service:

```bash
docker compose logs -f
docker compose down
```

The local Python command is for development only and binds to loopback. Docker Compose runs Gunicorn as an unprivileged user on container port 3000. For a public deployment, terminate HTTPS at a trusted reverse proxy and configure HSTS there.

## Security & privacy

- Speed tests use the visitor's connection directly to Cloudflare, which receives IP information and completed measurement results. History stays in browser local storage. Hosting infrastructure and asset CDNs may receive ordinary connection information.
- Browser assets are version-pinned but still externally hosted. The script/style CSP is report-only while Tailwind's runtime CDN remains; the framing, base, form and object restrictions are enforced. A fully self-hosted frontend with integrity-verified assets is a follow-up.
- GitHub Actions runs tests and builds the Compose service locally on the runner; it never publishes an image.
- Run the checks with `python -m unittest discover -s tests` and `node --test tests/history.test.cjs`.

## Project Structure

```
flaremeter/
├── app.py                    # Flask app (port 3000)
├── Dockerfile                # Container config
├── compose.yaml              # Local deployment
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