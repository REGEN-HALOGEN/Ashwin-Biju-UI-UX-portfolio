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
| Has he built a site like mine? | Browse **Selected work**. [Catalyst Creative](https://ashwin-biju-portfolio.vercel.app/catalyst-creative.html) and [Z AXIS](https://ashwin-biju-portfolio.vercel.app/z-axis-pharmachine.html) appear first. | Leading with two live websites makes it easy to distinguish client work from UI/UX concepts. |
| How does it work on a phone? | Open **View gallery** on Catalyst. The phone layout appears first on small screens. | Visitors can inspect the view most relevant to their device immediately. |
| What did he contribute? | Open **Case study**, watch the *Drag to Sharpen* demonstration and choose **Visit live site**. | The explanation, recording and working site let visitors connect a design decision to its implementation. |
| How do I get in touch? | Close the case study and choose **Let’s talk**. | Visitors can open an email draft, copy the address or connect on LinkedIn. |

### Two shorter paths

- **Hiring review** — Open **Résumé** to view or download the one-page CV, or choose **Full background** to check experience and education. Each case study has a direct link a recruiter can share with a colleague.
- **Interaction review** — In [Kesarā](https://ashwin-biju-portfolio.vercel.app/kesara-perfumery.html), try the scent finder, explore a recommendation and place a demo order. In [Orbit](https://ashwin-biju-portfolio.vercel.app/orbit-finance-dashboard.html), edit a monthly budget and check how much remains. Both demos run locally with sample data.

### From services to evidence

A client can choose a service and open the related case study directly. For example, **E-commerce** opens Kesarā, where the client can try the fragrance finder or inspect the [Figma design](https://www.figma.com/design/EpvL8kJK8U1DqxeKla365o/Kesara?node-id=336137390-2&t=xa6ThdhrlJZofufq-1). The process section traces the same question from a rough flow to a working prototype. The FAQ explains how to send a brief.

### What changed during testing

On desktop, the project index sits beside a large preview. During testing, I clicked **Work** and left the pointer still. As the page scrolled underneath it, Orbit could replace Catalyst before I had chosen a project. I changed the hover behavior to require pointer movement and added a browser check that Catalyst appears first.

On phones, I stacked the projects and placed each project’s actions directly below its preview. Visitors who prefer reduced motion get still artwork and the same navigation.

### How I would evaluate the experience

Automated browser checks cover galleries, prototype tasks, keyboard navigation, scroll restoration and the static fallback. To test whether the design helps people make a decision, I would give first-time visitors three tasks without naming the controls.

1. Find a client website, explain Ashwin’s contribution and locate his email address.
2. Find a project suitable for a hiring manager and share a link that opens it directly.
3. Find a perfume in Kesarā, change the quantity and explain what happened to the total.

I would record where each person clicked first, whether they finished without help and where they hesitated. Those observations would guide the next revision.

## Controls

Scroll in either direction to move through the four scenes. The pointer shifts the view slightly. **Scroll to explore** takes you to the black hole. **Work** skips to the projects. On a phone, open the menu to find Work, About, Services, Experience and Résumé. Audio starts muted. If you enable it on the homepage, a mute button appears next to the logo as you scroll. Use the pause button in the header to switch to still artwork. The browser remembers that choice.

On desktop, scroll through the projects or focus the index and use the up and down arrow keys. Select a cover to view a client gallery or play a prototype. Gallery controls include zoom, arrow keys and swipe. In a prototype, H highlights controls and R restarts. Desktop and phone preview buttons preserve the current session. Escape closes the active layer.

## Development

Open public/index.html in a modern browser or serve the public folder with a static web server. Vercel builds the site with `npm run build` and publishes only the public directory.

Run `npm ci` once, then `npm run build` after changing the homepage, case studies or scripts. The build produces public/site.js, public/cosmos.js, public/orbit.js and public/study.js. Run `npm test` for Chromium checks or `node qa.mjs https://your-host.example/` against a hosted copy. Set CHROME_PATH if the installed browser is outside the locations checked in browser.mjs.

- Edit homepage content in public/index.html outside the generated metadata block. Edit the case studies in studies.mjs. Each study has a standalone HTML page and can open from the homepage without losing your scroll position. Older `#project/` links still work.
- build-pages.mjs generates the homepage metadata, the four standalone pages, favicon.svg, robots.txt and [sitemap.xml](https://ashwin-biju-portfolio.vercel.app/sitemap.xml). It uses the production domain for canonical URLs and social previews. If the domain changes, update the base URL and the expected domain in qa-search.mjs.
- After changing public/mark.svg, run `node build-pages.mjs --render-icon` and commit the updated public/favicon.png. All five pages use this 96×96 PNG for browser tabs and Google Search.
- qa-search.mjs checks that the published pages have unique titles, resolve from the sitemap and work with JavaScript turned off. It also tests the interactive controls on direct visits.
- main.js handles navigation, the project index, Web Animations, scroll-driven previews, case study history, résumé, clipboard and audio.
- projects.js contains the gallery metadata and player. The Orbit concept lives in prototypes/orbit.js. Its script and stylesheet load on first use. The Kesarā export loads on demand in a sandboxed frame from public/kesara/index.html. Its desktop and phone previews are separate so viewing the work list does not load the full prototype.
- scenes.js maps native scrolling to the camera once per animation frame. On touch screens the canvas keeps its full resolution during swipes and uses the large viewport height so moving browser controls only shift the finished layer.
- On desktop, repeated slow frames lower the resolution of the procedural background while the camera moves. The stars and page content stay sharp. The background returns to full resolution at rest. If even the lightest setting repeatedly stalls, the page uses still artwork for the rest of the visit. Pause and re-enable motion to retry. This automatic adjustment is never saved as a preference.
- cosmos.js contains the WebGL2 renderer, light-path table, GLSL and particle systems. The lower-resolution pass uses a reusable framebuffer so the visible canvas only resizes when the viewport changes.
- The black hole uses a numerical light-path approximation and procedural disk emission. The galaxy, supergiant, supernova, gas giant and lunar transit are artistic models. All four scenes share a WebGL2 canvas. Reduced motion and browsers without WebGL2 use still frames. Run `node renders.mjs` after rebuilding the renderer to refresh landscape and portrait WebP files.
- public/preview/ contains small WebP copies of project artwork and the opening galaxy. The work grid requests previews as it approaches the viewport. Keep the original captures for gallery zoom. The animated hero uses the small galaxy preview until WebGL is ready. Motion-disabled visits use full-size stills.
- public/catalyst/ contains four captures of [Catalyst Creative Agency](https://www.catalystcreativ.in/) and a silent clip of the comparison slider.
- public/zaxis/ contains screenshots from [Z AXIS Pharmachine](https://www.zaxispharmachine.com/).
- Inter is used for navigation, section headings and reading text. The hero retains Manrope and IBM Plex Mono. The corresponding font licenses are included in public/.
