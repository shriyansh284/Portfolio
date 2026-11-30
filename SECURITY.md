# Security audit

Audited 30 November 2026 against the production build (`next build` + `next start`), with live HTTP
probes and a real Chrome session. Re-run the checks in "How to re-verify" after any change.

## What this site is (and why that matters)

A statically generated portfolio. Every route is prerendered HTML. There is **no database, no user
accounts, no passwords, no admin area, no server API routes, no server actions and no secret keys**.
Most "hack" vectors (SQL injection, broken auth, privilege escalation, credential theft) have nothing
to attack. Adding login, a database or an API "for security" would create that attack surface, so
none was added.

## Results

| Area | Result | Evidence |
|---|---|---|
| API keys and secrets | None in the codebase | Secret-pattern scan of `src`, `scripts`, `public` and configs: no matches |
| Environment variables | Only two, both public by design | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FORM_ENDPOINT` (form endpoints such as Formspree IDs are meant to be public). No `.env` files present |
| Admin routes | None exist | `/admin`, `/wp-admin`, `/api` all return 404 |
| Authentication and access control | Not applicable | Everything served is public by intent; nothing private is reachable (see exposed files) |
| Database access and password hashing | Not applicable | No database, no stored credentials |
| API endpoints and rate limiting | No server endpoints | The contact form posts straight to an optional third-party form service, which enforces its own rate limits. Client side: honeypot, minimum fill time, 30-second cool-down |
| Form sanitising | Done | Length caps in markup and validation (name 100, email 254, message 5,000); control characters stripped (newlines too in single-line fields, so nothing can be injected into the mailto subject); the endpoint is used only if it is a valid `https` URL; 10-second timeout; `credentials: "omit"` |
| XSS | Defended in depth | React escapes all rendered text; the only inline scripts are two build-time constants (apply the saved light theme before paint; skip the loader on repeat visits) and JSON-LD built from static content and escaped (`<`, `>`, `&`, U+2028/9) by `safeJsonForScript`; strict CSP (below) |
| Security headers | Set on every route | CSP, HSTS (2 years, subdomains), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment, USB, serial, Bluetooth and topics all off) |
| Content Security Policy | Same-origin only | `default-src 'self'`, no third-party scripts, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `upgrade-insecure-requests`. Zero violations across every section, the 3D hero, the dashboards, the AI Lab and the case-study modal |
| Production settings | Hardened | `poweredByHeader: false`, `productionBrowserSourceMaps: false` (no `.map` files in the browser bundle), no `console.*` calls in source, React dev checks only in `next dev` |
| Debug mode | Off | Production build; nothing debug-only ships |
| Dependencies | 0 known vulnerabilities | `npm audit`: 0 info/low/moderate/high/critical. All runtime packages on their latest versions. TypeScript 5.9, ESLint 9 and `@types/node` 22 are pinned on purpose: Next.js tooling doesn't support TypeScript 7's new compiler yet, and ESLint 10 plugin support is incomplete |
| Unneeded code removed | Done | React Three Fiber removed; the 3D globe uses Three.js directly (`THREE.Timer`, no deprecated `THREE.Clock`) |
| Exposed files | None | Source, configs, `.env`, `.git`, `docs/`, `scripts/`, `assets/` and path-traversal attempts (`/%2e%2e/package.json`) all return 404 |
| Git secrets | No history to scan yet | The folder isn't a git repository. `.gitignore` ignores every `.env*` variant (except `.env.example`), keys and credential files |
| Personal data | Minimised | Phone number is kept off the web pages (it's only in the resume PDFs, which send `X-Robots-Tag: noindex, nofollow`). Email is public on purpose. The site avatar is published on purpose: your full 3D avatar portrait, made square by adding plain background above the head and resized to 480 × 480 px (`/avatar/shriyansh-bansal-portrait.webp`) with all metadata removed (no EXIF, camera or location data). Your original photo and the full-size 3D portrait are kept in `assets/avatar/`, which is not served. **Note:** a second copy of the full-size 3D portrait is in `public/avatar/Modern 3D Professional Avatar.png`; the site doesn't use it, but anything in `public/` can be downloaded by URL. Delete that copy if you don't want the full-size file online. The theme choice is kept in the browser's `localStorage` (key `sb-theme`); no cookies are set |

## Known trade-off (deliberate)

**`script-src 'unsafe-inline'`**: Next.js hydrates static pages with small inline scripts. Removing this
needs a per-request nonce, which turns every page into a server-rendered page (slower, no CDN caching).
With no user-generated content on the site there is no injection path for it to protect against, so
static delivery wins. If the site ever renders untrusted content, switch to the nonce-based CSP in
`proxy.ts`.

## Before you publish the repository

`assets/avatar/` (your original photo and the full-size 3D portrait) is not served by the site; only the
small cropped avatar is. Those originals **will be public if you push the repo to a public GitHub repository**. Add it to `.gitignore` or move it out of the project
if you'd rather keep it private.

## How to re-verify

```bash
npm audit                       # dependency vulnerabilities
npm run build && npm start      # then, in another terminal:
curl -sI http://localhost:3000/ # check the security headers
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/.env   # expect 404
```
