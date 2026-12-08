import json
import sqlite3
import sys

db = sqlite3.connect(sys.argv[1])
cur = db.cursor()

cur.execute("select id, name, type, fields, listRule, viewRule, createRule, updateRule, deleteRule from _collections")
for cid, name, ctype, fields, lr, vr, cr, ur, dr in cur.fetchall():
    if name.startswith("_"):
        continue
    print("=" * 70)
    print(f"{name} ({ctype}) id={cid}")
    try:
        parsed = json.loads(fields)
    except Exception:
        parsed = []
    print("  fields:", [(f.get("name"), f.get("type")) for f in parsed])
    print("  list  :", lr)
    print("  view  :", vr)
    print("  create:", cr)
    print("  update:", ur)
    print("  delete:", dr)

print()
print("=" * 70)
cur.execute("select id, name, rank, full_access, is_founder, can_view_logs, module_permissions from roles")
for row in cur.fetchall():
    print(row)

print()
for table in ("person", "accounts", "vehicles", "emails", "social_media"):
    try:
        cur.execute(f"select count(*) from {table}")
        print(table, "rows:", cur.fetchone()[0])
    except Exception as exc:
        print(table, "missing:", exc)

try:
    cur.execute("select * from person limit 2")
    cols = [c[0] for c in cur.description]
    print("person cols:", cols)
except Exception as exc:
    print(exc)
