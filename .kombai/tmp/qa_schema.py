import sqlite3

conn = sqlite3.connect(r".kombai\tmp\pbx\data.db")
for table in ("vpn_configs", "person", "subscriptions", "tickets"):
    print(f"[{table}]")
    print("   columns:", [r[1] for r in conn.execute(f"pragma table_info({table})").fetchall()])
    print("   rows:", conn.execute(f"select count(*) from {table}").fetchone())

print("\ncollections:", [r[0] for r in conn.execute("select name from _collections order by name").fetchall()])
conn.close()
