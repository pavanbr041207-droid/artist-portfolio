# ADMIN_GUIDE.md  (how to edit your website, in plain words)

## Start it
Open Terminal in the project folder and run:
```
bash run.sh
```
Choose **5**. The first time it creates a password for you and shows it once. It is saved in the file `.env.local` (never uploaded). Open **http://127.0.0.1:3100** in your browser and log in. Leave the Terminal window open while you work. Press Ctrl + C there to stop.

## What you can change (tabs)
| Tab | What it does |
|---|---|
| Works | Add, edit, reorder, hide or delete artworks. Each has a picture, title, series, year, medium, size, availability and description. |
| Series | Groups of works. Visitors can filter the gallery by series. |
| Home & site | Site name, home page title and introduction. Switches for the "Placeholder" labels and for search engines. |
| About | Your story, approach and portrait picture. |
| Achievements | Awards, exhibitions, press. Add only what is true. |
| Services | What you offer, and the steps of a commission. |
| Contact | Email, WhatsApp, Instagram, location, hours. Empty fields show "Pending". |

## Pictures
Click "Choose picture". The admin shrinks it for you (up to 1600 pixels, WebP) so the site stays fast. You must write a short description of each picture (alt text) for people who cannot see it. Old pictures you no longer use can be removed with the "Delete unused pictures" button.

## Save, look, publish
1. Click **Save changes**. Nothing is public yet. It is saved on your computer.
2. To look: in a second Terminal run `npm run dev` and open http://localhost:3000.
3. To publish: `bash run.sh`, choose **6**, type yes.

## Safety
- The admin only works on your own computer. Nobody on the internet or on your Wi-Fi can open it.
- Wrong password five times locks the login for ten minutes.
- If the content file is damaged, the admin tells you and changes nothing. Git can restore an older copy: `git checkout -- content/site.json`.
- Never share `.env.local`. Never copy the password into chats or files that are uploaded.

## New in S-006 (2026-12-01)
**Add many pictures.** On the Works tab press "Add many pictures" and select all your photos at once. Each one is shrunk and becomes a **hidden draft** work. A file called `IMG_0042.jpg` becomes "Untitled work 5"; `sunset_over_the_lake.jpg` becomes "Sunset Over The Lake". Open each draft, fix the title, describe the picture (alt text), fill in the details, tick Published.
**Launch tab.** Press "Check now". It lists what must be fixed before you show the site to the world ("Fix before launch"), what is worth fixing, and a few notes. "Go to ..." jumps to the right tab. It checks even your unsaved changes and never changes anything. If you edit after a check it tells you the list is "Out of date".
**In the Terminal:** option 7 prints the same checklist; option 8 tests your real website address after you deploy.
