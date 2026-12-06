#!/usr/bin/env python3
"""Metricool -> social/facebook.json + social/autopost.json (merged into signal.json by data.py).

Run by the Viral Signal refresh task. The task calls the Metricool connector and saves each RAW tool result
(the JSON text exactly as returned) into a scratch folder OUTSIDE this repo, then runs:

  python3 -I social/mc_build.py <scratch-dir>

Files it reads from <scratch-dir> (any missing file is skipped):
  fb-evo.json      getAnalyticsDataByMetrics brandId 8616056, last 28 days, metrics EVO (below), in that order
  fb-reels.json    same brand, last 90 days, metrics REELS (below), in that order
  fb-posts.json    same brand, last 90 days, metrics POSTS (below), in that order
  sched-<brandId>-*.json   getScheduledPosts results (several date chunks are fine), brands 8616056 (IBIZA)
                   and 7750692 (Daniel Cognitive Ai; checked ONLY for publishing health, never posted to for IBIZA)

Only IBIZA's own Facebook PAGE (Ibizadj, 1468989209635840) is readable. Personal profiles (Dan's "Bada Badda")
can't be connected to any tool: Facebook's API only exposes Pages. Posts shared from the profile to the page count.
"""
import json, os, sys, glob, datetime, re

EVO = ["FBEV17", "FBEV47", "FBEV48", "FBEV49", "FBEV21", "FBEV22", "FBEV33", "FBEV34", "FBEV03"]
REELS = ["FBRE02", "FBRE03", "FBRE05", "FBRE06", "FBRE04", "FBRE10", "FBRE11", "FBRE08", "FBRE07", "FBRE09", "FBRE13"]
POSTS = ["FBPO02", "FBPO04", "FBPO03", "FBPO06", "FBPO05", "FBPO07", "FBPO16", "FBPO12", "FBPO13", "FBPO08", "FBPO14", "FBPO10"]
PAGE = {"id": "1468989209635840", "name": "Ibizadj", "url": "https://www.facebook.com/1468989209635840"}
BRANDS = {"8616056": ("IBIZA", True), "7750692": ("Daniel Cognitive Ai", False)}
HERE = os.path.dirname(os.path.abspath(__file__))
NOW = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).replace(microsecond=0).isoformat() + "Z"


def load(p):
    try:
        j = json.load(open(p))
    except Exception:
        return None
    if isinstance(j, list) and j and isinstance(j[0], dict) and "text" in j[0]:  # saved MCP content block
        try:
            j = json.loads(j[0]["text"])
        except Exception:
            return None
    return j


def num(v):
    try:
        return float(v) if v not in (None, "", "null") else None
    except Exception:
        return None


def rows(path, cols):
    j = load(path)
    out = []
    for r in (j or {}).get("rows") or []:
        out.append({c: (r[i] if i < len(r) else None) for i, c in enumerate(cols)} | {"_tail": r[len(cols):]})
    return out


def iso(v):
    s = str(v or "")
    if re.fullmatch(r"\d{8}", s):
        return s[:4] + "-" + s[4:6] + "-" + s[6:]
    return s[:19] if s else None


def short(t, n=90):
    t = re.sub(r"\s+", " ", str(t or "")).strip()
    return t if len(t) <= n else t[: n - 1].rstrip() + "…"


def facebook(d):
    fb = {"page": PAGE, "via": "Metricool · IBIZA brand", "updated": NOW, "daily": [], "videos": [],
          "personal": {"name": "Bada Badda", "note": "Personal profiles can't be connected (Facebook only shares Page data). Share profile videos to the Ibizadj page and they count here."}}
    ev = rows(os.path.join(d, "fb-evo.json"), EVO)
    days = []
    for r in ev:
        day = iso(r["_tail"][0] if r["_tail"] else None)
        if not day:
            continue
        days.append([day, num(r["FBEV49"]), num(r["FBEV22"]), num(r["FBEV17"]), num(r["FBEV34"]), num(r["FBEV47"]), num(r["FBEV48"]), num(r["FBEV33"])])
    days.sort()
    fb["daily"] = [[x[0]] + [None if v is None else round(v) for v in x[1:5]] for x in days]
    S = lambda i, last=None: sum((x[i] or 0) for x in days[-last:] if last) if last else sum((x[i] or 0) for x in days)
    fol = [x[3] for x in days if x[3] is not None]
    fb["totals"] = {"days": len(days), "followers": round(fol[-1]) if fol else None,
                    "gained": round(S(5)), "lost": round(S(6)), "views": round(S(1)), "views7": round(S(1, 7)),
                    "reelViews": round(S(2)), "reelViews7": round(S(2, 7)), "interactions": round(S(4)), "content": round(S(7))}
    vids = []
    for r in rows(os.path.join(d, "fb-reels.json"), REELS):
        vids.append({"kind": "reel", "id": str(r["FBRE03"] or ""), "at": iso(r["FBRE02"]), "title": short(r["FBRE05"]), "url": r["FBRE06"],
                     "img": r["FBRE04"], "views": num(r["FBRE10"]), "reach": num(r["FBRE11"]), "likes": num(r["FBRE08"]),
                     "actions": num(r["FBRE07"]), "eng": num(r["FBRE09"]), "avgWatch": num(r["FBRE13"])})
    for r in rows(os.path.join(d, "fb-posts.json"), POSTS):
        t = str(r["FBPO07"] or "").lower()
        if "video" not in t and not num(r["FBPO16"]):
            continue  # Viral Signal tracks videos
        vids.append({"kind": "video", "id": str(r["FBPO04"] or ""), "at": iso(r["FBPO02"]), "title": short(r["FBPO03"]), "url": r["FBPO06"],
                     "img": r["FBPO05"], "views": num(r["FBPO16"]), "reach": num(r["FBPO12"]), "likes": num(r["FBPO13"]),
                     "comments": num(r["FBPO08"]), "shares": num(r["FBPO14"]), "eng": num(r["FBPO10"])})
    now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) - datetime.timedelta(hours=6)  # Metricool dates are America/Chicago
    for v in vids:
        for k in list(v):
            if isinstance(v[k], float):
                v[k] = round(v[k], 1) if k in ("eng", "avgWatch") else round(v[k])
        try:
            age = max(1 / 24, (now - datetime.datetime.fromisoformat(v["at"][:19])).total_seconds() / 86400)
        except Exception:
            age = None
        v["perDay"] = round((v.get("views") or 0) / age) if age else None
    vids.sort(key=lambda v: -(v.get("views") or 0))
    fb["videos"] = vids[:40]
    return fb


REASONS = [
    (r"account limit", "Metricool plan limit reached", "Upgrade Metricool (Starter has unlimited posts), or wait for the monthly reset"),
    (r"disconnected|session has been invalidated|access token", "Account disconnected", "Reconnect this network in Metricool > Brand settings > Connections"),
    (r"no facebook page", "Facebook page not connected", "Connect the Facebook page to this brand in Metricool"),
    (r"confirm your email", "Account email not confirmed", "Confirm the email on that social account"),
]


def reason(s):
    for rx, why, fix in REASONS:
        if re.search(rx, s or "", re.I):
            return why, fix
    return (short(s, 70) or "Failed"), ""


def autopost(d):
    out = {"checked": NOW, "brands": [], "failures": [], "next": []}
    nowc = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) - datetime.timedelta(hours=6)  # Metricool times are America/Chicago (UTC-6)
    for bid, (name, ibiza) in BRANDS.items():
        seen, posts = set(), []
        for p in sorted(glob.glob(os.path.join(d, "sched-%s-*.json" % bid))):
            for x in (load(p) or {}).get("data") or []:
                if x.get("id") in seen:
                    continue
                seen.add(x.get("id")); posts.append(x)
        if not posts and not glob.glob(os.path.join(d, "sched-%s-*.json" % bid)):
            continue
        b = {"id": bid, "name": name, "ibiza": ibiza, "published": 0, "failed": 0, "pending": 0, "drafts": 0, "nets": {}, "reasons": {}, "lastOk": None, "lastFail": None}
        for x in posts:
            at = (x.get("publicationDate") or {}).get("dateTime")
            if x.get("draft"):
                b["drafts"] += 1
                continue
            for pr in x.get("providers") or []:
                n, st = pr.get("network"), pr.get("status")
                nb = b["nets"].setdefault(n, {"published": 0, "failed": 0, "pending": 0})
                if st == "PUBLISHED":
                    b["published"] += 1; nb["published"] += 1; b["lastOk"] = max(b["lastOk"] or "", at or "")
                elif st == "ERROR":
                    why, fix = reason(pr.get("detailedStatus"))
                    b["failed"] += 1; nb["failed"] += 1; b["lastFail"] = max(b["lastFail"] or "", at or "")
                    r = b["reasons"].setdefault(why, {"why": why, "fix": fix, "n": 0, "last": ""}); r["n"] += 1; r["last"] = max(r["last"], at or "")
                    out["failures"].append({"at": at, "brand": name, "net": n, "why": why, "text": short(x.get("text"), 70)})
                else:
                    b["pending"] += 1; nb["pending"] += 1
                    out["next"].append({"at": at, "brand": name, "net": n, "text": short(x.get("text"), 70)})
        b["reasons"] = sorted(b["reasons"].values(), key=lambda r: (r["last"], r["n"]), reverse=True)
        # health: failing if the newest finished post failed
        b["status"] = "fail" if b["lastFail"] and (not b["lastOk"] or b["lastFail"] > b["lastOk"]) else ("ok" if b["lastOk"] else "idle")
        b["blocking"] = b["reasons"][0] if b["status"] == "fail" and b["reasons"] else None
        out["brands"].append(b)
    out["failures"] = sorted(out["failures"], key=lambda f: f["at"] or "", reverse=True)[:30]
    # one row per post time + brand for the queue
    q = {}
    for x in out["next"]:
        k = (x["at"], x["brand"], x["text"])
        q.setdefault(k, {"at": x["at"], "brand": x["brand"], "text": x["text"], "nets": []})["nets"].append(x["net"])
    out["next"] = sorted(q.values(), key=lambda x: x["at"] or "")[:20]
    out["pendingTotal"] = sum(b["pending"] for b in out["brands"])
    return out


if __name__ == "__main__":
    d = sys.argv[1] if len(sys.argv) > 1 else "/tmp/mc"
    fb = facebook(d)
    json.dump(fb, open(os.path.join(HERE, "facebook.json"), "w"), ensure_ascii=False, indent=1)
    ap = autopost(d)
    json.dump(ap, open(os.path.join(HERE, "autopost.json"), "w"), ensure_ascii=False, indent=1)
    print("facebook.json: %d days, %d videos, followers %s · autopost.json: %s" % (
        fb["totals"]["days"], len(fb["videos"]), fb["totals"]["followers"],
        ", ".join("%s %s (%d ok / %d failed / %d queued)" % (b["name"], b["status"], b["published"], b["failed"], b["pending"]) for b in ap["brands"])))
