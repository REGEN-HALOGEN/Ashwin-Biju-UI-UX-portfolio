# Ashwin Biju — Portfolio

[View the live portfolio](https://ashwin-biju-portfolio.vercel.app/)

Open public/index.html in a modern browser or serve the public folder with a static web server. Vercel builds the site with `npm run build` and publishes only the public directory.

## Visitor journey

A prospective client needs to judge Ashwin’s front-end work, see an example relevant to their business and get in touch. **Explore work** takes them straight to Catalyst Creative. They can inspect its responsive layouts, watch the slider demonstration, visit the agency website or follow the next project link to Z AXIS. **Let’s talk** leads to email, copy-to-clipboard and social links.

A recruiter can open the résumé summary from the hero, jump to the full timeline or try the Orbit and Forma prototypes. The prototype data lives in memory for that session. No bank or payment service is involved.

The desktop project index responds to scrolling, pointer movement and arrow keys. Narrow or short windows show all four projects in sequence. Add one of these fragments to the portfolio URL to share a case study.

- `#project/catalyst` opens Catalyst Creative Agency
- `#project/z-axis` opens Z AXIS Pharmachine
- `#project/orbit` opens Orbit
- `#project/forma` opens Forma

## Controls

Use the hero arrows, three progress segments or left and right keys to change scenes. Drag the artwork to change the view. Swipe horizontally outside the drag area to switch scenes on touch screens. The small ring in the header cycles the colour theme further down the site. Audio starts muted. The footer motion toggle and scene choice persist in the browser.

Select the cover to view a client gallery or play a prototype. Gallery controls include zoom, arrow keys and swipe. In a prototype, H highlights controls and R restarts. Desktop and phone preview buttons preserve the current session. Escape closes the active layer.

## Development

Run `npm ci` once, then `npm run build` after JavaScript changes. The build produces public/site.js and public/cosmos.js. Edit markup and CSS directly in public/. Run `npm test` for Chromium checks or `node qa.mjs https://your-host.example/` against a hosted copy. Set CHROME_PATH if the installed browser is outside the locations checked in browser.mjs.

- main.js handles navigation, the project index, Motion transitions, ScrollTrigger, case study history, résumé, clipboard and audio.
- projects.js contains the gallery metadata and player. prototypes/orbit.js and prototypes/forma.js implement the two playable concepts.
- scenes.js manages scene selection, gestures, rendering visibility and adaptive resolution. cosmos.js contains the Three.js renderer, light-path table, GLSL and galaxy particles.
- The black hole uses a numerical light-path approximation and procedural disk emission. The solar corona and galaxy use artistic models. All three share one WebGL2 canvas. Reduced motion and browsers without WebGL use static frames. Run `node renders.mjs` after rebuilding the renderer to refresh those WebP files.
- public/catalyst/ contains four captures of [Catalyst Creative Agency](https://www.catalystcreativ.in/) and a silent clip of the comparison slider.
- public/zaxis/ contains screenshots from [Z AXIS Pharmachine](https://www.zaxispharmachine.com/).
- art.py contains the Blender source for the product illustrations.
