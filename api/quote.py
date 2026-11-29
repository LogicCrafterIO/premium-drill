import json
import logging
import math
import re
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit

import yfinance


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        ticker = parse_qs(urlsplit(self.path).query).get("ticker", [""])[0]
        if not re.fullmatch(r"[A-Z][A-Z0-9]*(?:[.-][A-Z0-9]+)?", ticker) or len(ticker) > 12:
            self.send_json(400, {"error": "Invalid ticker"})
            return

        try:
            history = yfinance.Ticker(ticker.replace(".", "-")).history(
                period="5d", interval="1m", auto_adjust=False, prepost=True,
                actions=False, timeout=5,
            )
            closes = history["Close"].dropna().sort_index()
            spot = float(closes.iloc[-1])
            if not math.isfinite(spot) or spot <= 0:
                raise ValueError("Invalid quote price")
            quote = {"spot": spot, "asOf": closes.index[-1].isoformat()}
        except Exception:
            logging.exception("Quote lookup failed for %s", ticker)
            self.send_json(503, {"error": "Quote unavailable"})
            return

        self.send_json(200, quote)

    def send_json(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)
