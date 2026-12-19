"""Exercise the running origin-guard profile with synthetic edge identities."""
import json
import os
import urllib.error
import urllib.request
from http.cookies import SimpleCookie

BASE = "http://127.0.0.1:8088/lab-api"


def call(path, method="GET", headers=None):
    request = urllib.request.Request(BASE + path, method=method, headers=headers or {})
    try:
        response = urllib.request.urlopen(request, timeout=5)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()


def edge(ip):
    return {"X-Portfolio-Origin": os.environ["LAB_ORIGIN_GUARD"], "X-Portfolio-Client": ip}


def csrf(ip):
    headers = edge(ip)
    status, response, payload = call("/autoauth/csrf", headers=headers)
    assert status == 200, status
    cookie = SimpleCookie()
    cookie.load(next(value for value in response.get_all("Set-Cookie") if value.startswith("XSRF-TOKEN=")))
    csrf_token = json.loads(payload)
    return headers | {
        "Cookie": "XSRF-TOKEN=" + cookie["XSRF-TOKEN"].value,
        csrf_token["headerName"]: csrf_token["token"],
    }


assert call("/health")[0] == 404
assert call("/health", headers=edge("192.0.2.10"))[0] == 200
visitor_a = csrf("192.0.2.10")
visitor_b = csrf("192.0.2.11")
sequence = [call("/limit", "POST", visitor_a)[0] for _ in range(3)]
assert sequence == [200, 200, 429], sequence
status = call("/limit", "POST", visitor_b)[0]
assert status == 200, status
status, headers, _ = call("/auth/sign-in", "POST", visitor_b)
assert status == 200, status
cookies = [v for v in headers.get_all("Set-Cookie") if v.startswith("PORTFOLIO_LAB_")]
assert len(cookies) == 2 and all("Secure" in v and "HttpOnly" in v for v in cookies)
print("Origin guard, independent per-IP limits, and Secure HttpOnly cookies passed.")
