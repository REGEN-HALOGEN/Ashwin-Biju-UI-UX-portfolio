const finishes = {
  ember: { name: 'Ember', keywords: 'orange coral terracotta' },
  moss: { name: 'Moss', keywords: 'green olive sage' }
}
const colours = Object.keys(finishes)
const price = 18900
const rupees = amount => '₹' + amount.toLocaleString('en-IN')
const iconPaths = {
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  heart: '<path d="M12 20.5C9 18 2.7 13.8 2.7 8.5c0-5.2 6.1-7.2 9.3-2.7 3.2-4.5 9.3-2.5 9.3 2.7 0 5.3-6.3 9.5-9.3 12Z"/>',
  bag: '<path d="m4.6 7.5-1 12a1.3 1.3 0 0 0 1.3 1.4h14.2a1.3 1.3 0 0 0 1.3-1.4l-1-12z"/><path d="M8.4 10V6.3a3.6 3.6 0 0 1 7.2 0V10"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  next: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  clear: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  truck: '<path d="M3 17V5h12v12M9 17h6m0-9h3l4 5v4h-2M3 17h2"/><circle cx="7" cy="17" r="2"/><circle cx="17.5" cy="17" r="2"/>'
}
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name]}</svg>`
const button = (action, content, cls = '', attrs = '') =>
  `<button type="button" class="${cls}" data-forma="${action}" ${attrs}>${content}</button>`
const thumbnail = key => `<img src="${key}.webp" alt="Luna Chair in ${finishes[key].name}" width="880" height="880">`
const dot = key => `<i aria-hidden="true" class="fo-dot fo-${key}"></i>`

// All state belongs to this play session. Checkout never requests customer data.
export function mountForma(root) {
  let page = 'product', current = 'ember', source = 'collection', bagFrom = 'product'
  let query = '', filter = '', express = false, expanded = false
  const saved = new Set()
  const bag = { ember: 0, moss: 0 }
  const totalItems = () => bag.ember + bag.moss
  const delivery = () => express ? 750 : 0
  const app = document.createElement('div')
  app.className = 'forma-app'
  app.innerHTML = '<div class="fo-scroll"><div class="fo-bar"></div><div class="fo-main" tabindex="-1"></div></div><span role="status" class="fo-status"></span>'
  root.replaceChildren(app)
  const get = selector => app.querySelector(selector)
  const main = get('.fo-main'), scroll = get('.fo-scroll')
  const announce = message => { get('.fo-status').textContent = message }
  const focus = target => target?.focus({ preventScroll: true })
  const swatch = key => button('colour', dot(key) + finishes[key].name, 'fo-chip',
    `data-colour="${key}" aria-label="${finishes[key].name}" aria-pressed="${current === key}"`)
  const save = key => button('save', icon('heart'), 'fo-icon fo-save',
    `data-colour="${key}" aria-label="Save ${finishes[key].name} chair" aria-pressed="${saved.has(key)}"`)
  const link = (action, label) => button(action, icon('back') + label, 'fo-link')
  const primary = (action, label, glyph = 'next') => button(action, label + icon(glyph), 'fo-primary')

  function bar() {
    get('.fo-bar').innerHTML = `
      ${button('home', 'Forma<sup>®</sup>', 'fo-brand', 'aria-label="Forma home"')}
      ${button('collection', 'Shop all', 'fo-shop')}
      ${button('search', icon('search'), 'fo-icon', 'aria-label="Search collection"')}
      ${button('saved', icon('heart') + (saved.size ? '<i></i>' : ''), 'fo-icon fo-saved', `aria-label="Saved items, ${saved.size}"`)}
      ${button('bag', icon('bag') + (totalItems() ? `<b>${totalItems()}</b>` : ''), 'fo-icon fo-bag', `aria-label="Your bag, ${totalItems()} items"`)}`
  }

  function product() {
    return `
      <div class="fo-product">
        <div class="fo-visual">
          ${button('zoom', colours.map(thumbnail).join(''), 'fo-photo', 'aria-label="Zoom chair image" aria-pressed="false"')}
          ${save(current)}
          ${button('return', icon('back'), 'fo-icon fo-return', `aria-label="Back to ${source}"`)}
          <div class="fo-slide" aria-hidden="true"><i></i><i></i></div>
        </div>
        <div class="fo-info">
          <div class="fo-eyeline">Lounge collection</div>
          <div class="fo-product-heading"><h3>Luna Chair</h3><strong>${rupees(price)}</strong></div>
          <p>Rounded arms and a deep, cushioned seat in a soft woven fabric.</p>
          <div class="fo-swatches" role="group" aria-label="Upholstery colour">${colours.map(swatch).join('')}</div>
          ${primary('add', 'Add to bag', 'plus')}
          <div class="fo-delivery">${icon('truck')} Free standard delivery</div>
          ${button('care', 'Materials &amp; care' + icon(expanded ? 'minus' : 'plus'), 'fo-care', `aria-expanded="${expanded}"`)}
          <p class="fo-care-text" ${expanded ? '' : 'hidden'}>Woven upholstery, foam cushions and a timber base. Vacuum gently with a brush attachment. Blot spills with a dry cloth.</p>
        </div>
      </div>`
  }

  function collection() {
    const favourites = page === 'saved'
    return `
      <div class="fo-list">
        ${link('product', 'Back to chair')}
        <h3>${favourites ? 'Saved items' : 'Shop all'}</h3>
        ${favourites ? '' : `
          <div class="fo-search">
            ${icon('search')}
            <input type="search" placeholder="Search chairs or colours" aria-label="Search chairs or colours" autocomplete="off" maxlength="70">
          </div>
          <div class="fo-filters" role="group" aria-label="Filter by colour">
            ${['', ...colours].map(key => button('filter', key ? dot(key) + finishes[key].name : 'All', 'fo-chip',
              `data-colour="${key}" aria-pressed="${filter === key}"`)).join('')}
          </div>`}
        <div class="fo-results"></div>
      </div>`
  }

  function results() {
    const favourites = page === 'saved'
    const terms = query.toLowerCase().trim().split(/\s+/)
    const matches = colours.filter(key => {
      if (favourites) return saved.has(key)
      const words = 'luna chair chairs lounge armchair ' + key + ' ' + finishes[key].keywords
      return (!filter || key === filter) && terms.every(term => words.includes(term))
    })
    get('.fo-results').innerHTML = matches.map(key => `
      <div class="fo-card">
        ${button('view', `<div>${thumbnail(key)}</div><strong>Luna Chair</strong><span>${dot(key)}${finishes[key].name}</span><b>${rupees(price)}</b>`,
          'fo-card-body', `data-colour="${key}" aria-label="View Luna Chair in ${finishes[key].name}"`)}
        ${save(key)}
      </div>`).join('') || empty(favourites ? 'No favourites yet' : 'No matching chairs', favourites ? 'Save a chair with the heart on its photo.' : 'Try another colour or clear your search.', favourites ? 'Shop all' : 'Clear filters')
    announce(`${matches.length} ${matches.length === 1 ? 'colour' : 'colours'} found`)
  }

  function empty(title, copy, action) {
    return `<div class="fo-empty"><strong>${title}</strong><p>${copy}</p>${primary('collection', action)}</div>`
  }

  function items(editing) {
    return colours.filter(key => bag[key]).map(key => `
      <div class="fo-item" data-colour="${key}">
        ${thumbnail(key)}
        <div>
          <div class="fo-line"><strong>Luna Chair</strong><b>${rupees(price * bag[key])}</b></div>
          <span>${dot(key)}${finishes[key].name}${editing ? '' : ' × ' + bag[key]}</span>
          ${editing ? `
            <div class="fo-line">
              <div class="fo-stepper">
                ${button('less', icon('minus'), '', `aria-label="Decrease ${key} quantity" ${bag[key] === 1 ? 'disabled' : ''}`)}
                <b>${bag[key]}</b>
                ${button('more', icon('plus'), '', `aria-label="Increase ${key} quantity"`)}
              </div>
              ${button('remove', 'Remove', 'fo-remove', `aria-label="Remove ${key} chair"`)}
            </div>` : ''}
        </div>
      </div>`).join('')
  }

  function order() {
    const editing = page === 'bag'
    const subtotal = totalItems() * price
    const shipOption = (fast, title, time) => button(fast ? 'express' : 'standard',
      `<i></i><span><strong>${title}</strong><small>${time}</small></span><b>${fast ? rupees(750) : 'Free'}</b>`, 'fo-option', `aria-pressed="${express === fast}"`)
    return `
      <div class="fo-order${editing ? '' : ' fo-checkout'}">
        ${editing ? link('continue', 'Continue shopping') : link('bag', 'Back to bag')}
        <h3>${editing ? 'Your bag' : 'Checkout'}</h3>
        ${!subtotal ? empty('Your bag is empty', 'Explore the Luna collection to get started.', 'Shop all') : `
        <div class="fo-order-grid">
          <div class="fo-items">
            ${items(editing)}
            ${editing ? '' : `
            <div class="fo-shipping" role="group" aria-label="Delivery options">
              <strong>Delivery</strong>
              ${shipOption(false, 'Standard', '5–7 business days')}
              ${shipOption(true, 'Express', '2–3 business days')}
            </div>`}
          </div>
          <div class="fo-total">
            <div class="fo-line">Subtotal <span>${rupees(subtotal)}</span></div>
            <div class="fo-line">${express ? 'Express delivery' : 'Standard delivery'} <span>${express ? rupees(delivery()) : 'Free'}</span></div>
            <div class="fo-line"><strong>Total</strong> <strong>${rupees(subtotal + delivery())}</strong></div>
            ${editing ? primary('checkout', 'Checkout') : primary('confirm', 'Confirm demo', 'check')}
            ${editing ? '' : '<p>Demo only. No payment or order will be processed.</p>'}
          </div>
        </div>`}
      </div>`
  }

  function complete() {
    return `<div class="fo-done">
      <div class="fo-tick">${icon('check')}</div>
      <h3>Demo complete</h3>
      <p>You’ve reached the end of checkout.<br>No order was placed or payment taken.</p>
      ${primary('home', 'Back to Forma')}
    </div>`
  }

  function show(view, initial = false) {
    page = view
    bar()
    main.dataset.colour = current
    main.classList.remove('fo-updating')
    main.innerHTML = ({ product, collection, saved: collection, bag: order, checkout: order, complete })[page]()
    if (page === 'collection') get('input').value = query
    if (page === 'collection' || page === 'saved') results()
    scroll.scrollTop = 0
    if (!initial) focus(main)
  }

  function choose(key) {
    current = key
    main.dataset.colour = key
    for (const chip of app.querySelectorAll('.fo-swatches button')) chip.setAttribute('aria-pressed', chip.dataset.colour === key)
    get('.fo-save').outerHTML = save(key)
    announce(`Luna Chair in ${finishes[key].name}`)
  }

  // Keep the chair visually connected as it moves between screens.
  function moveChair(view, photo, target) {
    const from = photo.getBoundingClientRect()
    show(view)
    if (app.closest('.still') || matchMedia('(prefers-reduced-motion: reduce)').matches ||
      from.top < get('.fo-bar').getBoundingClientRect().bottom - 1) return
    const destination = get(target)
    const to = destination.getBoundingClientRect()
    if (!to.width || !to.height) return
    const dx = from.left + from.width / 2 - to.left - to.width / 2
    const dy = from.top + from.height / 2 - to.top - to.height / 2
    const scale = Math.min(from.width / to.width, from.height / to.height)
    destination.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      { transform: 'none' }
    ], { duration: 470, easing: 'cubic-bezier(.22,.82,.24,1)' })
  }

  function updateOrder(action, key) {
    const before = scroll.scrollTop
    bar()
    main.classList.add('fo-updating')
    main.innerHTML = order()
    scroll.scrollTop = before
    const target = key ? get(`.fo-item[data-colour="${key}"] [data-forma="${action}"]:enabled`) : get(`[data-forma="${action}"]`)
    focus(target || get('.fo-stepper button:enabled') || get('.fo-empty button') || main)
    announce(`Bag total ${rupees(price * totalItems() + delivery())}`)
  }

  app.addEventListener('input', event => {
    if (event.target.type !== 'search') return
    query = event.target.value
    results()
  })
  app.addEventListener('click', event => {
    const control = event.target.closest('[data-forma]')
    if (!control) return
    const action = control.dataset.forma
    const key = control.closest('[data-colour]')?.dataset.colour
    switch (action) {
      case 'home':
        current = 'ember'
        source = 'collection'
        query = filter = ''
        expanded = false
        show('product')
        break
      case 'collection':
      case 'search':
        query = filter = ''
        show('collection')
        if (action === 'search') focus(get('input'))
        break
      case 'saved': show('saved'); break
      case 'product': show('product'); break
      case 'filter':
        filter = key
        for (const chip of app.querySelectorAll('.fo-filters button')) chip.setAttribute('aria-pressed', chip.dataset.colour === filter)
        results()
        break
      case 'view':
        source = page
        current = key
        expanded = false
        moveChair('product', control.querySelector('img'), '.fo-visual')
        break
      case 'return': show(source); break
      case 'colour': choose(key); break
      case 'save':
        if (saved.has(key)) saved.delete(key)
        else saved.add(key)
        bar()
        control.setAttribute('aria-pressed', saved.has(key))
        if (page === 'saved') {
          results()
          focus(get('.fo-save') || get('.fo-empty button'))
        }
        announce(`${finishes[key].name} ${saved.has(key) ? 'saved' : 'removed from saved items'}`)
        break
      case 'zoom':
        control.setAttribute('aria-pressed', control.getAttribute('aria-pressed') !== 'true')
        break
      case 'care':
        expanded = !expanded
        control.setAttribute('aria-expanded', expanded)
        control.querySelector('svg').outerHTML = icon(expanded ? 'minus' : 'plus')
        get('.fo-care-text').hidden = !expanded
        if (expanded) scroll.scrollTop = scroll.scrollHeight
        break
      case 'add':
        bag[current]++
        bagFrom = 'product'
        moveChair('bag', get('.fo-visual'), `.fo-item[data-colour="${current}"] img`)
        break
      case 'bag':
        if (!['bag', 'checkout'].includes(page)) bagFrom = page === 'complete' ? 'collection' : page
        show('bag')
        break
      case 'continue': show(bagFrom); break
      case 'less':
      case 'more':
      case 'remove':
        bag[key] = action === 'remove' ? 0 : bag[key] + (action === 'more' ? 1 : -1)
        if (!totalItems()) express = false
        updateOrder(action, key)
        break
      case 'checkout': show('checkout'); break
      case 'standard':
      case 'express':
        express = action === 'express'
        updateOrder(action)
        break
      case 'confirm':
        bag.ember = bag.moss = 0
        express = false
        show('complete')
        break
    }
  })
  app.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    const zoom = get('.fo-photo[aria-pressed=true]')
    if (zoom) {
      event.preventDefault()
      zoom.setAttribute('aria-pressed', false)
      focus(zoom)
    }
  })
  let start
  app.addEventListener('touchstart', event => {
    start = event.target.closest('.fo-photo') && event.touches.length === 1 ? event.touches[0] : null
  }, { passive: true })
  app.addEventListener('touchend', event => {
    const end = event.changedTouches[0]
    if (start && Math.abs(start.clientX - end.clientX) > 45 && Math.abs(start.clientY - end.clientY) < 35) {
      choose(current === 'ember' ? 'moss' : 'ember')
    }
    start = null
  }, { passive: true })
  show('product', true)
  return () => app.remove()
}
