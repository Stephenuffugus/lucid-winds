#!/usr/bin/env python3
# Pull ONE member out of a zip that lives on a web server, using HTTP Range
# requests, so the 1.28 GB Godot template archive is never downloaded whole.
# Stdlib only. Usage: zip-range-get.py URL MEMBER OUTFILE
# zipfile checks the member's CRC32; the caller checks the pinned SHA-256.
import io, sys, zipfile, urllib.request

BLOCK = 8 * 1024 * 1024  # read ahead in 8 MB blocks: a 10 MB member is ~3 requests


class RangeFile(io.RawIOBase):
    def __init__(self, url):
        req = urllib.request.Request(url, method="HEAD")
        with urllib.request.urlopen(req, timeout=60) as r:
            self.size = int(r.headers["Content-Length"])
            self.url = r.geturl()  # the redirect target, so later reads skip a hop
        self.pos = 0
        self.buf_start = 0
        self.buf = b""
        self.requests = 0

    def readable(self):
        return True

    def seekable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, off, whence=0):
        if whence == 0:
            self.pos = off
        elif whence == 1:
            self.pos += off
        else:
            self.pos = self.size + off
        return self.pos

    def _fetch(self, start, end):
        req = urllib.request.Request(self.url, headers={"Range": "bytes=%d-%d" % (start, end)})
        with urllib.request.urlopen(req, timeout=180) as r:
            if r.status != 206:
                raise SystemExit("server ignored the Range header (status %d)" % r.status)
            self.requests += 1
            return r.read()

    def read(self, n=-1):
        if n is None or n < 0:
            n = self.size - self.pos
        if n == 0 or self.pos >= self.size:
            return b""
        end = min(self.size, self.pos + n)
        bs, be = self.buf_start, self.buf_start + len(self.buf)
        if not (bs <= self.pos and end <= be):
            fetch_end = min(self.size, max(end, self.pos + BLOCK)) - 1
            self.buf = self._fetch(self.pos, fetch_end)
            self.buf_start = self.pos
        off = self.pos - self.buf_start
        out = self.buf[off:off + (end - self.pos)]
        self.pos += len(out)
        return out


def main():
    url, member, outfile = sys.argv[1], sys.argv[2], sys.argv[3]
    rf = RangeFile(url)
    z = zipfile.ZipFile(rf)
    data = z.read(member)  # raises on a CRC mismatch
    with open(outfile, "wb") as f:
        f.write(data)
    print("zip-range-get: %s -> %s, %d bytes, %d range requests, archive %d bytes"
          % (member, outfile, len(data), rf.requests, rf.size))


if __name__ == "__main__":
    main()
