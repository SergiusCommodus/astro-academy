# Phase 11: merges content/expansion2/*.json (new lessons, days 31-90) and content/rubrics/group-*.json (rubrics for existing lessons). Idempotent.
import json, glob, os, re
def dump(p, o):
    json.dump(o, open(p, "w", encoding="utf-8", newline="\n"), indent=2, ensure_ascii=False); open(p, "a").write("\n")
SKIP = re.compile(r"\b(above|both|none of|all of)\b", re.I)
tracks = {}
for f in sorted(glob.glob("content/expansion2/*.json")):
    if os.path.basename(f).startswith("days-"): continue
    for tid, ls in json.load(open(f, encoding="utf-8")).items(): tracks.setdefault(tid, []).extend(ls)
rubrics = {}
for f in sorted(glob.glob("content/rubrics/group-*.json")):
    for tid, m in json.load(open(f, encoding="utf-8")).items(): rubrics.setdefault(tid, {}).update(m)
for p in sorted(glob.glob("content/tracks/*/track.json")):
    t = json.load(open(p, encoding="utf-8")); tid = t["id"]
    new = {l["id"]: l for l in tracks.get(tid, [])}
    kept = [l for l in t["lessons"] if l["id"] not in new]
    base = len(kept)
    for l in kept:
        r = rubrics.get(tid, {}).get(l["id"])
        if r and "rubric" not in l: l["rubric"] = r
    out = []
    for k, l in enumerate(new.values()):
        c = l["check"]; target = (base + k) % 3
        if c["answer"] != target and not any(SKIP.search(o) for o in c["options"]):
            o = c["options"]; o[c["answer"]], o[target] = o[target], o[c["answer"]]; c["answer"] = target
        out.append(l)
    t["lessons"] = kept + out; dump(p, t); print(tid, len(t["lessons"]), "lessons,", sum(1 for l in t["lessons"] if "rubric" in l), "with rubric")
for f in sorted(glob.glob("content/expansion2/days-*.json")):
    for d in json.load(open(f, encoding="utf-8")):
        p = f"content/days/day{d['day']:02d}.json"
        if not os.path.exists(p): dump(p, d)
print(len(glob.glob("content/days/day*.json")), "days")
