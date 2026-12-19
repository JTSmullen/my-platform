# Portfolio library lab

A separate, stateless Spring Boot 4.1 / Java 21 app uses Maven Central releases
`io.github.autosprings:autolimit:1.0.0` and `io.github.autosprings:autoauth:1.0.1`.
It has no database, real accounts, signup, or connection to other projects. JWTs
are private to these demo routes. No role or identity is chosen by the visitor.
Demo refresh credentials are reusable until expiry; sign-out deletes cookies,
not tokens that were already copied.

## Run locally

In `backend`, run `mvn package`. Generate a disposable local PKCS#8 key outside
the repo with `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out PATH`.
Run `LAB_JWT_KEY=file:/ABSOLUTE/PATH LAB_SECURE_COOKIES=false java -jar target/portfolio-lab.jar`.
In `frontend`, run `npm ci && npm run dev` and use the Vite URL. Vite forwards
`/lab-api` to the loopback-only application on port 8088. For an HTTP smoke
test from `backend`, run
`python3 test/smoke.py http://127.0.0.1:5173 --wait-for-expiry` against the
Vite proxy (use its displayed port and a fresh API instance).

## OCI preview deployment

Use an authorized VM and verify free memory, CPU, space, and port availability
first. Do not reuse another app’s identity, database, keys, ports or Compose
project. No public port is needed for the container. On a shared VM, stop if
hosting policy or capacity is unclear.

1. Generate a dedicated RSA PKCS#8 key and a separate random origin guard for
   the demo. Keep both outside Git and accessible only to the deployment user
   and intended service. The container UID 10001 needs read access to the key.
   Set `LAB_JWT_KEY_FILE` to its absolute host path and `LAB_ORIGIN_GUARD` to
   the dedicated secret in a permission-restricted deployment environment.
2. Run `docker compose up -d --build` from this directory. This project is
   capped at 384 MB and 0.5 CPU; it listens only on host loopback port 18088
   (overridable using `LAB_HOST_PORT`).
3. Add an independent HTTPS origin hostname to the VM’s existing approved ingress
   and route only that hostname to `127.0.0.1:18088` if the ingress runs on the host.
   If ingress is itself containerized, verify its configuration and set up a
   separate private reachability path; do not expose the demo port or attach
   the lab to another app’s database network. Direct unauthenticated origin
   requests return 404. Never reuse or modify an existing app’s routes.
4. On the portfolio’s Cloudflare Worker, set `LAB_ORIGIN` to that HTTPS origin
   and `LAB_ORIGIN_GUARD` as a Worker secret to the same dedicated value. Keep
   these out of source and logs. Same-origin browser requests go through the
   Worker, which authenticates to the VM and provides the trusted client IP.
   Avoid a CDN cache rule on `/lab-api/*`.
5. Verify the preview before publishing: click three times for 200, 200, 429
   and `Retry-After`, wait until the window resets, try protected access
   signed out, sign in, wait a minute, refresh, sign out. Leave the live
   portfolio and any unrelated workloads unchanged unless separately approved.

Rollback: remove the demo origin from the Worker, remove just the lab ingress
hostname, and run `docker compose down` in this project.
