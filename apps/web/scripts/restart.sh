#!/bin/sh
# Rebuild and restart the verification server on :3100 (docker owns :3000).
cd "$(dirname "$0")/.."
[ -f /tmp/web3100.pid ] && kill "$(cat /tmp/web3100.pid)" 2>/dev/null; sleep 1
npx next build 2>&1 | grep -iE "error|failed" | head
nohup npx next start -p 3100 > /tmp/web3100.log 2>&1 &
echo $! > /tmp/web3100.pid; sleep 4
