"""Expose SpaceMouse motion reports to the portfolio on this computer only."""

import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from time import monotonic

import hid

HOST = "127.0.0.1"
PORT = 8765
ORIGINS = {
    "https://portfolio.magnus.engineering",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}
DEVICE_LOCK = Lock()


def open_space_mouse():
    for info in hid.enumerate():
        if (info["vendor_id"], info["usage_page"], info["usage"]) not in {
            (0x256F, 1, 8),  # 3Dconnexion
            (0x046D, 1, 8),  # Older Logitech models
        }:
            continue
        device = hid.device()
        try:
            device.open_path(info["path"])
        except OSError:
            continue
        return device
    return None


class BridgeHandler(BaseHTTPRequestHandler):
    def authorized_origin(self):
        origin = self.headers.get("Origin")
        if (
            self.path == "/spacemouse"
            and self.headers.get("Host") == f"{HOST}:{PORT}"
            and origin in ORIGINS
        ):
            return origin
        self.send_error(403)
        return None

    def do_OPTIONS(self):
        origin = self.authorized_origin()
        if origin is None:
            return
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "GET")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Vary", "Origin")
        self.end_headers()

    def do_GET(self):
        origin = self.authorized_origin()
        if origin is None:
            return
        if not DEVICE_LOCK.acquire(blocking=False):
            self.send_error(409, "SpaceMouse already connected")
            return

        device = None
        try:
            device = open_space_mouse()
            if device is None:
                self.send_error(503, "No SpaceMouse found or the device could not be opened")
                return
            self.connection.settimeout(3)
            self.send_response(200)
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(b": connected\n\n")
            last_message = monotonic()
            while True:
                report = device.read(65, 1000)
                if len(report) >= 7 and report[0] in (1, 2):
                    data = json.dumps(report, separators=(",", ":")).encode("ascii")
                    self.wfile.write(b"data: " + data + b"\n\n")
                    last_message = monotonic()
                elif monotonic() - last_message >= 1:
                    self.wfile.write(b": heartbeat\n\n")
                    last_message = monotonic()
        except OSError:
            # The browser closed the stream or the HID device was unplugged.
            pass
        finally:
            try:
                if device is not None:
                    device.close()
            finally:
                DEVICE_LOCK.release()


def main():
    try:
        with ThreadingHTTPServer((HOST, PORT), BridgeHandler) as server:
            print(f"SpaceMouse bridge running at http://{HOST}:{PORT}. Press Ctrl+C to stop.", flush=True)
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    except OSError as error:
        sys.exit(f"Could not start SpaceMouse bridge: {error}")


if __name__ == "__main__":
    main()
