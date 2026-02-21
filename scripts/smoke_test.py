#!/usr/bin/env python3
"""Basic smoke test for BeachDay static app."""

from http.server import SimpleHTTPRequestHandler
from socketserver import TCPServer
from threading import Thread
from urllib.request import urlopen

HOST = "127.0.0.1"
PORT = 4174

REQUIRED_ROUTES = {
    "/index.html": "BeachDay",
    "/app.js": "fetchSeaTemperature",
    "/styles.css": ".beach-card",
}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        return


def main() -> None:
    with TCPServer((HOST, PORT), QuietHandler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()

        try:
            for route, expected_text in REQUIRED_ROUTES.items():
                with urlopen(f"http://{HOST}:{PORT}{route}") as response:
                    body = response.read().decode("utf-8")
                    assert response.status == 200, f"Expected 200 for {route}, got {response.status}"
                    assert expected_text in body, (
                        f"Expected '{expected_text}' in {route}, but it was not found"
                    )
                    print(f"PASS {route}")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
