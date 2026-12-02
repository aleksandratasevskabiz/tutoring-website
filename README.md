# Group classes website

The site for the beginner Macedonian group classes (first group starts the first week of January 2027).

- `index.html`: the homepage (link in bio)
- `join/index.html`: the sign-up page only (the link to send interested people)
- `private/index.html`: private lessons (free trial request form)
- `assets/private.js`: the private lessons free trial form
- `assets/styles.css`: base layout and components
- `assets/theme-pink.css`: the live look (hot pink #FF7AAC, black #121117, pale pink bands, Inter Tight + Inter). Loaded after styles.css on every page
- `assets/aleksandra-headshot.jpg`: hero photo
- `assets/form.js`: the 6-step sign-up form

Preview: https://claude.ai/artifact/4tB1JCWRq43BvWSB6xBrbX (sign-ups there are not sent anywhere)

## How the form works

Steps: level, plan, country and time zone, when they're free, contact, notes. "When can you take lessons?" is
tap-chips like her reference screenshot: Morning (6-9, 9-12), Afternoon (12-15, 15-18), Evening (18-21,
21-24), Night (0-3, 3-6), then Mon to Sun. Times are in the visitor's own time zone (`GROUPS` in form.js),
so it looks the same everywhere. Each sign-up records their days, their times, and the same times in Skopje time.

Both forms email every sign-up to **aleksandratasevskabiz@gmail.com** through **FormSubmit**
(formsubmit.co, free, no account). The address is `FORM_EMAIL` at the top of the send code in
`assets/form.js` and `assets/private.js`.

**One-time activation:** after the site is live, fill in one form yourself. FormSubmit emails an
"Activate form" link to the inbox; click it. Until then sign-ups are not delivered. The emails come
as a table, with the subject "New group sign-up: Name" or "New free trial request: Name", and
Reply goes straight to the student. Check spam the first time.

Add `?from=tiktok` (or any word) to a link to see where people came from, in the `came_from` column.

## Going live (Hostinger)

1. hPanel > Websites > File Manager > `public_html`. Upload `index.html` and the `join`, `private`
   and `assets` folders (not README.md).
2. Open the live site, send one test sign-up, click the activation link in the email (above).
3. Send a second test from each form and check both emails arrive.

## Things to change by hand later

- Sign-up deadline: "January 1" in index.html and `CLOSES` in form.js
- Time chips: `GROUPS` in form.js

## Private lessons (free trial first)

Flow: the student fills in the free trial form on the private page (level, name, email, phone,
WhatsApp, lessons a week, when they're usually free, time zone; emailed to her via FormSubmit) → she messages them to set a
time → in the free trial they agree on lesson times and how many a week → she sends a Stripe payment
link by hand.

Prices: $40/lesson, paid monthly (lessons a week x 4), renews until cancelled. 2 a week $320 (8), 3 $480 (12),
4 $640 (16), 5 $800 (20), 6 $960 (24).
Group classes: 2 a week $200 a month ($25 a class), 3 a week (2 classes + 1 speaking class) $250 a month ($20 a class). Classes per month vary with the month. Lessons are 60 min. No calendar booking page.

**Stripe**: five products, each with a recurring price every 4 weeks ($320 / $480 / $640 / $800 / $960),
one payment link each, kept handy to send after the trial. Turn on the customer portal (Settings >
Billing > Customer portal) so students can cancel from their receipt email. Lesson rules to tell them
at the trial: cancelled or moved less than 24h ahead is not refunded; slots can be moved by agreeing
in advance.

**Emails to her**: see "How the form works" above (FormSubmit).
