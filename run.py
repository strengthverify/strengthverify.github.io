"""Run with Python 3.9+ from VS Code. No pip packages or API keys required."""
import argparse
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
PREVIEW_FORM = b"""
window.submitStrengthVerify = (event, report, translate) => {
  event.preventDefault()
  report(translate('Local preview: nothing was sent.', 'Lokale Vorschau: nichts gesendet.'))
}
"""


class Preview(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".mjs": "text/javascript",
                      ".css": "text/css", ".webmanifest": "application/manifest+json",
                      ".glb": "model/gltf-binary", ".wasm": "application/wasm"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy",
                         "connect-src 'self'; script-src 'self'; form-action 'none'")
        super().end_headers()

    def send_head(self):
        path = Path(self.translate_path(urlsplit(self.path).path)).resolve()
        if path == ROOT:
            path = ROOT / "index.html"
        if not path.is_relative_to(ROOT) or any(
            part.startswith(".") for part in path.relative_to(ROOT).parts
        ) or path.name in {"sw.js", "inbox.html", "inbox.js"} or not path.is_file():
            self.send_error(404)
            return None
        if path == ROOT / "contact.js":
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript")
            self.send_header("Content-Length", str(len(PREVIEW_FORM)))
            self.end_headers()
            return BytesIO(PREVIEW_FORM)
        return super().send_head()


def main():
    parser = argparse.ArgumentParser(description="Preview StrengthVerify locally")
    parser.add_argument("--port", type=int, default=8080, help="Use 0 for a free port")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    if not (ROOT / "index.html").exists():
        raise SystemExit("Keep run.py in the GitHub project folder next to index.html.")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port),
                                     lambda *a: Preview(*a, directory=str(ROOT)))
    except OSError as error:
        raise SystemExit(f"{error}. Try running with --port 0.") from error
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"StrengthVerify preview {url}  |  Ctrl+C to stop", flush=True)
        print("Local only. Inbox, analytics and live submissions are disabled.")
        if not args.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
