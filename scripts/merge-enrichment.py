# Merges content/enrichment/group-*.json (why / example / explain) into each lesson in content/tracks/*/track.json. Idempotent.
import json, glob
enr = {}
for f in sorted(glob.glob("content/enrichment/group-*.json")):
    for tid, ls in json.load(open(f, encoding="utf-8")).items(): enr.setdefault(tid, {}).update(ls)
for tid, ls in enr.items():
    p = f"content/tracks/{tid}/track.json"; t = json.load(open(p, encoding="utf-8")); n = 0
    for l in t["lessons"]:
        e = ls.get(l["id"])
        if e:
            for k in ("why", "example", "explain"): l[k] = e[k]
            n += 1
    json.dump(t, open(p, "w", encoding="utf-8", newline="\n"), indent=2, ensure_ascii=False); open(p, "a").write("\n")
    print(tid, n, "/", len(t["lessons"]))
