var Orbit=(()=>{var P=Object.defineProperty;var ut=Object.getOwnPropertyDescriptor;var pt=Object.getOwnPropertyNames;var ht=Object.prototype.hasOwnProperty;var bt=(n,r)=>{for(var d in r)P(n,d,{get:r[d],enumerable:!0})},vt=(n,r,d,f)=>{if(r&&typeof r=="object"||typeof r=="function")for(let b of pt(r))!ht.call(n,b)&&b!==d&&P(n,b,{get:()=>r[b],enumerable:!(f=ut(r,b))||f.enumerable});return n};var mt=n=>vt(P({},"__esModule",{value:!0}),n);var xt={};bt(xt,{mountOrbit:()=>Mt});var ft=["Overview","Accounts","Transactions","Budgets"],A=["Everyday","Savings"],K=["4281","8064"],k=["Housing","Food","Shopping","Transport","Other"],S=["#6949ee","#ff9365","#4bc2b1","#ffcd58","#9aa8ec"],j=["May","June","July","August","September","October","November","December"],gt={Overview:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',Accounts:'<path d="M20 9H6a3 3 0 0 1 0-6h12v3M3 6v12a3 3 0 0 0 3 3h14z"/><path d="M20 13h-5a2 2 0 0 0 0 4h5"/>',Transactions:'<path d="M3 7h18l-4-4M21 17H3l4 4"/>',Budgets:'<path d="M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8z"/>',search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',bell:'<path d="M5 10a7 7 0 0 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7zM10 20q2 3 4 0"/>',date:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',plus:'<path d="M12 4v16M4 12h16"/>',down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 6 6 6-6 6"/>',edit:'<path d="m16 4 1-1a3 3 0 0 1 4 4L8 20l-5 1 1-5zM14 6l4 4"/>',eye:'<path d="M2 12S6 4 12 4s10 8 10 8-4 8-10 8S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',hidden:'<path d="m3 3 18 18M10 4q7-1 12 8l-3 4m-3 3Q8 22 2 12l3-5M9 9a4 4 0 0 0 6 6"/>',Everyday:'<path d="M2 9h20L12 3zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',Savings:'<path d="M6 7q4-5 11-1l4-2-1 6 2 2v4l-3 1-1 4h-3l-1-2h-4l-1 2H6l-1-4q-5-5 1-10ZM3 12q-3-1-1-4m14 3h.1M9 8h3"/>',trend:'<path d="m3 17 6-6 4 4 8-9m-6 0h6v6"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',Food:'<path d="M4 3v5q0 4 3 4t3-4V3M7 3v18M19 21V3q-5 4-4 11h4"/>',Transport:'<path d="m4 10 2-6h12l2 6 2 3v5H2v-5zM4 10h16M6 14h1m10 0h1M5 18v2m14-2v2"/>',Shopping:'<path d="M4 7h16l2 14H2L4 7ZM8 10V6a4 4 0 1 1 8 0v4"/>',Housing:'<path d="m3 10 9-7 9 7v11H3zM10 21v-7h4v7"/>',Other:'<path d="M4 12h.1m7.9 0h.1m7.9 0h.1" stroke-width="3"/>',Income:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 12q10 4 20 0M12 13v3"/>'},p=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${gt[n]}</svg>`,$t=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}),u=n=>$t.format(n),G=n=>n.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),H=n=>n.reduce((r,d)=>r+d.amount,0),I=(n,r)=>Math.abs(H(n.filter(d=>d.amount>0===r))),D=n=>`<i class="or-dot" style="--dot:${n}"></i>`,J=(n,r)=>n.map(d=>`<option${d===r?" selected":""}>${d}</option>`).join("");function yt(){let n=[[18,"Swiggy","Food",-650,-540,-920],[17,"Studio Linear","Income",18500,16e3,17e3],[16,"Uber","Transport",-420,-350,-580],[15,"Spotify Premium","Other",-119,-119,-119],[14,"Amazon","Shopping",-3450,-2700,-6450],[12,"Zara","Shopping",-4050,-3050,-5240],[11,"BigBasket","Food",-7850,-7910,-8960],[9,"Metro pass","Transport",-3680,-1870,-4280],[8,"Electricity","Other",-2781,-2661,-4451],[2,"Rent","Housing",-19500,-13400,-19500],[1,"Salary","Income",8e4,63e3,76e3]];return[7,6,5].flatMap((r,d)=>n.map(([f,b,c,...$])=>({month:r,day:f,name:b,category:c,amount:$[d],account:b==="Studio Linear"?1:0})))}function ot(n){let r={Swiggy:["#f96812","S"],"Studio Linear":["#202134","\u25D2"],Uber:["#101010","Uber"],"Spotify Premium":["#12cd78",'<svg viewBox="0 0 24 24" aria-hidden="true" style="color:#092d21;stroke-width:2.2"><path d="M2 7q10-4 20 1M4 12q8-3 16 1M6 17q6-2 12 1"/></svg>'],Amazon:["#202834","a"]},[d,f]=Object.hasOwn(r,n.name)?r[n.name]:[S[k.indexOf(n.category)]||"#077857",p(n.category)];return`<span class="or-merchant" style="background:${d}${n.name==="Uber"?";font-size:10px":""}">${f}</span>`}function Mt(n){let r=yt(),d=[292560,13e4].map((t,e)=>t-H(r.filter(a=>a.account===e))),f={5:6e4,6:6e4,7:6e4},b="Overview",c=7,$="All",T=-1,B="",x=6,w=!1,X,N,m=document.createElement("div");m.className="orbit-app",n.replaceChildren(m);let i=t=>m.querySelector(t),y=(t=c)=>r.filter(e=>e.month===t).sort((e,a)=>a.day-e.day),F=(t,e=c)=>d[t]+H(r.filter(a=>a.account===t&&a.month<=e)),V=t=>w?"\u2022\u2022\u2022\u2022\u2022\u2022":u(t),q=()=>I(y(),!1),L=()=>j[c],z=t=>F(0,t)+F(1,t);m.innerHTML=`
    <div class="or-surface">
      <button class="or-logo" data-page="Overview" aria-label="Orbit overview">
        <svg viewBox="0 0 36 36" aria-hidden="true"><g transform="rotate(38 18 18)" stroke-width="3.1"><circle cx="18" cy="18" r="15"/><ellipse cx="18" cy="18" rx="9" ry="15"/><path d="M18 3v30"/></g></svg>Orbit
      </button>
      <div class="or-tabs" role="navigation" aria-label="Orbit">
        ${ft.map(t=>`<button data-page="${t}">${p(t)}${t}</button>`).join("")}
      </div>
      <div class="or-tools">
        <button data-action="search" aria-label="Search transactions">${p("search")}</button>
        <button data-action="alerts" aria-label="Notifications" class="or-unread">${p("bell")}</button>
        <button data-action="profile" aria-label="View profile">AB</button>
      </div>
      <div class="or-scroll"><div class="or-content"></div></div>
    </div>
    <div class="or-toast" role="status"></div>`;function Q(){let t=(z(c)-z(c-1))/Math.abs(z(c-1))*100,e=t.toFixed(1);return`<div class="or-card or-balance">
      <div class="or-inline">Total balance<button data-action="privacy" aria-label="${w?"Show":"Hide"} balances">${p(w?"hidden":"eye")}</button></div>
      <strong class="or-total">${V(z(c))}</strong>
      <div class="or-inline or-growth">${Number.isFinite(t)?`<strong class="${t<0?"or-negative":""}">${p("trend")}${t>=0?"+":""}${e}%</strong> vs last month`:"Balance this month"}</div>
      <div class="or-wallets">${A.map((a,s)=>`
        <button data-account="${s}"><span class="or-bank">${p(a)}</span><span>${a} \xB7 ${K[s]}<b>${V(F(s))}</b></span></button>`).join("")}</div>
    </div>`}function W(){let t=[[67e3,37e3],[72e3,35e3],[56e3,27500],[76500,41e3],[61e3,24800]];for(let o=5;o<=c;o++)t.push([I(y(o),!0),I(y(o),!1)]);let e=t.slice(-x),a=Math.max(12e4,Math.ceil(Math.max(...e.flat())/4e4)*4e4),s=["#6845ef","#f88a55"].map((o,h)=>{let l=e.map((g,M)=>[M*500/(x-1),140-140*g[h]/a]),v="M"+l[0];for(let g=1;g<l.length;g++){let[M,et]=l[g],[lt,dt]=l[g-1],at=(lt+M)/2;v+=` C${at},${dt} ${at},${et} ${M},${et}`}return`<linearGradient id="or-fill-${h}" x2="0" y2="1"><stop stop-color="${o}" stop-opacity=".19"/><stop offset="1" stop-color="${o}" stop-opacity=".01"/></linearGradient>
        <path d="${v} V140 H0 Z" fill="url(#or-fill-${h})"/>
        <path d="${v}" stroke="${o}" stroke-width="2.7" vector-effect="non-scaling-stroke" class="or-line" pathLength="1"/>`}).join("");return`<div class="or-card or-flow">
      <div class="or-title"><h3>Cash flow</h3><select aria-label="Cash flow period" data-field="range">${J(["6 months","3 months"],x+" months")}</select></div>
      <div class="or-stats">${["Income","Expenses"].map((o,h)=>`<div>${D(h?S[1]:S[0])}${o}<b data-total="${h}">${u(e[x-1][h])}</b></div>`).join("")}</div>
      <div class="or-graph">
        <div class="or-y">${[4,3,2,1,0].map(o=>`<span>${o?a*o/4e3+"k":"0"}</span>`).join("")}</div>
        <div class="or-plot">
          <svg viewBox="0 0 500 140" preserveAspectRatio="none" stroke="none" aria-hidden="true">${s}</svg>
          ${e.map(([o,h],l)=>{let v=j[c-x+1+l];return`<button style="--point:${l*100/(x-1)}%;--a:${1-o/a};--b:${1-h/a}" data-values="${o},${h}" aria-pressed="${l===x-1}" aria-label="${v}, income ${u(o)}, expenses ${u(h)}"><span>${v.slice(0,3)}</span></button>`}).join("")}
        </div>
      </div>
    </div>`}function R(t){return t.length?t.map(e=>`<button class="or-row" data-row="${r.indexOf(e)}">
      ${ot(e)}
      <span><b>${G(e.name)}</b><small>${e.day} ${j[e.month].slice(0,3)} 2026</small></span>
      <span class="or-category">${e.category}</span>
      <strong class="${e.amount>0?"or-plus":""}">${e.amount>0?"+":"\u2212"}${u(Math.abs(e.amount))}</strong>
    </button>`).join(""):`<div class="or-empty">${p("search")}<b>No matching transactions</b><button class="or-link" data-page="Transactions">Clear search and filters</button></div>`}function U(){return R(y().filter(t=>($==="All"||$===t.category)&&(T===-1||T===t.account)&&t.name.toLowerCase().includes(B.trim().toLowerCase())))}function nt(){return`<div class="or-card or-history">
      <h3>Activity for ${L()}</h3>
      <input type="search" data-field="query" maxlength="60" placeholder="Search transactions" aria-label="Search transactions" value="${G(B)}">
      <div class="or-filters" role="group" aria-label="Category">${["All",...k,"Income"].map(t=>`<button data-filter="${t}" aria-pressed="${$===t}">${t}</button>`).join("")}</div>
      <div class="or-filters" role="group" aria-label="Account">${["Both accounts",...A].map((t,e)=>`<button data-wallet="${e-1}" aria-pressed="${T===e-1}">${t}</button>`).join("")}</div>
      <div class="or-results" aria-live="polite">${U()}</div>
    </div>`}function Y(){let t=q(),e=f[c],a=Math.round(t*100/e),s=0,o=k.map(l=>-H(y().filter(v=>v.category===l))),h=o.map((l,v)=>{let g=s;s+=l*100/t;let M=Math.min(.4,(s-g)/3);return`white ${g}% ${g+M}%,${S[v]} ${g+M}% ${s-M}%,white ${s-M}% ${s}%`});return`<div class="or-card or-budget">
      <div class="or-title"><h3>Monthly budget</h3><button class="or-small" data-action="budget">${p("edit")}Edit budget</button></div>
      <div class="or-breakdown">
        <div class="or-wheel" style="background:conic-gradient(${h.join(",")})"><span>${a>999?"<strong>Over</strong>budget":`<strong>${a}%</strong>Spent`}</span></div>
        <div class="or-legend">${k.map((l,v)=>`<button data-category="${l}">${D(S[v])}${l}<b>${u(o[v])}</b></button>`).join("")}</div>
      </div>
      <div class="or-progress ${e<t?"or-over":""}">
        <div class="or-title"><span><b>${u(t)}</b> of ${u(e)}</span><b>${u(Math.abs(e-t))} ${e<t?"over":"left"}</b></div>
        <div class="or-bar"><i style="width:${Math.min(100,t*100/e)}%"></i></div>
        ${L()} spending across both accounts
      </div>
    </div>`}function st(){return`<div class="or-card or-spending"><h3>Spending by category</h3>${k.map((t,e)=>{let a=-H(y().filter(l=>l.category===t)),s=-H(y(c-1).filter(l=>l.category===t)),o=s?(a-s)/s*100:null,h=o===null?(a*100/q()).toFixed(1)+"% of expenses":o===0?"Same as last month":`${Math.abs(o).toFixed(1)}% ${o>0?"more":"less"} than last month`;return`<button data-category="${t}" style="--bar:${S[e]}"><span class="or-title"><b>${t}</b><b>${u(a)} ${p("next")}</b></span>
        <span class="or-bar"><i style="width:${a*100/q()}%"></i></span>${h}</button>`}).join("")}</div>`}function _(){return A.map((t,e)=>{let a=y().filter(s=>s.account===e);return`<div class="or-card or-account">
        <div class="or-inline"><span class="or-bank">${p(t)}</span><h3>${t} \xB7 ${K[e]}</h3>
          <button data-action="privacy" data-card="${e}" aria-label="${w?"Show":"Hide"} balances">${p(w?"hidden":"eye")}</button>
        </div>
        <strong class="or-total">${V(F(e))}</strong>
        <div class="or-stats"><div>${D(S[0])}Income<b>${u(I(a,!0))}</b></div><div>${D(S[1])}Expenses<b>${u(I(a,!1))}</b></div></div>
        <div class="or-title"><h3>Recent activity</h3><button class="or-link" data-account="${e}">View all</button></div>
        ${R(a.slice(0,4))}
      </div>`}).join("")}function Z({reset:t=!1,focus:e=!1}={}){let a=i(".or-content");for(let o of i(".or-tabs").children)o.dataset.page===b?o.setAttribute("aria-current","page"):o.removeAttribute("aria-current");let s={Overview:()=>Q()+W()+`
        <div class="or-card or-recent"><div class="or-title"><h3>Recent transactions</h3><button class="or-link" data-page="Transactions">View all</button></div>${R(y().slice(0,5))}</div>`+Y(),Accounts:_,Transactions:nt,Budgets:()=>Y()+st()};a.innerHTML=`
      <div class="or-page-title">
        <h3 tabindex="-1">${b}</h3>
        <label class="or-dates">${p("date")}<span>${L()} 2026</span><span>${L().slice(0,3)} 2026</span>${p("down")}
          <select aria-label="Statement month" data-field="month">${[7,6,5].map(o=>`<option value="${o}"${o===c?" selected":""}>${j[o]} 2026</option>`).join("")}</select>
        </label>
        <button class="or-primary" data-action="add" aria-label="Add transaction">${p("plus")}<span>Add transaction</span></button>
      </div>
      <div class="or-grid${t?" or-enter":""}">${s[b]()}</div>
      <div class="or-bottom">Orbit &nbsp; / &nbsp; Demo data<button class="or-link" data-action="study">View UX case study</button></div>`,t&&(i(".or-scroll").scrollTop=0),e&&i(".or-page-title h3").focus({preventScroll:!0})}function C(t,e="All",a=-1){E(),b=t,$=e,T=a,B="",Z({reset:!0,focus:!0})}function E(){let t=i(".or-shade");t&&(t.remove(),i(".or-surface").inert=!1,X?.focus({preventScroll:!0}))}function O(t,e){X=document.activeElement,i(".or-surface").inert=!0,m.insertAdjacentHTML("beforeend",`<div class="or-shade">
      <div class="or-sheet" role="dialog" aria-modal="true" aria-labelledby="or-title">
        <div class="or-title"><h3 id="or-title">${t}</h3><button data-action="close" aria-label="Close panel">${p("close")}</button></div>
        ${e}
      </div></div>`);let a=i(".or-sheet input");(a||i(".or-sheet button")).focus({preventScroll:!0}),a?.select()}function rt(t){O("Transaction details",`
      <div class="or-amount">${ot(t)}<b>${G(t.name)}</b><strong class="${t.amount>0?"or-plus":""}">${u(t.amount)}</strong></div>
      <div class="or-detail">Date<b>${t.day} ${j[t.month]} 2026</b></div>
      <div class="or-detail">Account<b>${A[t.account]} \xB7 ${K[t.account]}</b></div>
      <div class="or-detail">Category<b>${t.category}</b></div>
      <button class="or-primary" data-category="${t.category}">View ${t.category.toLowerCase()} transactions</button>`)}function it(){let t="2026-"+(c+5)+"-";O("Add transaction",`
      <form data-type="add">
        <label>Name or merchant<input name="merchant" maxlength="38" pattern=".*\\S.*" placeholder="e.g. Coffee shop" required autocomplete="off"></label>
        <label>Amount (\u20B9)<input type="number" name="amount" placeholder="0" inputmode="numeric" min="1" max="999999" required></label>
        <label>Category<select name="category">${J([...k,"Income"],$==="All"?"Food":$)}</select></label>
        <label>Account<select name="account">${J(A,A[Math.max(0,T)])}</select></label>
        <label>Date<input type="date" name="date" min="${t}01" max="${t}${c===6?30:31}" required value="${t}19"></label>
        <p>Choose Income for money received. All other categories count as expenses.</p>
        <button class="or-primary" type="submit">Save transaction</button>
      </form>`)}function tt(t){let e=i(".or-toast");e.textContent=t,clearTimeout(N),N=setTimeout(()=>{e.textContent=""},2600)}let ct={close:E,add:it,search(){C("Transactions"),i('[data-field="query"]').focus()},privacy(t){w=!w,b==="Accounts"?(i(".or-grid").innerHTML=_(),i(`[data-card="${t.dataset.card}"]`).focus({preventScroll:!0})):(i(".or-balance").outerHTML=Q(),i('[data-action="privacy"]').focus({preventScroll:!0}))},alerts(){i('[data-action="alerts"]').classList.remove("or-unread");let t=f[c]-q();O("Notifications",`<h4>${L()} budget</h4><p>${t<0?"You\u2019re "+u(-t)+" over budget.":"You have "+u(t)+" left to spend."}</p>
        <button class="or-primary" data-page="Budgets">Review budget</button>`)},profile(){O("Your profile",`<div class="or-detail">Profile<b>Ashwin Biju</b></div><div class="or-detail">Currency<b>Indian rupee (\u20B9)</b></div>
        <p>This prototype uses sample data. Changes last until you restart or leave Orbit.</p>
        <button class="or-primary" data-page="Accounts">View accounts</button>`)},budget(){O("Edit budget",`<form data-type="budget"><p>You\u2019ve spent ${u(q())} across both accounts in ${L()}.</p>
        <label>Monthly budget (\u20B9)<input name="amount" type="number" inputmode="numeric" value="${f[c]}" min="1" max="9999999" required></label>
        <button class="or-primary" type="submit">Save budget</button></form>`)},study(){O("Designing Orbit",`<h4>How much can I still spend?</h4><p>I paired balances with monthly spending so the money left in a budget is visible alongside the money in the bank.</p>
        <h4>From a total to a purchase</h4><p>Select a budget category to see the transactions behind it. Search and account filters work together to narrow the list further.</p>
        <h4>A smaller screen</h4><p>On mobile I moved the budget above recent activity and placed navigation at the bottom, within reach of a thumb.</p>
        <button class="or-primary" data-page="Budgets">Explore budgets</button>`)}};return m.addEventListener("click",t=>{if(t.target.matches(".or-shade"))return E();let e=t.target.closest("button");if(!e)return;let a=e.dataset;if(a.action)return ct[a.action](e);if(a.page)return C(a.page);if(a.account)return C("Transactions","All",+a.account);if(a.category)return C("Transactions",a.category);if(a.row)return rt(r[+a.row]);if(a.filter||a.wallet){a.filter?$=a.filter:T=+a.wallet;for(let s of e.parentElement.children)s.setAttribute("aria-pressed",s===e);i(".or-results").innerHTML=U()}if(a.values){for(let s of m.querySelectorAll("[data-values]"))s.setAttribute("aria-pressed",s===e);a.values.split(",").forEach((s,o)=>{i(`[data-total="${o}"]`).textContent=u(+s)})}}),m.addEventListener("input",({target:t})=>{t.dataset.field==="query"&&(B=t.value,i(".or-results").innerHTML=U())}),m.addEventListener("change",({target:t})=>{t.dataset.field==="month"&&(c=+t.value,Z({reset:!0}),i('[data-field="month"]').focus({preventScroll:!0})),t.dataset.field==="range"&&(x=parseInt(t.value,10),i(".or-flow").outerHTML=W(),i('[data-field="range"]').focus({preventScroll:!0}))}),m.addEventListener("submit",t=>{t.preventDefault();let e=Object.fromEntries(new FormData(t.target));t.target.dataset.type==="budget"?(f[c]=+e.amount,E(),i(".or-budget").outerHTML=Y(),i('[data-action="budget"]').focus({preventScroll:!0}),tt("Budget updated")):(r.unshift({month:c,day:+e.date.slice(-2),name:e.merchant.trim(),category:e.category,account:A.indexOf(e.account),amount:+e.amount*(e.category==="Income"?1:-1)}),C("Transactions"),tt("Transaction added"))}),m.addEventListener("keydown",t=>{let e=i(".or-sheet");if(e){if(t.key==="Escape")t.preventDefault(),t.stopPropagation(),E();else if(t.key==="Tab"){let a=e.querySelectorAll("button, input, select"),s=a[0],o=a[a.length-1];(t.shiftKey&&document.activeElement===s||!t.shiftKey&&document.activeElement===o)&&(t.preventDefault(),(t.shiftKey?o:s).focus())}}}),Z({reset:!0}),()=>{clearTimeout(N),m.remove()}}return mt(xt);})();
