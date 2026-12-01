# Group classes website

The site for the beginner Macedonian group classes (first group mid-February 2027).

- `index.html`: the homepage (link in bio)
- `join/index.html`: the sign-up page only (the link to send interested people)
- `private/index.html`: private lessons (bundle, rules, then booking page and Stripe link)
- `assets/private.js`: the private lessons form. **Put the booking page link and the 3 Stripe links at the top of this file.**
- `assets/theme-table.css`: optional second look (app branding). Load after styles.css to use it
- `assets/styles.css`: look C, white / black / coral pink (#FFFFFF, #111111, #FF6F7D), Gabarito + Figtree
- `assets/form.js`: the 6-step sign-up form

Preview: https://claude.ai/artifact/91vBiEB2mR5jkWNCtTNdK3 (sign-ups there are not sent anywhere)

## How the form works

Steps: level, plan, country and time zone, when they're free, contact, notes. "When can you take lessons?" is
tap-chips like her reference screenshot: Morning (6-9, 9-12), Afternoon (12-15, 15-18), Evening (18-21,
21-24), Night (0-3, 3-6), then Mon to Sun. Times are in the visitor's own time zone (`GROUPS` in form.js),
so it looks the same everywhere. Each sign-up records their days, their times, and the same times in Skopje time.

Sign-ups go to **Netlify Forms** (form name `group-signup`). There's nothing to set up for this: Netlify finds the
hidden form in the HTML on deploy. Turn on email notifications in Netlify: Forms > group-signup >
Form notifications > Email. Export the list to CSV from there to open in Google Sheets.

Add `?from=tiktok` (or any word) to a link to see where people came from, in the `came_from` column.

## Going live

1. Drag the whole `website` folder onto https://app.netlify.com/drop (free account).
2. Turn on email notifications for the form (above).
3. Optional: connect a domain in Netlify > Domain settings.

## Things to change by hand later

- Sign-up deadline: "February 1" in index.html and `CLOSES` in form.js
- Time chips: `GROUPS` in form.js

## Private lessons (option 1: Google Calendar + Stripe, no code)

Flow: bundle + rules checkbox on the site (emails her) → Google Calendar booking page (student books
their first week, one booking per weekly slot) → Stripe subscription link → she sets each booking to
"Repeat weekly" in Google Calendar once the payment shows in Stripe (~2 min per student). If someone
books but doesn't pay within a day, delete the booking.

Prices: $40/lesson, paid 4 weeks at a time, renews until cancelled. 2 a week $320 (8), 3 $480 (12), 4 $640 (16), 5 $800 (20), 6 $960 (24).
Lessons are 60 min.

**Google Calendar booking page** (Calendar > Create > Appointment schedule): 60 min, her teaching
hours, Google Meet on, "Check calendar for availability" on, and a buffer if wanted. Copy its public
link into `BOOKING_URL` in assets/private.js.

**Stripe**: five products, each with a recurring price every 4 weeks ($320 / $480 / $640 / $800 / $960). Make a
payment link for each and paste them into `STRIPE` in assets/private.js. Turn on the customer portal
(Settings > Billing > Customer portal) so students can cancel from their receipt email.

**Emails to her**: in Netlify, Forms > private-signup (and group-signup) > Form notifications > Email
to aleksandratasevskabiz@gmail.com.
