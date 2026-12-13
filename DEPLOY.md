# Putting the Xtrude Models site live on xtrudemodels.com

The `website` folder is the whole site: plain web pages (`index.html`, `about.html`, `services.html`, `quote.html`, `contact.html`, `thanks.html`, `404.html`) plus `assets/`. No build tools are needed to host it.

Host: **Netlify**, free plan. It serves the site with free HTTPS and receives the quote and contact forms with no extra code (both forms carry Netlify's `data-netlify="true"` attribute). Form submissions are free and unlimited on Netlify's current plans. The quote form accepts one attached file, and a submission can be up to 8 MB.

Netlify calls each website a "project". Its screens change from time to time; if a label below differs, look for the nearest match.

## 1. Upload the site (about 5 minutes)
1. Create a free account at https://app.netlify.com/signup and log in.
2. Unzip `xtrude-site.zip`. You get a `website` folder and this guide.
3. Go to https://app.netlify.com/drop and drag the `website` folder onto the drop zone.
4. Netlify gives the site a test address ending in `.netlify.app`. Open it and click through every page.

## 2. Turn on the forms
1. In the project, open **Forms** and select **Enable form detection**.
2. Netlify looks for forms from the next upload on, so upload once more: on the project overview, drag the `website` folder onto the **Production deploys** drop area. **Forms** should then list two forms, `quote` and `contact`.
3. Open **Forms → Submission notifications**, add an **Email notification** for any form, and enter **info@xtrudemodels.com**.
4. If info@xtrudemodels.com is not the address you log in to Netlify with, Netlify first emails that inbox a confirmation link. Click **Confirm** in that email, or no notifications are sent.
5. Send a test quote from the `.netlify.app` address and check the inbox (and its spam folder the first time).

Every submission, with any attached file, is also kept in Netlify under **Forms**.

## 3. Connect xtrudemodels.com (the domain stays at Squarespace)
1. In Netlify: **Domain management → Add a domain**, enter `xtrudemodels.com`, and keep DNS at your current provider. Netlify adds `www.xtrudemodels.com` too. Next to the domain, **Pending DNS verification** shows the exact records Netlify wants; if they differ from the ones below, use Netlify's.
2. In Squarespace: go to https://account.squarespace.com/domains, click **xtrudemodels.com**, then **DNS**.
   - Delete the **Squarespace Defaults** records (the domain cannot point to another host while they are there).
   - **Do not delete MX or TXT records** that your email uses (for example Google Workspace or Microsoft 365), or the info@ inbox will stop receiving mail.
   - Add an **A** record: host `@`, data `75.2.60.5`.
   - Add a **CNAME** record: host `www`, data your Netlify address, for example `something-123.netlify.app`.
3. Wait for the change to spread: often under an hour, sometimes up to 48 hours. Netlify then turns on HTTPS by itself; if it hasn't after a day, open **Domain management → HTTPS** and select **Verify DNS configuration**.

## 4. Changing the site later
- The easy way: ask Claude in the Xtrude project for the change. You get an updated `xtrude-site.zip`. Unzip it and drag the new `website` folder onto **Production deploys** in your Netlify project. The live site updates in about a minute.
- Group several changes into one upload. On the free plan you get 300 credits a month: each upload (production deploy) uses 15, and visitors use some too (20 credits per GB of traffic, 2 per 10,000 requests). Form submissions are free. If the credits run out, Netlify pauses the site until the next month unless you move to a paid plan.
- To undo an update, open **Deploys**, select the earlier deploy and choose **Publish deploy**. Rolling back uses no credits.

For a developer:
- Text, services, photos and contact details live in `xtrude-site-src/build.py` in the project files. Edit them there and run `python3 build.py` to regenerate the pages, then drag the updated folder onto **Production deploys** again.
- To change a service photo: put a JPEG in `assets/img/`, point that service's `img` in the `SERVICES` list in `build.py` to it, and rebuild.
- To change a "Sectors we serve" photo: replace its PNG in `photos-clean/sectors/` (same name), run `python3 prep_sectors.py` in `xtrude-site-src/` to add the Opal Green shading, then rebuild.
- Colours and fonts are at the top of `assets/css/site.css` (Opal Green `#2B8C80` with off-white `#F6F4EE`, Oswald and Open Sans as in the company profile). Small text and buttons use the deeper `#237369` so they stay readable.
