#!/usr/bin/env bash
# Only forces continuation while actionable work remains. An unchecked item
# tagged "(needs George)" does not count, so the lane can stop cleanly once
# everything left genuinely requires him, instead of looping forever.
remaining=$(grep -E '^- \[ \]' ops/QUEUE.md 2>/dev/null | grep -v '(needs George)' | wc -l | tr -d ' ')
if [ "$remaining" -gt 0 ]; then
  echo "{\"decision\": \"block\", \"reason\": \"$remaining actionable items remain in ops/QUEUE.md. Continue with the next one.\"}"
  exit 0
fi
exit 0
