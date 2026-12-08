import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8092/api"
PASSWORD = "QaTest123!"


def post(path, payload):
    body = json.dumps(payload).encode()
    req = urllib.request.Request(BASE + path, data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode())
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode()


for name, phone in (("client", "+989000000021"), ("staffer", "+989000000022")):
    status, data = post(
        "/collections/accounts/records",
        {
            "email": f"{name}@example.test",
            "username": name,
            "password": PASSWORD,
            "passwordConfirm": PASSWORD,
            "phone_number": phone,
            "role": "03k7zzjwon",
        },
    )
    print(f"register {name}:", status, "" if status < 400 else data)
