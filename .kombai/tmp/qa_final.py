import json
import urllib.error
import urllib.request
import uuid

BASE = "http://127.0.0.1:8090/api"
EMAIL = "qa.final@example.test"
PW = "QaTest123!"


def call(path, payload=None, token=None, key=None, method=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(
        BASE + path, data=data, method=method or ("POST" if data is not None else "GET")
    )
    if data is not None:
        req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", token)
    if key:
        req.add_header("X-Session-Key", key)
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read().decode()
            try:
                return resp.status, json.loads(raw)
            except ValueError:
                return resp.status, raw
    except urllib.error.HTTPError as err:
        raw = err.read().decode()
        try:
            return err.code, json.loads(raw)
        except ValueError:
            return err.code, raw


status, data = call(
    "/collections/accounts/records",
    {
        "email": EMAIL,
        "username": "qafinal",
        "password": PW,
        "passwordConfirm": PW,
        "phone_number": "+989000000099",
        "role": "03k7zzjwon",
    },
)
print("register:", status)

status, data = call(
    "/collections/accounts/auth-with-password", {"identity": EMAIL, "password": PW}
)
if status != 200:
    raise SystemExit(f"login failed: {status} {data}")

token = data["token"]
user_id = data["record"]["id"]
print("login:", status, "role:", data["record"]["role"])

# ---------------- sessions ----------------
key_a = "qa-final-a-" + uuid.uuid4().hex
key_b = "qa-final-b-" + uuid.uuid4().hex

for key in (key_a, key_b):
    status, body = call(
        "/api/sessions/register", {"sessionKey": key}, token=token, key=key
    )
    print("register session:", status, "" if status < 400 else body)

status, body = call("/api/sessions/list", {}, token=token, key=key_a)
items = body.get("items", []) if isinstance(body, dict) else []
print("list:", status, [(i["os"], i["browser"], i["is_current"]) for i in items])

others = [item for item in items if not item["is_current"]]
status, body = call(
    "/api/sessions/revoke", {"sessionId": others[0]["id"]}, token=token, key=key_a
)
print("revoke other device:", status, body)

status, body = call("/api/sessions/list", {}, token=token, key=key_b)
print("kicked device afterwards:", status, "" if status >= 400 else "STILL ALLOWED")

status, body = call("/api/sessions/list", {}, token=token, key=key_a)
print("surviving device afterwards:", status)

# ---------------- ticket conversation ----------------
status, ticket = call(
    "/collections/tickets/records",
    {
        "user": user_id,
        "subject": "QA live conversation",
        "message": "First message from the client",
        "status": "open",
        "priority": "low",
    },
    token=token,
)
print("create ticket:", status)
ticket_id = ticket["id"] if isinstance(ticket, dict) else None

status, message = call(
    "/collections/ticket_messages/records",
    {
        "ticket": ticket_id,
        "user": user_id,
        "author": user_id,
        "body": "Client follow-up",
    },
    token=token,
)
print("client reply:", status)

status, spoof = call(
    "/collections/ticket_messages/records",
    {
        "ticket": ticket_id,
        "user": user_id,
        "author": user_id,
        "body": "spoof",
        "from_staff": True,
    },
    token=token,
)
print("client claiming staff:", status, "" if status >= 400 else "ALLOWED (BAD)")

status, thread = call(
    f'/collections/ticket_messages/records?filter=(ticket="{ticket_id}")', token=token
)
print("thread:", status, "messages:", len(thread.get("items", [])))

# ---------------- sign out everywhere ----------------
status, body = call("/api/sessions/revoke-all", {}, token=token, key=key_a)
print("revoke all:", status, body)
status, body = call("/api/sessions/list", {}, token=token, key=key_a)
print("caller after revoke-all:", status)

print("\nTEST_USER_ID", user_id)
print("TEST_TICKET_ID", ticket_id)
