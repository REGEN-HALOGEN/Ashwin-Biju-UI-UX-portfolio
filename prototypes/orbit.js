// All data belongs to a single playback session. Restarting creates a fresh ledger.
const pages = ['Overview', 'Accounts', 'Transactions', 'Budgets']
const accounts = ['Everyday', 'Savings']
const numbers = ['4281', '8064']
const categories = ['Housing', 'Food', 'Shopping', 'Transport', 'Other']
const colors = ['#6949ee', '#ff9365', '#4bc2b1', '#ffcd58', '#9aa8ec']
const months = ['May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const icons = {
  Overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  Accounts: '<path d="M20 9H6a3 3 0 0 1 0-6h12v3M3 6v12a3 3 0 0 0 3 3h14z"/><path d="M20 13h-5a2 2 0 0 0 0 4h5"/>',
  Transactions: '<path d="M3 7h18l-4-4M21 17H3l4 4"/>',
  Budgets: '<path d="M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8z"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  bell: '<path d="M5 10a7 7 0 0 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7zM10 20q2 3 4 0"/>',
  date: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  edit: '<path d="m16 4 1-1a3 3 0 0 1 4 4L8 20l-5 1 1-5zM14 6l4 4"/>',
  eye: '<path d="M2 12S6 4 12 4s10 8 10 8-4 8-10 8S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hidden: '<path d="m3 3 18 18M10 4q7-1 12 8l-3 4m-3 3Q8 22 2 12l3-5M9 9a4 4 0 0 0 6 6"/>',
  Everyday: '<path d="M2 9h20L12 3zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
  Savings: '<path d="M6 7q4-5 11-1l4-2-1 6 2 2v4l-3 1-1 4h-3l-1-2h-4l-1 2H6l-1-4q-5-5 1-10ZM3 12q-3-1-1-4m14 3h.1M9 8h3"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9m-6 0h6v6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  Food: '<path d="M4 3v5q0 4 3 4t3-4V3M7 3v18M19 21V3q-5 4-4 11h4"/>',
  Transport: '<path d="m4 10 2-6h12l2 6 2 3v5H2v-5zM4 10h16M6 14h1m10 0h1M5 18v2m14-2v2"/>',
  Shopping: '<path d="M4 7h16l2 14H2L4 7ZM8 10V6a4 4 0 1 1 8 0v4"/>',
  Housing: '<path d="m3 10 9-7 9 7v11H3zM10 21v-7h4v7"/>',
  Other: '<path d="M4 12h.1m7.9 0h.1m7.9 0h.1" stroke-width="3"/>',
  Income: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 12q10 4 20 0M12 13v3"/>',
}
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`
const rupees = new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 })
const money = value => rupees.format(value)
const safe = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const sum = rows => rows.reduce((total, row) => total + row.amount, 0)
const byType = (rows, income) => Math.abs(sum(rows.filter(row => (row.amount > 0) === income)))
const dot = color => `<i class="or-dot" style="--dot:${color}"></i>`
const options = (items, active) => items.map(item => `<option${item === active ? ' selected' : ''}>${item}</option>`).join('')

function initialLedger() {
  // The initial December activity and balances match the original Orbit screens.
  const transactions = [
    [18, 'Swiggy', 'Food', -650, -540, -920],
    [17, 'Studio Linear', 'Income', 18500, 16000, 17000],
    [16, 'Uber', 'Transport', -420, -350, -580],
    [15, 'Spotify Premium', 'Other', -119, -119, -119],
    [14, 'Amazon', 'Shopping', -3450, -2700, -6450],
    [12, 'Zara', 'Shopping', -4050, -3050, -5240],
    [11, 'BigBasket', 'Food', -7850, -7910, -8960],
    [9, 'Metro pass', 'Transport', -3680, -1870, -4280],
    [8, 'Electricity', 'Other', -2781, -2661, -4451],
    [2, 'Rent', 'Housing', -19500, -13400, -19500],
    [1, 'Salary', 'Income', 80000, 63000, 76000]
  ]
  return [7, 6, 5].flatMap((month, index) => transactions.map(([day, name, category, ...amounts]) =>
    ({ month, day, name, category, amount:amounts[index], account:name === 'Studio Linear' ? 1 : 0 })))
}

function merchant(row) {
  const brands = {
    Swiggy: ['#f96812', 'S'], 'Studio Linear': ['#202134', '◒'], Uber: ['#101010', 'Uber'],
    'Spotify Premium': ['#12cd78', '<svg viewBox="0 0 24 24" aria-hidden="true" style="color:#092d21;stroke-width:2.2"><path d="M2 7q10-4 20 1M4 12q8-3 16 1M6 17q6-2 12 1"/></svg>'],
    Amazon: ['#202834', 'a']
  }
  const [bg, content] = Object.hasOwn(brands, row.name) ? brands[row.name] :
    [colors[categories.indexOf(row.category)] || '#077857', icon(row.category)]
  return `<span class="or-merchant" style="background:${bg}${row.name === 'Uber' ? ';font-size:10px' : ''}">${content}</span>`
}

export function mountOrbit(root) {
  const ledger = initialLedger()
  const starting = [292560, 130000].map((balance, index) => balance - sum(ledger.filter(row => row.account === index)))
  const budgets = { 5:60000, 6:60000, 7:60000 }
  let page = 'Overview', month = 7, category = 'All', account = -1, query = '', range = 6
  let covered = false, previousFocus, timer
  const app = document.createElement('div')
  app.className = 'orbit-app'
  root.replaceChildren(app)
  const get = selector => app.querySelector(selector)
  const rows = (index = month) => ledger.filter(row => row.month === index).sort((a, b) => b.day - a.day)
  const balance = (index, until = month) => starting[index] + sum(ledger.filter(row => row.account === index && row.month <= until))
  const display = value => covered ? '••••••' : money(value)
  const expenses = () => byType(rows(), false)
  const monthName = () => months[month]
  const total = until => balance(0, until) + balance(1, until)

  app.innerHTML = `
    <div class="or-surface">
      <button class="or-logo" data-page="Overview" aria-label="Orbit overview">
        <svg viewBox="0 0 36 36" aria-hidden="true"><g transform="rotate(38 18 18)" stroke-width="3.1"><circle cx="18" cy="18" r="15"/><ellipse cx="18" cy="18" rx="9" ry="15"/><path d="M18 3v30"/></g></svg>Orbit
      </button>
      <div class="or-tabs" role="navigation" aria-label="Orbit">
        ${pages.map(label => `<button data-page="${label}">${icon(label)}${label}</button>`).join('')}
      </div>
      <div class="or-tools">
        <button data-action="search" aria-label="Search transactions">${icon('search')}</button>
        <button data-action="alerts" aria-label="Notifications" class="or-unread">${icon('bell')}</button>
        <button data-action="profile" aria-label="View profile">AB</button>
      </div>
      <div class="or-scroll"><div class="or-content"></div></div>
    </div>
    <div class="or-toast" role="status"></div>`

  function balanceCard() {
    const difference = (total(month) - total(month - 1)) / Math.abs(total(month - 1)) * 100
    const change = difference.toFixed(1)
    return `<div class="or-card or-balance">
      <div class="or-inline">Total balance<button data-action="privacy" aria-label="${covered ? 'Show' : 'Hide'} balances">${icon(covered ? 'hidden' : 'eye')}</button></div>
      <strong class="or-total">${display(total(month))}</strong>
      <div class="or-inline or-growth">${Number.isFinite(difference) ? `<strong class="${difference < 0 ? 'or-negative' : ''}">${icon('trend')}${difference >= 0 ? '+' : ''}${change}%</strong> vs last month` : 'Balance this month'}</div>
      <div class="or-wallets">${accounts.map((name, index) => `
        <button data-account="${index}"><span class="or-bank">${icon(name)}</span><span>${name} · ${numbers[index]}<b>${display(balance(index))}</b></span></button>`).join('')}</div>
    </div>`
  }

  function chart() {
    const history = [[67000, 37000], [72000, 35000], [56000, 27500], [76500, 41000], [61000, 24800]]
    for (let index = 5; index <= month; index++) history.push([byType(rows(index), true), byType(rows(index), false)])
    const values = history.slice(-range)
    const scale = Math.max(120000, Math.ceil(Math.max(...values.flat()) / 40000) * 40000)
    const lines = ['#6845ef', '#f88a55'].map((color, series) => {
      const points = values.map((pair, i) => [i * 500 / (range - 1), 140 - 140 * pair[series] / scale])
      let path = 'M' + points[0]
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i], [lastX, lastY] = points[i - 1]
        const mid = (lastX + x) / 2
        path += ` C${mid},${lastY} ${mid},${y} ${x},${y}`
      }
      return `<linearGradient id="or-fill-${series}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".19"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient>
        <path d="${path} V140 H0 Z" fill="url(#or-fill-${series})"/>
        <path d="${path}" stroke="${color}" stroke-width="2.7" vector-effect="non-scaling-stroke" class="or-line" pathLength="1"/>`
    }).join('')
    return `<div class="or-card or-flow">
      <div class="or-title"><h3>Cash flow</h3><select aria-label="Cash flow period" data-field="range">${options(['6 months','3 months'], range + ' months')}</select></div>
      <div class="or-stats">${['Income','Expenses'].map((label, i) => `<div>${dot(i ? colors[1] : colors[0])}${label}<b data-total="${i}">${money(values[range - 1][i])}</b></div>`).join('')}</div>
      <div class="or-graph">
        <div class="or-y">${[4,3,2,1,0].map(i => `<span>${i ? (scale * i / 4000) + 'k' : '0'}</span>`).join('')}</div>
        <div class="or-plot">
          <svg viewBox="0 0 500 140" preserveAspectRatio="none" stroke="none" aria-hidden="true">${lines}</svg>
          ${values.map(([income, spent], i) => {
            const label = months[month - range + 1 + i]
            return `<button style="--point:${i * 100 / (range - 1)}%;--a:${1 - income / scale};--b:${1 - spent / scale}" data-values="${income},${spent}" aria-pressed="${i === range - 1}" aria-label="${label}, income ${money(income)}, expenses ${money(spent)}"><span>${label.slice(0,3)}</span></button>`
          }).join('')}
        </div>
      </div>
    </div>`
  }

  function transactions(list) {
    if (!list.length) return `<div class="or-empty">${icon('search')}<b>No matching transactions</b><button class="or-link" data-page="Transactions">Clear search and filters</button></div>`
    return list.map(row => `<button class="or-row" data-row="${ledger.indexOf(row)}">
      ${merchant(row)}
      <span><b>${safe(row.name)}</b><small>${row.day} ${months[row.month].slice(0, 3)} 2026</small></span>
      <span class="or-category">${row.category}</span>
      <strong class="${row.amount > 0 ? 'or-plus' : ''}">${row.amount > 0 ? '+' : '−'}${money(Math.abs(row.amount))}</strong>
    </button>`).join('')
  }

  function filtered() {
    return transactions(rows().filter(row => (category === 'All' || category === row.category) &&
      (account === -1 || account === row.account) && row.name.toLowerCase().includes(query.trim().toLowerCase())))
  }

  function activity() {
    return `<div class="or-card or-history">
      <h3>Activity for ${monthName()}</h3>
      <input type="search" data-field="query" maxlength="60" placeholder="Search transactions" aria-label="Search transactions" value="${safe(query)}">
      <div class="or-filters" role="group" aria-label="Category">${['All', ...categories, 'Income'].map(label => `<button data-filter="${label}" aria-pressed="${category === label}">${label}</button>`).join('')}</div>
      <div class="or-filters" role="group" aria-label="Account">${['Both accounts', ...accounts].map((label, i) => `<button data-wallet="${i - 1}" aria-pressed="${account === i - 1}">${label}</button>`).join('')}</div>
      <div class="or-results" aria-live="polite">${filtered()}</div>
    </div>`
  }

  function budgetCard() {
    const spent = expenses(), cap = budgets[month], ratio = Math.round(spent * 100 / cap)
    let offset = 0
    const amounts = categories.map(label => -sum(rows().filter(row => row.category === label)))
    const slices = amounts.map((amount, index) => {
      const start = offset
      offset += amount * 100 / spent
      const gap = Math.min(.4, (offset - start) / 3)
      return `white ${start}% ${start + gap}%,${colors[index]} ${start + gap}% ${offset - gap}%,white ${offset - gap}% ${offset}%`
    })
    return `<div class="or-card or-budget">
      <div class="or-title"><h3>Monthly budget</h3><button class="or-small" data-action="budget">${icon('edit')}Edit budget</button></div>
      <div class="or-breakdown">
        <div class="or-wheel" style="background:conic-gradient(${slices.join(',')})"><span>${ratio > 999 ? '<strong>Over</strong>budget' : `<strong>${ratio}%</strong>Spent`}</span></div>
        <div class="or-legend">${categories.map((name, i) => `<button data-category="${name}">${dot(colors[i])}${name}<b>${money(amounts[i])}</b></button>`).join('')}</div>
      </div>
      <div class="or-progress ${cap < spent ? 'or-over' : ''}">
        <div class="or-title"><span><b>${money(spent)}</b> of ${money(cap)}</span><b>${money(Math.abs(cap - spent))} ${cap < spent ? 'over' : 'left'}</b></div>
        <div class="or-bar"><i style="width:${Math.min(100, spent * 100 / cap)}%"></i></div>
        ${monthName()} spending across both accounts
      </div>
    </div>`
  }

  function spending() {
    return `<div class="or-card or-spending"><h3>Spending by category</h3>${categories.map((name, index) => {
      const amount = -sum(rows().filter(row => row.category === name))
      const last = -sum(rows(month - 1).filter(row => row.category === name))
      const delta = last ? (amount - last) / last * 100 : null
      const note = delta === null ? (amount * 100 / expenses()).toFixed(1) + '% of expenses' :
        delta === 0 ? 'Same as last month' : `${Math.abs(delta).toFixed(1)}% ${delta > 0 ? 'more' : 'less'} than last month`
      return `<button data-category="${name}" style="--bar:${colors[index]}"><span class="or-title"><b>${name}</b><b>${money(amount)} ${icon('next')}</b></span>
        <span class="or-bar"><i style="width:${amount * 100 / expenses()}%"></i></span>${note}</button>`
    }).join('')}</div>`
  }

  function accountCards() {
    return accounts.map((name, index) => {
      const list = rows().filter(row => row.account === index)
      return `<div class="or-card or-account">
        <div class="or-inline"><span class="or-bank">${icon(name)}</span><h3>${name} · ${numbers[index]}</h3>
          <button data-action="privacy" data-card="${index}" aria-label="${covered ? 'Show' : 'Hide'} balances">${icon(covered ? 'hidden' : 'eye')}</button>
        </div>
        <strong class="or-total">${display(balance(index))}</strong>
        <div class="or-stats"><div>${dot(colors[0])}Income<b>${money(byType(list, true))}</b></div><div>${dot(colors[1])}Expenses<b>${money(byType(list, false))}</b></div></div>
        <div class="or-title"><h3>Recent activity</h3><button class="or-link" data-account="${index}">View all</button></div>
        ${transactions(list.slice(0, 4))}
      </div>`
    }).join('')
  }

  function render({ reset = false, focus = false } = {}) {
    const main = get('.or-content')
    for (const tab of get('.or-tabs').children) {
      if (tab.dataset.page === page) tab.setAttribute('aria-current', 'page')
      else tab.removeAttribute('aria-current')
    }
    const content = {
      Overview: () => balanceCard() + chart() + `
        <div class="or-card or-recent"><div class="or-title"><h3>Recent transactions</h3><button class="or-link" data-page="Transactions">View all</button></div>${transactions(rows().slice(0, 5))}</div>` + budgetCard(),
      Accounts: accountCards, Transactions: activity, Budgets: () => budgetCard() + spending()
    }
    main.innerHTML = `
      <div class="or-page-title">
        <h3 tabindex="-1">${page}</h3>
        <label class="or-dates">${icon('date')}<span>${monthName()} 2026</span><span>${monthName().slice(0,3)} 2026</span>${icon('down')}
          <select aria-label="Statement month" data-field="month">${[7, 6, 5].map(index => `<option value="${index}"${index === month ? ' selected' : ''}>${months[index]} 2026</option>`).join('')}</select>
        </label>
        <button class="or-primary" data-action="add" aria-label="Add transaction">${icon('plus')}<span>Add transaction</span></button>
      </div>
      <div class="or-grid${reset ? ' or-enter' : ''}">${content[page]()}</div>
      <div class="or-bottom">Orbit &nbsp; / &nbsp; Demo data<button class="or-link" data-action="study">View UX case study</button></div>`
    if (reset) get('.or-scroll').scrollTop = 0
    if (focus) get('.or-page-title h3').focus({ preventScroll:true })
  }

  function go(destination, filter = 'All', wallet = -1) {
    closeSheet()
    page = destination
    category = filter
    account = wallet
    query = ''
    render({ reset:true, focus:true })
  }

  function closeSheet() {
    const shade = get('.or-shade')
    if (!shade) return
    shade.remove()
    get('.or-surface').inert = false
    previousFocus?.focus({ preventScroll:true })
  }

  function sheet(title, body) {
    previousFocus = document.activeElement
    get('.or-surface').inert = true
    app.insertAdjacentHTML('beforeend', `<div class="or-shade">
      <div class="or-sheet" role="dialog" aria-modal="true" aria-labelledby="or-title">
        <div class="or-title"><h3 id="or-title">${title}</h3><button data-action="close" aria-label="Close panel">${icon('close')}</button></div>
        ${body}
      </div></div>`)
    const field = get('.or-sheet input')
    ;(field || get('.or-sheet button')).focus({ preventScroll:true })
    field?.select()
  }

  function showDetails(row) {
    sheet('Transaction details', `
      <div class="or-amount">${merchant(row)}<b>${safe(row.name)}</b><strong class="${row.amount > 0 ? 'or-plus' : ''}">${money(row.amount)}</strong></div>
      <div class="or-detail">Date<b>${row.day} ${months[row.month]} 2026</b></div>
      <div class="or-detail">Account<b>${accounts[row.account]} · ${numbers[row.account]}</b></div>
      <div class="or-detail">Category<b>${row.category}</b></div>
      <button class="or-primary" data-category="${row.category}">View ${row.category.toLowerCase()} transactions</button>`)
  }

  function addForm() {
    const date = '2026-' + (month + 5) + '-'
    sheet('Add transaction', `
      <form data-type="add">
        <label>Name or merchant<input name="merchant" maxlength="38" pattern=".*\\S.*" placeholder="e.g. Coffee shop" required autocomplete="off"></label>
        <label>Amount (₹)<input type="number" name="amount" placeholder="0" inputmode="numeric" min="1" max="999999" required></label>
        <label>Category<select name="category">${options([...categories, 'Income'], category === 'All' ? 'Food' : category)}</select></label>
        <label>Account<select name="account">${options(accounts, accounts[Math.max(0, account)])}</select></label>
        <label>Date<input type="date" name="date" min="${date}01" max="${date}${month === 6 ? 30 : 31}" required value="${date}19"></label>
        <p>Choose Income for money received. All other categories count as expenses.</p>
        <button class="or-primary" type="submit">Save transaction</button>
      </form>`)
  }

  function notice(text) {
    const toast = get('.or-toast')
    toast.textContent = text
    clearTimeout(timer)
    timer = setTimeout(() => { toast.textContent = '' }, 2600)
  }

  const actions = {
    close:closeSheet, add:addForm,
    search() { go('Transactions'); get('[data-field="query"]').focus() },
    privacy(button) {
      covered = !covered
      if (page === 'Accounts') {
        get('.or-grid').innerHTML = accountCards()
        get(`[data-card="${button.dataset.card}"]`).focus({ preventScroll:true })
      } else {
        get('.or-balance').outerHTML = balanceCard()
        get('[data-action="privacy"]').focus({ preventScroll:true })
      }
    },
    alerts() {
      get('[data-action="alerts"]').classList.remove('or-unread')
      const difference = budgets[month] - expenses()
      sheet('Notifications', `<h4>${monthName()} budget</h4><p>${difference < 0 ? 'You’re ' + money(-difference) + ' over budget.' : 'You have ' + money(difference) + ' left to spend.'}</p>
        <button class="or-primary" data-page="Budgets">Review budget</button>`)
    },
    profile() {
      sheet('Your profile', `<div class="or-detail">Profile<b>Ashwin Biju</b></div><div class="or-detail">Currency<b>Indian rupee (₹)</b></div>
        <p>This prototype uses sample data. Changes last until you restart or leave Orbit.</p>
        <button class="or-primary" data-page="Accounts">View accounts</button>`)
    },
    budget() {
      sheet('Edit budget', `<form data-type="budget"><p>You’ve spent ${money(expenses())} across both accounts in ${monthName()}.</p>
        <label>Monthly budget (₹)<input name="amount" type="number" inputmode="numeric" value="${budgets[month]}" min="1" max="9999999" required></label>
        <button class="or-primary" type="submit">Save budget</button></form>`)
    },
    study() {
      sheet('Designing Orbit', `<h4>How much can I still spend?</h4><p>I paired balances with monthly spending so the money left in a budget is visible alongside the money in the bank.</p>
        <h4>From a total to a purchase</h4><p>Select a budget category to see the transactions behind it. Search and account filters work together to narrow the list further.</p>
        <h4>A smaller screen</h4><p>On mobile I moved the budget above recent activity and placed navigation at the bottom, within reach of a thumb.</p>
        <button class="or-primary" data-page="Budgets">Explore budgets</button>`)
    }
  }

  app.addEventListener('click', event => {
    if (event.target.matches('.or-shade')) return closeSheet()
    const button = event.target.closest('button')
    if (!button) return
    const data = button.dataset
    if (data.action) return actions[data.action](button)
    if (data.page) return go(data.page)
    if (data.account) return go('Transactions', 'All', +data.account)
    if (data.category) return go('Transactions', data.category)
    if (data.row) return showDetails(ledger[+data.row])
    if (data.filter || data.wallet) {
      if (data.filter) category = data.filter
      else account = +data.wallet
      for (const item of button.parentElement.children) item.setAttribute('aria-pressed', item === button)
      get('.or-results').innerHTML = filtered()
    }
    if (data.values) {
      for (const item of app.querySelectorAll('[data-values]')) item.setAttribute('aria-pressed', item === button)
      data.values.split(',').forEach((value, index) => { get(`[data-total="${index}"]`).textContent = money(+value) })
    }
  })

  app.addEventListener('input', ({ target }) => {
    if (target.dataset.field === 'query') {
      query = target.value
      get('.or-results').innerHTML = filtered()
    }
  })

  app.addEventListener('change', ({ target }) => {
    if (target.dataset.field === 'month') {
      month = +target.value
      render({ reset:true })
      get('[data-field="month"]').focus({ preventScroll:true })
    }
    if (target.dataset.field === 'range') {
      range = parseInt(target.value, 10)
      get('.or-flow').outerHTML = chart()
      get('[data-field="range"]').focus({ preventScroll:true })
    }
  })

  app.addEventListener('submit', event => {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.target))
    if (event.target.dataset.type === 'budget') {
      budgets[month] = +fields.amount
      closeSheet()
      get('.or-budget').outerHTML = budgetCard()
      get('[data-action="budget"]').focus({ preventScroll:true })
      notice('Budget updated')
    } else {
      ledger.unshift({ month, day:+fields.date.slice(-2), name:fields.merchant.trim(), category:fields.category,
        account:accounts.indexOf(fields.account), amount:+fields.amount * (fields.category === 'Income' ? 1 : -1) })
      go('Transactions')
      notice('Transaction added')
    }
  })

  app.addEventListener('keydown', event => {
    const panel = get('.or-sheet')
    if (!panel) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeSheet()
    } else if (event.key === 'Tab') {
      const controls = panel.querySelectorAll('button, input, select')
      const first = controls[0], last = controls[controls.length - 1]
      if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }
  })

  render({ reset:true })
  return () => { clearTimeout(timer); app.remove() }
}
