# Putting the Xtrude Models site live on xtrudemodels.com (GitHub Pages)

The `website` folder is the whole site: plain web pages (`index.html`, `about.html`, `services.html`, `quote.html`, `contact.html`, `thanks.html`, `404.html`) plus `assets/`. No build tools are needed.

- **Hosting:** GitHub Pages, free. The workflow in `.github/workflows/pages.yml` publishes the `website` folder every time something is pushed to `main`.
- **Forms:** FormSubmit (formsubmit.co), free, no account. Both forms email their submissions to info@xtrudemodels.com. The quote form can carry one attached file of up to 8 MB.

GitHub's screens change from time to time; if a label below differs, look for the nearest match.

## 1. Make the repo public
GitHub Pages is free only for public repositories (a private one needs GitHub Pro). The site's files are not secret: every visitor's browser downloads them anyway.

On GitHub, open the `xtrude-models` repo → **Settings** → **General** → scroll to **Danger Zone** → **Change visibility** → **Make public**.

## 2. Turn on GitHub Pages
1. In the repo: **Settings** → **Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab. If the "Publish site" run did not start by itself, select **Publish site → Run workflow**.
4. When it shows a green tick, the site is at `https://alihussainkhamis.github.io/xtrude-models/`. (Until the custom domain is connected, the 404 page looks unstyled at this address; that is expected.)

## 3. Connect xtrudemodels.com (the domain stays at Squarespace)
1. In GitHub: **Settings → Pages → Custom domain**, enter `xtrudemodels.com`, select **Save**.
2. In Squarespace: go to https://account.squarespace.com/domains, click **xtrudemodels.com**, then **DNS**.
   - Delete the **Squarespace Defaults** records.
   - **Do not delete MX or TXT records** that your email uses, or the info@ inbox will stop receiving mail.
   - Add four **A** records, host `@`, one for each of: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Add a **CNAME** record: host `www`, data `alihussainkhamis.github.io`.
3. Wait for the change to spread: often under an hour, sometimes up to 48 hours. Back in **Settings → Pages**, once the DNS check passes, tick **Enforce HTTPS** (the box may take a while to become available).
4. Optional but recommended: in your GitHub account **Settings → Pages → Add a domain**, verify `xtrudemodels.com`, so nobody else can attach it to their own GitHub Pages site.

## 4. Turn on the forms (once, after the site is live)
1. Make sure the info@xtrudemodels.com mailbox exists and can receive mail.
2. On the live site, send a test message from the **Contact** page.
3. FormSubmit emails info@xtrudemodels.com an activation link. Click it. Nothing is delivered until you do.
4. Send a test quote, with a small attached file, and check the inbox (and its spam folder the first time).
5. Optional: the activation email also gives a random string that can replace the email address in the forms, which hides it from spam bots. If you want that, ask Claude to put it in `quote.html` and `contact.html` (the `action` of each form).

FormSubmit keeps no copy of submissions; the email is the record. Attached files arrive with the email.

## 5. Changing the site later
- Ask Claude for the change. Claude edits the files, commits and pushes to `main`, and the site updates by itself in a minute or two (watch the **Actions** tab).
- To undo a change, revert its commit and push; the site republishes the earlier version.

## 6. If you also set the site up on Netlify
Each push to `main` would also publish there and use Netlify credits. Delete that Netlify project (**Manage → General → Delete project**) once GitHub Pages is live.

## For a developer
- Text, services, photos and contact details live in `xtrude-site-src/build.py` in the project files. Edit them there and run `python3 build.py` to regenerate the pages, then copy the output into `website/` and push.
- To change a service photo: put a JPEG in `assets/img/`, point that service's `img` in the `SERVICES` list in `build.py` to it, and rebuild.
- To change a "Sectors we serve" photo: replace its PNG in `photos-clean/sectors/` (same name), run `python3 prep_sectors.py` in `xtrude-site-src/` to add the Opal Green shading, then rebuild.
- Colours and fonts are at the top of `assets/css/site.css` (Opal Green `#2B8C80` with off-white `#F6F4EE`, Oswald and Open Sans as in the company profile). Small text and buttons use the deeper `#237369` so they stay readable.
- `website/CNAME` records the custom domain; with the Actions workflow, the setting in **Settings → Pages** is what counts.
