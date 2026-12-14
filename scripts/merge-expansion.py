# Phase 10: merges content/expansion/*.json into the tracks and writes new daily days. Idempotent (skips ids/days already present).
import json, glob, os
def dump(p, o):
    json.dump(o, open(p, "w", encoding="utf-8", newline="\n"), indent=2, ensure_ascii=False); open(p, "a").write("\n")
tracks = {}
for f in sorted(glob.glob("content/expansion/*.json")):
    if os.path.basename(f).startswith("days-"): continue
    for tid, ls in json.load(open(f, encoding="utf-8")).items(): tracks.setdefault(tid, []).extend(ls)
import re
SKIP = re.compile(r"\b(above|both|none of|all of)\b", re.I)
for tid, ls in tracks.items():
    p = f"content/tracks/{tid}/track.json"; t = json.load(open(p, encoding="utf-8"))
    new_ids = [l["id"] for l in ls]; by_id = {l["id"]: l for l in ls}
    # keep existing (approved) lessons untouched, replace previously merged expansion lessons by id, append the rest
    kept = [l for l in t["lessons"] if l["id"] not in by_id]
    seen = set(); out = []
    for i in new_ids:
        if i in seen: continue
        seen.add(i); out.append(by_id[i])
    # rebalance correct-answer positions across the new lessons (swap two options; skip options that refer to each other)
    for k, l in enumerate(out):
        c = l["check"]; target = k % 3
        if c["answer"] != target and not any(SKIP.search(o) for o in c["options"]):
            o = c["options"]; o[c["answer"]], o[target] = o[target], o[c["answer"]]; c["answer"] = target
    t["lessons"] = kept + out; dump(p, t); print(tid, "+", len(out), "=", len(t["lessons"]))
for f in sorted(glob.glob("content/expansion/days-*.json")):
    for d in json.load(open(f, encoding="utf-8")):
        p = f"content/days/day{d['day']:02d}.json"
        if not os.path.exists(p): dump(p, d); print("wrote", p)
