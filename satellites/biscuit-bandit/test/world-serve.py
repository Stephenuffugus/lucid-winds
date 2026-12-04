# Serve a folder the way a careless host might: .wasm as text/plain, .pck as
# application/octet-stream (the site has never held either). Used by test/world-load.mjs.
#   python3 -I test/world-serve.py <port> <folder>
import functools, http.server, sys
port, folder = int(sys.argv[1]), sys.argv[2]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map,
                          **{".wasm": "text/plain", ".pck": "application/octet-stream",
                             ".js": "text/javascript", ".webmanifest": "application/manifest+json"})
    def log_message(self, fmt, *a):
        sys.stderr.write("%s %s\n" % (self.command if hasattr(self, "command") else "", self.path))
http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=folder)).serve_forever()
