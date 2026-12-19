"""Exercise the running demo over HTTP without exposing token values."""
import http.cookiejar
import json
import sys
import time
import urllib.error
import urllib.request

base = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8088").rstrip("/") + "/lab-api"
jar = http.cookiejar.CookieJar()
browser = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))


def call(path, method="GET", csrf=None):
    req = urllib.request.Request(base + path, method=method)
    if csrf:
        req.add_header(csrf["headerName"], csrf["token"])
    try:
        response = browser.open(req, timeout=5)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        raw = response.read()
        return response.status, response.headers, json.loads(raw) if raw else None


def expect(path, expected, method="GET", csrf=None):
    status, headers, body = call(path, method, csrf)
    assert status == expected, f"{method} {path}: expected {expected}, got {status}"
    assert "no-store" in headers.get("Cache-Control", ""), f"{path} can be cached"
    return headers, body


def csrf():
    return expect("/autoauth/csrf", 200)[1]


expect("/health", 200)
expect("/auth/protected", 401)
expect("/auth/sign-in", 403, "POST")
expect("/auth/refresh", 401, "POST", csrf())

for expected in [200, 200, 429]:
    headers, _ = expect("/limit", expected, "POST", csrf())
delay = int(headers["Retry-After"])
assert 1 <= delay <= 8
time.sleep(delay + 0.2)
expect("/limit", 200, "POST", csrf())
print("AutoLimit: 200, 200, 429 with Retry-After; recovered after the window", flush=True)

headers, _ = expect("/auth/sign-in", 200, "POST", csrf())
auth_cookies = [h for h in headers.get_all("Set-Cookie", []) if h.startswith("PORTFOLIO_LAB_")]
assert len(auth_cookies) == 2 and all("HttpOnly" in h and "SameSite=Strict" in h for h in auth_cookies)
expect("/auth/protected", 200)
expect("/auth/refresh", 200, "POST", csrf())
expect("/auth/protected", 200)
if "--wait-for-expiry" in sys.argv:
    time.sleep(62)
    expect("/auth/protected", 401)
    expect("/auth/refresh", 200, "POST", csrf())
    expect("/auth/protected", 200)
headers, _ = expect("/auth/sign-out", 204, "POST", csrf())
assert len([h for h in headers.get_all("Set-Cookie", []) if h.startswith("PORTFOLIO_LAB_") and "Max-Age=0" in h]) == 2
expect("/auth/protected", 401)
expect("/auth/refresh", 401, "POST", csrf())
print("AutoAuth: 401, CSRF enforcement, HttpOnly cookies, protected 200, refresh and sign-out", flush=True)
