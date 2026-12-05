#!/usr/bin/env bash
# Serve the web export on port 8955. start | stop | status. Pid kept in scratch.
# Start it OUTSIDE the browser lock (a server started inside a flock keeps the lock).
set -u
SCR="${BB_SCRATCH:-${BISCUIT_SCRATCH:-/tmp/biscuit-scratch}}"
PORT="${BB_PORT:-8955}"
PID="$SCR/serve.pid"
case "${1:-start}" in
  start)
    if [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; then echo "serve: already running, pid $(cat "$PID")"; exit 0; fi
    python3 -I -m http.server "$PORT" --bind 127.0.0.1 --directory "$SCR/web" >"$SCR/serve.log" 2>&1 &
    echo $! > "$PID"; sleep 0.8
    # a start that cannot bind (another server holds the port) must fail, not print a pid (5 Dec)
    if ! kill -0 "$(cat "$PID")" 2>/dev/null; then rm -f "$PID"; echo "serve: could NOT start on $PORT (in use?): $(tail -1 "$SCR/serve.log")" >&2; exit 1; fi
    echo "serve: http://127.0.0.1:$PORT/ pid $(cat "$PID") ($SCR/web)";;
  stop)
    [ -f "$PID" ] && kill "$(cat "$PID")" 2>/dev/null; rm -f "$PID"; echo "serve: stopped";;
  status)
    [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null && echo "running $(cat "$PID")" || echo "not running";;
esac
