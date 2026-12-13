import os

from flask import Flask, render_template

app = Flask(__name__)


@app.after_request
def security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    response.headers["Content-Security-Policy"] = (
        "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'"
    )
    # Stage the stricter policy until the runtime Tailwind CDN is replaced and
    # actual browser measurements have been verified under this policy.
    response.headers["Content-Security-Policy-Report-Only"] = (
        "default-src 'none'; script-src 'self' https://cdn.tailwindcss.com "
        "https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data:; font-src 'self'; "
        "connect-src 'self' https://speed.cloudflare.com; "
        "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'"
    )
    return response


@app.get("/")
def index():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "3000")), debug=False)
