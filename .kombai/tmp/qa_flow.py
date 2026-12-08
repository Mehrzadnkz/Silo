import json
import urllib.error
import urllib.request
import uuid

BASE = "http://127.0.0.1:8092/api"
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
        body = err.read().decode()
        try:
            body = json.loads(body)
        except Exception:
            pass
        return err.code, body


def login(email):
    status, data = call(
        "/collections/accounts/auth-with-password",
        {"identity": email, "password": PW},
    )
    assert status == 200, (status, data)
    return data["token"], data["record"]


client_token, client = login("client@example.test")
staff_token, staff = login("staffer@example.test")
print("roles:", client["role"], "/", staff["role"])

# ---------------- ticket conversation ----------------
s, ticket = call(
    "/collections/tickets/records",
    {
        "user": client["id"],
        "subject": "QA conversation",
        "message": "First message from the client",
        "status": "open",
        "priority": "medium",
    },
    token=client_token,
)
print("client creates ticket:", s)
tid = ticket["id"]

s, _ = call(
    "/collections/ticket_messages/records",
    {
        "ticket": tid,
        "user": client["id"],
        "author": client["id"],
        "body": "Client follow-up",
        "from_staff": False,
    },
    token=client_token,
)
print("client reply:", s)

s, body = call(
    "/collections/ticket_messages/records",
    {
        "ticket": tid,
        "user": client["id"],
        "author": staff["id"],
        "body": "Staff answer",
        "from_staff": True,
    },
    token=staff_token,
)
print("staff reply:", s, "" if s < 400 else body)

s, msgs = call(
    f'/collections/ticket_messages/records?filter=(ticket="{tid}")&sort=created',
    token=client_token,
)
print("client reads thread:", s, "messages:", len(msgs.get("items", [])))

s, spoof = call(
    "/collections/ticket_messages/records",
    {
        "ticket": tid,
        "user": client["id"],
        "author": staff["id"],
        "body": "spoof",
        "from_staff": True,
    },
    token=client_token,
)
print("client spoofing staff author:", s)

# ---------------- sessions ----------------
key_a = "qa-key-a-" + uuid.uuid4().hex
key_b = "qa-key-b-" + uuid.uuid4().hex

for key in (key_a, key_b):
    s, data = call(
        "/api/sessions/register", {"sessionKey": key}, token=client_token, key=key
    )
    print("register session:", s, "" if s < 400 else data)

s, listing = call("/api/sessions/list", {}, token=client_token, key=key_a)
print(
    "list sessions:",
    s,
    [(item["os"], item["browser"], item["is_current"]) for item in listing.get("items", [])],
)

others = [item for item in listing["items"] if not item["is_current"]]
s, revoked = call(
    "/api/sessions/revoke", {"sessionId": others[0]["id"]}, token=client_token, key=key_a
)
print("revoke the other device:", s, revoked)

s, blocked = call("/api/sessions/list", {}, token=client_token, key=key_b)
print("kicked device afterwards:", s, "" if s >= 400 else "STILL ALLOWED")

s, alive = call("/api/sessions/list", {}, token=client_token, key=key_a)
print("surviving device afterwards:", s)

s, all_revoked = call("/api/sessions/revoke-all", {}, token=client_token, key=key_a)
print("revoke all:", s, all_revoked)
s, after = call("/api/sessions/list", {}, token=client_token, key=key_a)
print("caller after revoke-all:", s)
