# Ashwin Biju — Portfolio

[View the live portfolio](https://ashwin-biju-portfolio.vercel.app/)

## UX case study and user stories

### The design challenge

How could I tell a story through motion while making it easy for a recruiter to reach a project in one click?

I designed and built this portfolio around two ways of exploring my work. Scrolling takes visitors from a spiral galaxy to a solar eclipse. The navigation offers a shortcut to each section, the résumé and contact details.

![Ashwin Biju’s name and design and development roles above the luminous core of a spiral galaxy.](public/cover.jpg)

### The scroll story

| Moment | What happens on screen | Design decision |
| --- | --- | --- |
| Arrival | My name and role appear above a spiral galaxy. The first scroll moves into its core. | The two parts of my name separate and fade as the stars approach, leaving the centre clear for the camera move. |
| Selected work | The light bends around a black hole. Its dark centre expands behind four projects. The camera passes through the shadow as the last project leaves the screen. | The bright disc moves out of the reading area so the project titles and previews take priority. |
| About and experience | A red supergiant grows, contracts and explodes. A shockwave runs ahead of the debris, which fades beside the timeline. | Scrolling controls the entire explosion, so visitors can pause at the moment the star collapses or retrace the blast. |
| Contact | The camera sweeps past a banded gas giant. Its moon moves away from the cloud bands and covers the star. The contact links appear at totality. | The eclipse frames the final action. **Let’s talk** in the header takes visitors straight there. |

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
| What does Ashwin do? | Read the role on the homepage and choose **Work**. | The visitor can reach the projects without scrolling through the opening animation. |
| Has he built a site like mine? | Browse **Selected work**. [Catalyst Creative](https://ashwin-biju-portfolio.vercel.app/#project/catalyst) and [Z AXIS](https://ashwin-biju-portfolio.vercel.app/#project/z-axis) appear first. | Leading with two live websites makes it easy to distinguish client work from UI/UX concepts. |
| How does it work on a phone? | Open **View gallery** on Catalyst. The phone layout appears first on small screens. | Visitors can inspect the view most relevant to their device immediately. |
| What did he contribute? | Open **Case study**, watch the *Drag to Sharpen* demonstration and choose **Visit live site**. | The explanation, recording and working site let visitors connect a design decision to its implementation. |
| How do I get in touch? | Close the case study and choose **Let’s talk**. | Visitors can open an email draft, copy the address or connect on LinkedIn. |

### Two shorter paths

- **Hiring review** — Open **Résumé** → **Full background** to check experience and education. Each case study has a direct link a recruiter can share with a colleague.
- **Interaction review** — In [Forma](https://ashwin-biju-portfolio.vercel.app/#project/forma), choose a chair finish, add it to the bag and change delivery options at checkout. In [Orbit](https://ashwin-biju-portfolio.vercel.app/#project/orbit), edit a monthly budget and check how much remains. Both demos run locally with sample data.

### What changed during testing

On desktop, the project index sits beside a large preview. During testing, I clicked **Work** and left the pointer still. As the page scrolled underneath it, Orbit could replace Catalyst before I had chosen a project. I changed the hover behavior to require pointer movement and added a browser check that Catalyst appears first.

On phones, I stacked the projects and placed each project’s actions directly below its preview. Visitors who prefer reduced motion get still artwork and the same navigation.

### How I would evaluate the experience

Automated browser checks cover galleries, prototype tasks, keyboard navigation, scroll restoration and the static fallback. To test whether the design helps people make a decision, I would give first-time visitors three tasks without naming the controls.

1. Find a client website, explain Ashwin’s contribution and locate his email address.
2. Find a project suitable for a hiring manager and share a link that opens it directly.
3. Change a delivery option in Forma and explain what happened to the total.

I would record where each person clicked first, whether they finished without help and where they hesitated. Those observations would guide the next revision.

## Controls

Scroll in either direction to move through the four scenes. The pointer shifts the view slightly. **Scroll to explore** takes you to the black hole. **Work** skips to the projects. On a phone, open the menu to find Work, About, Experience and Résumé. Audio starts muted. If you enable it on the homepage, a mute button appears next to the logo as you scroll. Use the pause button in the header to switch to still artwork. The browser remembers that choice.

On desktop, scroll through the projects or focus the index and use the up and down arrow keys. Select a cover to view a client gallery or play a prototype. Gallery controls include zoom, arrow keys and swipe. In a prototype, H highlights controls and R restarts. Desktop and phone preview buttons preserve the current session. Escape closes the active layer.

## Development

Open public/index.html in a modern browser or serve the public folder with a static web server. Vercel builds the site with `npm run build` and publishes only the public directory.

Run `npm ci` once, then `npm run build` after JavaScript changes. The build produces public/site.js and public/cosmos.js. Edit markup and CSS directly in public/. Run `npm test` for Chromium checks or `node qa.mjs https://your-host.example/` against a hosted copy. Set CHROME_PATH if the installed browser is outside the locations checked in browser.mjs.

- main.js handles navigation, the project index, Motion transitions, ScrollTrigger, case study history, résumé, clipboard and audio.
- projects.js contains the gallery metadata and player. prototypes/orbit.js and prototypes/forma.js implement the two playable concepts.
- scenes.js maps scroll positions to camera movement, recalculates the journey when the timeline changes height and adjusts rendering resolution. cosmos.js contains the Three.js renderer, light-path table, GLSL and particle systems.
- The black hole uses a numerical light-path approximation and procedural disk emission. The galaxy, supergiant, supernova, gas giant and lunar transit are artistic models. All four scenes share a WebGL2 canvas. Reduced motion and browsers without WebGL2 use still frames. Run `node renders.mjs` after rebuilding the renderer to refresh landscape and portrait WebP files.
- public/catalyst/ contains four captures of [Catalyst Creative Agency](https://www.catalystcreativ.in/) and a silent clip of the comparison slider.
- public/zaxis/ contains screenshots from [Z AXIS Pharmachine](https://www.zaxispharmachine.com/).
- art.py contains the Blender source for the product illustrations.
