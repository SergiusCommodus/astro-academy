#!/usr/bin/env bash
remaining=$(grep -c '^- \[ \]' ops/QUEUE.md 2>/dev/null || echo 0)
if [ "$remaining" -gt 0 ]; then
  echo "{\"decision\": \"block\", \"reason\": \"$remaining items remain in ops/QUEUE.md. Continue with the next unchecked item.\"}"
  exit 0
fi
exit 0
