import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8092/api"


def raw_call(path, payload=None, token=None, key=None):
    data = json.dumps(payload or {}).encode()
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


status, body = raw_call(
    "/collections/accounts/auth-with-password",
    {"identity": "client@example.test", "password": "QaTest123!"},
)
token = json.loads(body)["token"]
print("login:", status)

cases = [
    ("no token / no key", None, None),
    ("token / no key", token, None),
    ("token / bogus key", token, "qa-matrix-key-000000000000"),
    ("token / key = 'x'", token, "x"),
]

for name, tok, key in cases:
    s, b = raw_call("/api/sessions/register", {"sessionKey": "qa-matrix-key-000000000000"}, tok, key)
    print(f"{name:22s}", s, b[:120])

for name, tok, key in (("heartbeat no key", None, None), ("heartbeat bogus key", None, "qa-matrix-key-000000000000")):
    s, b = raw_call("/api/heartbeat", {"userId": "nope"}, tok, key)
    print(f"{name:22s}", s, b[:120])
