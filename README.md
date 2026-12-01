# Group classes website

The site for the beginner Macedonian group classes (first group mid-February 2027).

- `index.html`: the homepage (link in bio)
- `join/index.html`: the sign-up page only (the link to send interested people)
- `assets/styles.css`: look C, white / black / coral pink (#FFFFFF, #111111, #FF6F7D), Gabarito + Figtree
- `assets/form.js`: the 6-step sign-up form

Preview: https://claude.ai/artifact/91vBiEB2mR5jkWNCtTNdK3 (sign-ups there are not sent anywhere)

## How the form works

Steps: level, plan, country and time zone, times, contact, notes. Times are her teaching windows in
Skopje time (`BLOCKS` in form.js), converted into the visitor's own time zone. Each sign-up records
the times in both their time and Skopje time.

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
- Teaching windows: `BLOCKS` in form.js (and `REF` offset if the start date moves into summer time)
