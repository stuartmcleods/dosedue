# dosedue.com marketing site

Static HTML/CSS/JS with one Vercel serverless function for the waitlist. No build step, no framework.

```
web/
  index.html        landing page
  privacy.html      privacy policy  (/privacy)
  terms.html        terms of use    (/terms)
  brand.html        brand guidelines (/brand, noindex)
  styles.css, main.js
  api/waitlist.js   POST /api/waitlist -> Supabase "waitlist" table
  supabase/waitlist.sql
  assets/           logos (SVG), favicon, OG image, app icon set (assets/app/)
  fonts/            self-hosted Bricolage Grotesque + Inter (OFL)
```

## Preview locally
```bash
cd web && python3 -m http.server 8787   # open http://localhost:8787 (use /privacy.html etc. locally)
# or, with the Vercel CLI, to run the waitlist function too:
npx vercel dev
```

## Go live on Vercel (about 10 minutes)
1. **Supabase**: create a free project (region: London, eu-west-2). In SQL Editor run `web/supabase/waitlist.sql`. Copy the Project URL and the `service_role` key (Settings > API).
2. **Vercel**: Add New > Project > import `stuartmcleods/dosedue`. Set **Root Directory = `web`**, Framework Preset = Other, no build command.
3. Add environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then Deploy.
4. **Domain**: Project > Settings > Domains > add `dosedue.com` and `www.dosedue.com`, then set the DNS records Vercel shows at your registrar (A `76.76.21.21` for the apex, CNAME `cname.vercel-dns.com` for www).
5. Test the form on the live URL, then check the row appears in Supabase > Table Editor > waitlist.

Without the Supabase env vars the form shows a friendly "opens very soon" message instead of failing.

## Before launch
- Add McLeod Media Ltd's company number and registered address in `privacy.html` and `terms.html`.
- Set up the `hello@dosedue.com` mailbox (or change the address).
- Have the privacy policy, terms and disclaimer reviewed by a UK adviser.
