import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from api.quote import handler as QuoteHandler


class LocalHandler(SimpleHTTPRequestHandler):
    send_json = QuoteHandler.send_json

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=Path(__file__).with_name("dist"), **kwargs)

    def do_GET(self):
        if urlsplit(self.path).path == "/api/quote":
            QuoteHandler.do_GET(self)
        else:
            super().do_GET()


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8080"))
    with ThreadingHTTPServer((host, port), LocalHandler) as server:
        print(f"Serving at http://{host}:{port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
