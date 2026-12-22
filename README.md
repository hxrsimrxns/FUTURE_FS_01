# Personal Portfolio Website (Future Interns, Full Stack Task 1)

My personal portfolio, built with plain HTML, CSS and JavaScript and a small Node/Express backend for the contact form.

## What's in it

- Sections for about, skills, projects, resume and contact
- Resume with Experience / Education / Achievements tabs
- Skills that can be filtered by category
- Light and dark theme (remembered between visits)
- Contact form that saves each message and emails me a notification
- SEO basics: meta tags, Open Graph tags, JSON-LD, robots.txt, sitemap.xml
- Responsive layout that works on phones

## Folder layout

```
FUTURE_FS_01/
  index.html
  css/style.css
  js/main.js
  server/        <- contact form backend
  assets/        <- put your resume PDF here
  robots.txt
  sitemap.xml
```

## Run it locally

Frontend: open `index.html`, or use VS Code Live Server.

Backend:

```bash
cd server
npm install
cp .env.example .env      # then fill in your email details
npm start
```

The form talks to `http://localhost:3000` when the site is opened from localhost.

If SMTP details are missing, messages are still saved to `server/messages.json`, they just don't trigger an email.

## Deploying

1. **Frontend:** push to GitHub, then Settings > Pages > deploy from the `main` branch.
2. **Backend:** deploy the `server` folder on Render (or Railway). Add the values from `.env.example` as environment variables.
3. Put the backend URL in `API_URL` at the top of `js/main.js`.
4. Replace every `YOUR-...` placeholder in `index.html`, `robots.txt` and `sitemap.xml` with real links.

## Things I'd improve next

- Store messages in MongoDB instead of a JSON file
- Add a blog section
- Move the resume data into a JSON file

## Author

Harsimran Singh, B.Tech CSE, Chandigarh Engineering College, Landran.
