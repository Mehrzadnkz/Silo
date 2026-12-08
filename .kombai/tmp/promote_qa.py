"""Promote the temporary QA account inside the throwaway database copy."""
import sqlite3

db = sqlite3.connect(".kombai/tmp/pbqa/pb_data/data.db", timeout=20)
db.execute(
    "update accounts set role = '2qwkg9posb', verified = 1, status = 1 "
    "where email = 'qa.ui@example.test'"
)
db.commit()
print(
    list(
        db.execute(
            "select email, role, verified from accounts "
            "where email = 'qa.ui@example.test'"
        )
    )
)
