const SEAL=k=>`<svg class="seal" viewBox="0 0 168 168" fill="none" aria-hidden="true"><defs><radialGradient id="aura${k}"><stop stop-color="#7cc4ff" stop-opacity=".34"/><stop offset=".55" stop-color="#7cc4ff" stop-opacity=".14"/><stop offset="1" stop-color="#7cc4ff" stop-opacity=".04"/></radialGradient></defs><circle cx="84" cy="84" r="82" fill="#0c1526"/><circle cx="84" cy="84" r="80" fill="url(#aura${k})"/><g stroke="#c9a44c" stroke-width="${k?1.4:2.6}"><circle cx="84" cy="84" r="80" opacity=".75"/><circle cx="84" cy="84" r="72" opacity=".4"/><path opacity=".85" stroke-linecap="round" d="M84 4v10M84 154v10M4 84h10M154 84h10M27 27l7 7M134 134l7 7M141 27l-7 7M34 134l-7 7"/></g><circle cx="84" cy="84" r="56" stroke="#7cc4ff" stroke-width="${k?1.2:2}" opacity=".5" stroke-dasharray="2 8"/><g transform="translate(0 7)"><path d="M84 30C68 60 56 72 56 88a28 28 0 0 0 56 0c0-16-12-28-28-58z" fill="#7cc4ff" opacity=".95"/><path d="M70 84c0 12 6 20 14 22" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/></g></svg>`;
const URL_='https://azorsvault.cards/mcp/mtg';
const CLIENTS=[
 {id:'claude',name:'Claude',steps:['Open Settings, then Connectors','Choose “Add custom connector” and paste this address','Ask something about Magic'],code:URL_},
 {id:'claude-code',name:'Claude Code',steps:['Run this in your terminal','Start Claude Code and ask away'],code:`claude mcp add --transport http azorsvault ${URL_}`},
 {id:'chatgpt',name:'ChatGPT',steps:['Turn on developer mode in the connector settings','Create a connector with this address, no sign-in','Switch it on in a new chat'],code:URL_},
 {id:'cursor',name:'Cursor',steps:['Add this to ~/.cursor/mcp.json','Reload Cursor'],code:`{\n  "mcpServers": {\n    "azorsvault": { "url": "${URL_}" }\n  }\n}`},
 {id:'vscode',name:'VS Code',steps:['Run this in your terminal','Open Copilot Chat in agent mode'],code:`code --add-mcp '{"name":"azorsvault","type":"http","url":"${URL_}"}'`}];
const TOOLS=[
 ['search-card','Look up one card by its exact name, in its newest printing','name'],
 ['search-cards','Look up a whole list of cards in one go','names, up to 100'],
 ['search-cards-advanced','Find cards by any mix of colour, cost, text, type, format and more','16 filters, up to 50 results'],
 ['search-rules','Search the Comprehensive Rules and the glossary','query, section, chapter'],
 ['get-rule','Read one rule with its subrules, a chapter or a glossary term','rule_number'],
 ['check-legality','See where a card is legal, banned or restricted, and if it is a Game Changer','name'],
 ['get-banned-list','Get the full banned or restricted list of a format','format, status'],
 ['validate-deck','Check a Commander deck for size, singleton, colours, bans and bracket','decklist, commanders']];
const FILTERS=['name','mana_cost','oracle_text','type_line','subtype','colors','color_identity','rarity','set','keyword','power · toughness','cmc + cmc_operator','format','legality','max_edhrec_rank','game_changer'];
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.querySelectorAll('[data-logo]').forEach(e=>e.insertAdjacentHTML('afterbegin',SEAL(0)));
document.querySelectorAll('[data-seal]').forEach(e=>e.innerHTML=SEAL(1));
document.querySelectorAll('[data-setup]').forEach(e=>{
 e.innerHTML=`<div class="tabs" role="tablist" aria-label="Your AI app">${CLIENTS.map((c,i)=>`<button role="tab" id="c-${c.id}" aria-controls="setup-panel" aria-selected="${!i}">${c.name}</button>`).join('')}</div><div class="panel" id="setup-panel" role="tabpanel"></div>`;
 const show=i=>{const c=CLIENTS[i];e.querySelectorAll('[role=tab]').forEach((b,j)=>b.setAttribute('aria-selected',i===j));
  e.querySelector('.panel').innerHTML=`<ol class="steps">${c.steps.map((s,n)=>`<li><b>${n+1}</b><span>${s}</span></li>`).join('')}</ol><div class="copyrow"><pre>${esc(c.code)}</pre><button data-copy="${esc(c.code)}">Copy</button></div>`};
 e.querySelectorAll('[role=tab]').forEach((b,i)=>b.onclick=()=>show(i));show(0)});
document.querySelectorAll('[data-tools]').forEach(e=>e.innerHTML=TOOLS.map(([n,d,t])=>`<li><code>${n}</code><span>${d}</span><small>${t}</small></li>`).join(''));
document.querySelectorAll('[data-filters]').forEach(e=>e.innerHTML=FILTERS.map(f=>`<li><code>${f}</code></li>`).join(''));
document.querySelectorAll('[data-foot]').forEach(e=>e.innerHTML=`<div class="wrap"><p>Azorsvault is unofficial and not affiliated with Wizards of the Coast. Card data comes from Scryfall.</p><nav aria-label="Footer"><a href="#">GitHub</a><a href="#">Imprint</a><a href="#">Privacy policy</a></nav></div>`);
document.addEventListener('click',async v=>{const b=v.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{b.textContent='Select it'}setTimeout(()=>b.textContent='Copy',1600)});
