# Contact form → Google Sheet setup

Every message sent from the contact form is saved as a row in a Google Sheet you own, and you get an email for each one (hit **Reply** to answer the sender directly). Free, about 10 minutes, no coding.

## 1. Make the Sheet

1. Go to [sheets.new](https://sheets.new) (signed in to the Google account that should receive the messages).
2. Name it something like **Portfolio messages**.

## 2. Add the script

1. In the Sheet: **Extensions → Apps Script**.
2. Delete everything in the editor, then paste in the whole of [`scripts/contact-sheet.gs`](scripts/contact-sheet.gs).
3. Make up a secret: a long random string of letters and numbers (at least 30 characters — a password generator is handy). Put it on this line, between the quotes:
   ```js
   var SECRET = 'paste-the-same-long-random-text-here';
   ```
   Keep a copy; you'll paste the same text into Vercel in step 4.
4. Click **Save** (the disk icon).

## 3. Authorise and deploy

1. In the function dropdown at the top, choose **setup**, then click **Run**.
2. Google asks for permission: **Review permissions** → pick your account → **Advanced** → **Go to (project name) (unsafe)** → **Allow**.
   (It says "unsafe" only because it's your own unpublished script. It needs access to this Sheet and to send email as you.)
3. A **Messages** tab appears in your Sheet with column headers.
4. Click **Deploy → New deployment**.
   - Click the gear next to "Select type" → **Web app**
   - **Execute as:** Me
   - **Who has access:** Anyone
   - Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).

"Anyone" only means anyone with the link can *send* to it. Nobody can read your Sheet, and the script ignores requests without your secret.

To check it works, open the Web app URL in your browser. You should see `{"ok":true,"info":"Contact form endpoint is running."}`.

## 4. Add the two values to Vercel

Vercel → your project → **Settings → Environment Variables**, add:

| Name | Value |
| --- | --- |
| `CONTACT_SHEET_URL` | the Web app URL from step 3 |
| `CONTACT_SHEET_SECRET` | the same secret you put in the script |

Tick **Production** and **Preview**, save, then **redeploy** (Deployments → ⋯ on the latest → Redeploy). Environment variables only apply to new deployments.

## 5. Test it

Send a message from the live site's Contact page. Within a few seconds you should see a new row in the Sheet and an email in your inbox.

## Good to know

- **Editing the script later:** after changing the code, use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. This keeps the same URL. Making a *new* deployment gives a new URL, which you'd have to update on Vercel.
- **Turn off the emails:** set `var SEND_EMAIL = false;` in the script (then redeploy as above).
- **Running locally:** without these variables, `npm run dev` fakes a successful send and logs the message in the terminal, so you can test the form without filling your Sheet. To send for real locally, put the two variables in a `.env.local` file (never commit that file).
- **Spam:** the form has a hidden "honeypot" field that bots fill in and people never see. Those submissions are quietly dropped.
- **If the live form says "could not be sent":** check the Vercel function logs. The usual causes are a secret that doesn't match, or "Who has access" not set to **Anyone**.
