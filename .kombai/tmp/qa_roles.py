import sqlite3

conn = sqlite3.connect(r".kombai\tmp\pbx\data.db")
conn.execute("update accounts set role = '03k7zzjwon' where username = 'client'")
conn.execute("update accounts set role = '2qwkg9posb' where username = 'staffer'")
conn.commit()
print(conn.execute("select username, role from accounts where username in ('client','staffer')").fetchall())
conn.close()
