# Ashwin Biju — Portfolio

[View the live portfolio](https://ashwin-biju-portfolio.vercel.app/)

## UX case study and user stories

### The design challenge

How could I make an interactive black hole the first thing visitors remember while keeping my work one click away?

I designed and built this portfolio to show how I approach both interface design and front-end development. The opening scene invites visitors to experiment with depth and motion. **Explore work** and **Résumé** stay visible alongside my name and role, so visitors can go straight to the information they came for.

![The portfolio homepage pairs Ashwin Biju’s name and role with a glowing black hole.](public/cover.jpg)

### Who I designed for

**Prospective client**

As a founder choosing someone to build my website, I want to see a live client project, check how it works on my phone and understand what Ashwin built so I can decide whether to start a conversation.

**Recruiter**

As a recruiter reviewing several portfolios, I want to find Ashwin’s role, experience and shipped work quickly so I can share a relevant example with the hiring team.

**Design lead**

As a design lead, I want to try a complete task in a prototype and see how the interface responds when I change my mind so I can evaluate Ashwin’s interaction design.

### A client’s journey from first impression to enquiry

| Visitor’s question | Screen and action | Why I designed it this way |
| --- | --- | --- |
| What does Ashwin do? | Read the role on the homepage and choose **Explore work**. | The visitor can reach the projects without learning the 3D controls. |
| Has he built a site like mine? | Browse **Selected work**. [Catalyst Creative](https://ashwin-biju-portfolio.vercel.app/#project/catalyst) and [Z AXIS](https://ashwin-biju-portfolio.vercel.app/#project/z-axis) appear first. | Leading with two live websites makes it easy to distinguish client work from UI/UX concepts. |
| How does it work on a phone? | Open **View gallery** on Catalyst. The phone layout appears first on small screens. | Visitors can inspect the view most relevant to their device immediately. |
| What did he contribute? | Open **Case study**, watch the *Drag to Sharpen* demonstration and choose **Visit live site**. | The explanation, recording and working site let visitors connect a design decision to its implementation. |
| How do I get in touch? | Close the case study and choose **Let’s talk**. | Visitors can open an email draft, copy the address or connect on LinkedIn. |

### Two shorter paths

- **Hiring review** — Open **Résumé** → **Full background** to check experience and education. Each case study has a direct link a recruiter can share with a colleague.
- **Interaction review** — In [Forma](https://ashwin-biju-portfolio.vercel.app/#project/forma), choose a chair finish, add it to the bag and change delivery options at checkout. In [Orbit](https://ashwin-biju-portfolio.vercel.app/#project/orbit), edit a monthly budget and check how much remains. Both demos run locally with sample data.

### What changed during testing

On desktop, the project index sits beside a large preview. During testing, I clicked **Explore work** and left the pointer still. As the page scrolled underneath it, Orbit could replace Catalyst before I had chosen a project. I changed the hover behavior to require pointer movement and added a browser check that Catalyst appears first.

On phones, I stacked the projects and placed each project’s actions directly below its preview. Visitors who prefer reduced motion get still artwork and the same navigation.

### How I would evaluate the experience

Automated browser checks cover galleries, prototype tasks, keyboard navigation, scroll restoration and the static fallback. To test whether the design helps people make a decision, I would give first-time visitors three tasks without naming the controls.

1. Find a client website, explain Ashwin’s contribution and locate his email address.
2. Find a project suitable for a hiring manager and share a link that opens it directly.
3. Change a delivery option in Forma and explain what happened to the total.

I would record where each person clicked first, whether they finished without help and where they hesitated. Those observations would guide the next revision.

## Controls

Use the hero arrows, three progress segments or left and right keys to change scenes. Drag the artwork to change the view. Swipe horizontally outside the drag area to switch scenes on touch screens. The small ring in the header cycles the colour theme further down the site. Audio starts muted. The footer motion toggle and scene choice persist in the browser.

On desktop, scroll through the projects or focus the index and use the up and down arrow keys. Select a cover to view a client gallery or play a prototype. Gallery controls include zoom, arrow keys and swipe. In a prototype, H highlights controls and R restarts. Desktop and phone preview buttons preserve the current session. Escape closes the active layer.

## Development

Open public/index.html in a modern browser or serve the public folder with a static web server. Vercel builds the site with `npm run build` and publishes only the public directory.

Run `npm ci` once, then `npm run build` after JavaScript changes. The build produces public/site.js and public/cosmos.js. Edit markup and CSS directly in public/. Run `npm test` for Chromium checks or `node qa.mjs https://your-host.example/` against a hosted copy. Set CHROME_PATH if the installed browser is outside the locations checked in browser.mjs.

- main.js handles navigation, the project index, Motion transitions, ScrollTrigger, case study history, résumé, clipboard and audio.
- projects.js contains the gallery metadata and player. prototypes/orbit.js and prototypes/forma.js implement the two playable concepts.
- scenes.js manages scene selection, gestures, rendering visibility and adaptive resolution. cosmos.js contains the Three.js renderer, light-path table, GLSL and galaxy particles.
- The black hole uses a numerical light-path approximation and procedural disk emission. The solar corona and galaxy use artistic models. All three share one WebGL2 canvas. Reduced motion and browsers without WebGL use static frames. Run `node renders.mjs` after rebuilding the renderer to refresh those WebP files.
- public/catalyst/ contains four captures of [Catalyst Creative Agency](https://www.catalystcreativ.in/) and a silent clip of the comparison slider.
- public/zaxis/ contains screenshots from [Z AXIS Pharmachine](https://www.zaxispharmachine.com/).
- art.py contains the Blender source for the product illustrations.
