// Shared by the portfolio dialogs and the standalone HTML pages.
// IDs are also used by the gallery and prototype player.
export const order=[3,2,0,1]
export const studies=[
 {
  name:'Orbit', slug:'orbit', file:'orbit-finance-dashboard.html',
  title:'Orbit Finance Dashboard – UI/UX Case Study | Ashwin Biju',
  summary:'Explore Ashwin Biju’s interactive finance dashboard. Track spending, filter transactions and change a monthly budget in the Orbit UI/UX prototype.',
  type:'UI/UX concept · Personal finance',
  subject:'Finance dashboard design',
  lead:'A balance on its own can hide a month of heavy spending. I designed Orbit so you can go from “How much do I have?” to “Where did it go?” without leaving the dashboard.',
  image:'overview.webp', alt:'Orbit finance dashboard with account balances, monthly spending and a budget breakdown', width:1260, height:980,
  sections:[
   ['One overview, two levels of detail','I paired income and spending in the same chart. The budget shows what’s left in rupees as well as a percentage. Category labels make the chart readable without relying on colour alone.'],
   ['From a category to a purchase','The transactions view puts merchant search next to account and category filters. If a total looks high, you can narrow the list to one account, find the merchant and open the individual purchase.'],
   ['Trying a different budget','The prototype lets you edit the monthly limit. Keeping the spending total in view makes it easier to see how that one change affects the amount left to spend.']
  ]
 },
 {
  name:'Kesarā', slug:'kesara', file:'kesara-perfumery.html',
  title:'Kesarā Perfume Store – E-commerce UX Design | Ashwin Biju',
  summary:'Try Ashwin Biju’s responsive perfume store prototype. Follow a two-question scent finder, compare four fragrances and explore checkout on mobile or desktop.',
  type:'Figma · Responsive e-commerce',
  subject:'Perfume store UX design',
  lead:'How do you choose a fragrance without smelling it? I designed Kesarā, an Indian perfumery concept, around two ways to shop. You can go straight to a perfume or follow a scent finder built around familiar memories.',
  image:'kesara/desktop.jpg', alt:'Kesarā storefront featuring the Gulab fragrance and a link to explore the collection', width:1440, height:900,
  sections:[
   ['From a memory to a scent','Start with a garden in bloom or the earth after rain. A second choice narrows the suggestion. A soft, dewy garden leads to Gulab, while a richer floral choice leads to Mogra. You can go back and change your first answer.'],
   ['From discovery to checkout','Compare the four fragrances, save a favourite or try the discovery set. The prototype carries your selection through the bag, delivery details and order review. Use the sample details to try checkout. No order is placed.'],
   ['Desktop and mobile','The wide layout pairs the fragrance story with a landscape photograph. On a phone, the portrait crop keeps the bottle and the shopping actions together.']
  ]
 },
 {
  name:'Z AXIS', slug:'z-axis', file:'z-axis-pharmachine.html',
  title:'Z AXIS Pharmachine – Next.js Website | Ashwin Biju',
  summary:'See how Ashwin Biju built a responsive industrial website for Z AXIS Pharmachine with a Next.js machinery catalogue, reusable React components and enquiry forms.',
  type:'Front-end development · Nov 2025 – Jan 2026',
  subject:'Industrial website development',
  lead:'I built a responsive website for Z AXIS Pharmachine, connecting its machinery catalogue, company information and sales enquiries across more than ten pages.',
  image:'zaxis/systems.webp', alt:'Z AXIS machinery catalogue comparing the Pro, Pre and Core systems', width:2160, height:1350,
  sections:[
   ['From comparing machines to making an enquiry','A buyer can browse the equipment by system and move from a product page to contacting the team. I connected three enquiry forms to SMTP so the details could reach the business by email.'],
   ['One system across 10+ pages','I built over 20 reusable components using Next.js, React, TypeScript and Tailwind CSS. The catalogue and company pages share the same navigation and visual language. I used GSAP and Framer Motion for page interactions.'],
   ['Making product pages discoverable','I implemented server-side rendering, page metadata, JSON-LD, Open Graph, a sitemap and robots.txt. Automated builds on Vercel handled deployment.']
  ]
 },
 {
  name:'Catalyst Creative', slug:'catalyst', file:'catalyst-creative.html',
  title:'Catalyst Creative Agency – Web Design Case Study | Ashwin Biju',
  summary:'Explore the responsive website Ashwin Biju built for Catalyst Creative Agency, including a draggable comparison, mobile navigation and strategy call booking.',
  type:'Front-end development · Agency website',
  subject:'Creative agency website',
  lead:'I built the website for Catalyst Creative Agency. Founders can explore the agency’s approach to social media, compare services and book a strategy call.',
  image:'catalyst/home.webp', alt:'Catalyst Creative Agency homepage with a strategy call booking option', width:2160, height:1350,
  sections:[
   ['Two ways into the site','Someone ready to talk can book a call from the opening screen. For a founder still weighing their options, the navigation follows the page from the agency’s approach to its services, work and case studies.'],
   ['Drag to sharpen','The interaction shows what a clear message does for a brand. Moving the divider trades a wall of competing words for one focused beam of light.',
    '<video controls muted loop playsinline preload="none" poster="catalyst/insight.webp" aria-label="Silent demonstration of the Drag to Sharpen interaction" src="catalyst/sharpen.webm"></video>'],
   ['Making room on a phone','On smaller screens the headline wraps and the introduction moves above the calls to action. The compact navigation stays within thumb reach at the bottom.']
  ]
 }
]

export function story(study,heading){
 return study.sections.map(([title,body,media=''])=>
  `<${heading}>${title}</${heading}><p>${body}</p>${media}`
 ).join('\n')
}
