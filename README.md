# Robotics Club website

A 5-page static website: `index.html` (Home), `about.html`, `projects.html`, `members.html`, `contact.html`.
No build step and no framework. It's plain HTML, CSS and JavaScript.

## What's in it

- **Hero on every page**: a giant word (ROBOTICS, ABOUT US, PROJECTS…) with a glossy 3D robot standing in front of it.
  The robot rises in when the page loads, turns its head and body toward your cursor, blinks, and **waves when you click the hero**.
  On phones it slowly looks around on its own.
- **Page transition**: clicking any menu link drops a violet + black curtain showing the next page's name, then reveals the new page.
- Spinning "Join the club" ring button, counting-up stats, scroll reveals, a scrolling marquee.
- Filters on Projects and Members, an FAQ, and a contact form that opens the visitor's email app with the message filled in.
- Mobile menu (circle button, top right) below 860px wide.

## Files

```
index.html  about.html  projects.html  members.html  contact.html
css/style.css     all styling (colours are at the top, in :root)
js/main.js        menu, page transitions, counters, filters, form
js/robot.js       the 3D robot (three.js, loaded from a CDN)
```

## Running it locally

The robot is a JavaScript *module*, so browsers won't run it if you just double-click the HTML file.
Use a local server instead:

- VS Code: install the **Live Server** extension → right-click `index.html` → *Open with Live Server*, or
- Terminal: `python -m http.server` in this folder, then open http://localhost:8000

## Putting it online (free)

- **GitHub Pages**: push the folder to a GitHub repo → Settings → Pages → deploy from the `main` branch.
- **Netlify / Vercel**: drag and drop the folder onto their dashboard.

## Editing

- **Club name, email**: search and replace `Robotics Club`, `RC` (logo badge) and `robotics.club@college.edu` in all five HTML files. Also update "Your College Name" in the footers.
- **Content**: all names, numbers, dates and projects are sample content. Edit them directly in the HTML.
- **Stats**: `<strong data-count="120" data-suffix="+">` counts up to 120 and adds "+".
- **Colours**: change `--violet` and `--violet-2` at the top of `css/style.css`. The robot's glow colour is `0xb08cff` in `js/robot.js`.
- **Member photos**: replace `<div class="avatar">AS</div>` with `<img class="avatar" src="images/aarav.jpg" alt="Aarav Sharma" style="object-fit:cover">`.
- **Big hero word**: change the text inside `<span class="mega">…</span>`. It resizes itself to fit the screen.

## Using a Spline robot instead (like the reel)

The reel embeds a robot made in Spline. To do the same, export your Spline scene (Export → Code → Web Content) and replace the robot on any page:

```html
<!-- replace:  <div class="robot" id="robot" aria-hidden="true"></div>  with: -->
<div class="robot"><spline-viewer url="https://prod.spline.design/YOUR-SCENE/scene.splinecode"></spline-viewer></div>
<script type="module" src="https://unpkg.com/@splinetool/viewer/build/spline-viewer.js"></script>
```

Then add `.robot{pointer-events:auto}` and `spline-viewer{width:100%;height:100%}` to the CSS so the Spline robot can react to the mouse.
