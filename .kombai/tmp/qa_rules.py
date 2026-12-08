import sqlite3
import sys

path = sys.argv[1] if len(sys.argv) > 1 else r".kombai\tmp\pbv\data.db"
conn = sqlite3.connect(path)

print("collections:", [r[0] for r in conn.execute("select name from _collections order by name")])
print("last migrations:", [r[0] for r in conn.execute("select file from _migrations order by file desc limit 5")])
print()

for name, list_rule, view_rule, create_rule, update_rule, delete_rule in conn.execute(
    "select name, listRule, viewRule, createRule, updateRule, deleteRule "
    "from _collections where name in ('ticket_messages','sessions','tickets','vpn_configs','accounts','person','subscriptions')"
):
    print(f"[{name}]")
    print("   list  :", list_rule)
    print("   view  :", view_rule)
    print("   create:", create_rule)
    print("   update:", update_rule)
    print("   delete:", delete_rule)

conn.close()
