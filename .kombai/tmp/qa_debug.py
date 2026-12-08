import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8092/api"


def call(path, payload=None, token=None, key=None):
    data = json.dumps(payload).encode() if payload is not None else b"{}"
    req = urllib.request.Request(BASE + path, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", token)
    if key:
        req.add_header("X-Session-Key", key)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, resp.read().decode()
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode()


status, raw = call(
    "/collections/accounts/auth-with-password",
    {"identity": "client@example.test", "password": "QaTest123!"},
)
print("login:", status, raw[:200])
token = json.loads(raw)["token"]

status, raw = call("/api/sessions/register", {"sessionKey": "qa-debug-key-0123456789"}, token)
print("register:", status, raw)

status, raw = call("/api/sessions/list", {}, token, "qa-debug-key-0123456789")
print("list:", status, repr(raw))

status, raw = call("/api/sessions/revoke-all", {}, token, "qa-debug-key-0123456789")
print("revoke-all:", status, repr(raw))
