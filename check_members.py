"""Checks the Team Availability API. Run: python check_members.py"""
import json
import sys
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:5000"
if "--base" in sys.argv:
    BASE = sys.argv[sys.argv.index("--base") + 1].rstrip("/")

passed = failed = tips = 0


def call(method, path, body=None, raw=None):
    data, headers = None, {}
    if raw is not None:
        data, headers = raw.encode(), {"Content-Type": "application/json"}
    elif body is not None:
        data, headers = json.dumps(body).encode(), {"Content-Type": "application/json"}
    req = urllib.request.Request(BASE + path, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            status, payload = response.status, response.read().decode()
    except urllib.error.HTTPError as error:
        status, payload = error.code, error.read().decode()
    except (urllib.error.URLError, OSError) as error:
        print(f"Cannot reach {BASE}: {error}")
        sys.exit(2)
    try:
        return status, json.loads(payload)
    except ValueError:
        return status, None


def check(label, ok, detail=""):
    global passed, failed
    passed += bool(ok)
    failed += not bool(ok)
    print(("PASS " if ok else "FAIL ") + label + (f" — {detail}" if detail and not ok else ""))


def main():
    status, members = call("GET", "/members")
    check("GET /members returns 200 and a list", status == 200 and isinstance(members, list))
    if not isinstance(members, list) or not members:
        raise SystemExit("No members returned; remaining checks skipped.")
    check("There are 5–8 members", 5 <= len(members) <= 8)
    check("Every member has required fields", all({"id", "name", "role", "available"} <= set(m) for m in members))
    check("Availability values are booleans", all(isinstance(m["available"], bool) for m in members))
    member = members[0]
    original = member["available"]
    status, updated = call("PATCH", f"/members/{member['id']}", {"available": not original})
    check("PATCH returns 200", status == 200)
    status, current = call("GET", "/members")
    saved = next((m["available"] for m in current if m["id"] == member["id"]), None)
    check("Update persists after GET", saved is (not original))
    for label, body in [("string value", {"available": "yes"}), ("integer value", {"available": 1}), ("missing field", {}), ("null value", {"available": None})]:
        status, _ = call("PATCH", f"/members/{member['id']}", body)
        check(f"Rejects {label} with 400", status == 400)
    status, _ = call("PATCH", f"/members/{member['id']}", raw="not JSON")
    check("Rejects malformed JSON with 400", status == 400)
    status, _ = call("PATCH", "/members/999999", {"available": True})
    check("Unknown member returns 404", status == 404)
    status, _ = call("PATCH", f"/members/{member['id']}", {"available": original})
    check("Restores original value", status == 200)
    print(f"\n{passed} passed, {failed} failed")
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
