import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';

const site = JSON.parse(readFileSync('content/site.json', 'utf8'));
const p = site.person;
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const need = (obj, keys, where) => keys.forEach(k => { if (!obj[k]) throw new Error(`content/site.json: ${where} 缺少 "${k}"`); });
need(p, ['name', 'alias', 'lead', 'intro', 'contacts'], 'person');
const groups = ['products', 'tools', 'skills'];
site.works.forEach((w, i) => {
  need(w, ['name', 'group', 'status', 'what'], `works[${i}]`);
  if (!groups.includes(w.group)) throw new Error(`Unknown group: ${w.group}`);
  for (const link of w.links ?? []) if (!/^https:\/\//.test(link.url)) throw new Error('Only HTTPS links are allowed');
});
if (new Set(site.works.map(w => w.name)).size !== site.works.length) throw new Error('Duplicate work names');
const list = g => site.works.filter(w => w.group === g);
const products = list('products'), tools = list('tools'), skills = list('skills');
const major = products.filter(w => w.featured);
const minor = products.filter(w => !w.featured);
const arrow = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M3.5 12.5 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STATUS = { live: '已上线', dev: '开发中', open: '开源' };
const status = w => `<span class="status status--${w.status === 'live' ? 'live' : w.status === 'open' ? 'open' : 'neutral'}"><span class="status__dot"></span>${esc(STATUS[w.status] ?? w.status)}</span>`;
const links = w => w.links?.length ? `<div class="project-links">${w.links.map(l => `<a href="${esc(l.url)}" class="project-link">${esc(l.label)}${arrow}</a>`).join('')}</div>` : '';
// Product-specific, deliberately abstract glyphs: no simulated screenshots or invented features.
const glyphs = {
  read: '<path d="M43 36c19-10 38-6 53 5v82c-15-11-34-15-53-5Zm53 5c16-11 35-15 54-5v82c-19-10-38-6-54 5M96 41v82"/><path class="faint" d="M53 57c13-5 24-3 33 2M53 72c13-5 24-3 33 2M106 59c10-5 22-7 34-2M106 74c10-5 22-7 34-2M53 88c13-5 24-3 33 2"/><path class="accent" d="M43 118c19-10 38-6 53 5 16-11 35-15 54-5"/><circle class="spark" cx="148" cy="27" r="3"/>',
  time: '<rect x="37" y="30" width="116" height="106" rx="17"/><path class="faint" d="M37 57h116M63 23v16M127 23v16M60 78h70M60 96h70M60 114h70"/><path class="accent" d="M64 79h38M85 97h45M60 115h25"/><circle class="spark" cx="114" cy="79" r="3"/>',
  measure: '<path d="m96 22 57 33v63l-57 33-57-33V55Zm0 0v65m57-32L96 87 39 55m57 32v64"/><path class="faint" d="M29 31v105M23 31h14M23 136h14M29 42h5M29 55h5M29 68h5M29 81h5M29 94h5M29 107h5M29 120h5"/><path class="accent" d="m39 118 57 33 57-33"/><circle class="spark" cx="96" cy="87" r="3"/>',
  food: '<circle cx="96" cy="84" r="52"/><circle class="faint" cx="96" cy="84" r="39"/><circle class="accent" cx="96" cy="84" r="24"/><path d="M34 53V29h24m76 0h24v24M158 115v24h-24m-76 0H34v-24"/><path class="faint" d="m77 70 20 14 16-23m-6 35 12 5"/><circle class="spark" cx="119" cy="64" r="3"/>',
  bazi: '<circle cx="96" cy="84" r="57"/><circle class="faint" cx="96" cy="84" r="38"/><path class="faint" d="M96 15v138M27 84h138M47 35l98 98M47 133l98-98"/><rect x="77" y="65" width="38" height="38" rx="8" transform="rotate(45 96 84)"/><path class="accent" d="M96 27A57 57 0 0 1 153 84"/><circle class="spark" cx="153" cy="84" r="3"/>',
  loop: '<path d="M96 27a57 57 0 1 1-54 38" stroke-linecap="round"/><path class="accent" d="m33 66 9-12 11 12M96 27l-9-10M96 27l-10 9"/><circle class="faint" cx="96" cy="84" r="30"/><path d="M96 54v60M66 84h60"/><circle class="spark" cx="96" cy="54" r="3"/>'
};
// Each moving signal follows the exact geometry of the existing illustration.
const signalRoutes = {
  read: [
    ['M43 36c19-10 38-6 53 5v82c-15-11-34-15-53-5Z',6.8,-.8],
    ['M96 41c16-11 35-15 54-5v82c-19-10-38-6-54 5Z',7.5,-3.6],
    ['M53 72c13-5 24-3 33 2',2.8,-.9]
  ],
  time: [
    ['M54 30H136A17 17 0 0 1 153 47V119A17 17 0 0 1 136 136H54A17 17 0 0 1 37 119V47A17 17 0 0 1 54 30Z',8.2,-1.1],
    ['M60 78H130',2.8,-.4],
    ['M60 96H130',3.1,-1.7],
    ['M60 114H130',3.4,-2.5]
  ],
  measure: [
    ['M96 22 153 55 153 118 96 151 39 118 39 55Z',8,-1],
    ['M39 55 96 87 153 55',4,-2],
    ['M96 22V151',4.8,-.9]
  ],
  food: [
    ['M96 32A52 52 0 1 1 96 136A52 52 0 1 1 96 32Z',7.6,-1.6],
    ['M96 60A24 24 0 1 1 96 108A24 24 0 1 1 96 60Z',4.8,-2.5],
    ['M34 53V29h24',3.4,-1.1]
  ],
  bazi: [
    ['M96 27A57 57 0 1 1 96 141A57 57 0 1 1 96 27Z',7.4,-.8],
    ['M96 46A38 38 0 1 0 96 122A38 38 0 1 0 96 46Z',6.2,-2.3],
    ['M96 15V153',4.2,-1.8]
  ],
  loop: [
    ['M96 27a57 57 0 1 1-54 38',6.5,-.7],
    ['M96 54V114',3.3,-1.2],
    ['M66 84H126',3.8,-2.4]
  ]
};
const routeSignal = ([d,seconds,delay]) => `<g class="icon-signal">
  <path class="icon-trail" d="${d}" pathLength="100" stroke-dasharray="9 91" stroke-dashoffset="9" opacity="0">
  <animate attributeName="stroke-dashoffset" from="9" to="-91" dur="${seconds}s" begin="${delay}s" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="0;.85;.85;0" keyTimes="0;.08;.9;1" dur="${seconds}s" begin="${delay}s" repeatCount="indefinite"/>
  </path>
  <g class="icon-packet" opacity="0">
    <circle class="icon-packet-halo" r="6.6"/><circle class="icon-packet-core" r="2.7"/>
    <animateMotion path="${d}" dur="${seconds}s" begin="${delay}s" calcMode="paced" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur="${seconds}s" begin="${delay}s" repeatCount="indefinite"/>
  </g>
</g>`;
const art = w => {
  const visual = w.visual ?? 'read';
  return `<div class="project-art art--${esc(visual)}" aria-hidden="true"><span class="art-grid"></span><svg class="project-symbol" viewBox="0 0 192 168" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><g class="icon-motion"><g class="icon-lines">${glyphs[visual] ?? ''}</g><g class="icon-signals">${(signalRoutes[visual]??[]).map(routeSignal).join('')}</g></g></svg><span class="art-marker">+    +    +</span></div>`;
};
const card = (w, i) => `<article class="project project--feature">
  <div class="project-top"><span class="project-index">0${i + 1} / PRODUCT</span>${status(w)}</div>
  <div class="feature-body"><div class="feature-copy"><h3>${esc(w.name)}</h3><p class="project-subtitle">${esc(w.subtitle)}</p><p class="project-desc">${esc(w.what)}</p></div>${art(w)}</div>
  <div class="project-bottom"><span class="project-highlight">${esc(w.highlight)}</span>${links(w)}</div>
</article>`;
const small = w => `<article class="project project--compact"><div class="compact-top">${status(w)}</div><h3>${esc(w.name)}</h3>${w.subtitle ? `<p class="project-subtitle">${esc(w.subtitle)}</p>` : ''}<p class="project-desc">${esc(w.what)}</p>${links(w)}</article>`;
const flagship = w => `<article class="skill-feature"><div class="skill-copy"><div class="project-top"><span class="project-index">THE METHOD / OPEN SOURCE</span>${status(w)}</div><h3>${esc(w.name)}</h3><p class="project-subtitle">${esc(w.subtitle)}</p><p class="project-desc">${esc(w.what)}</p><pre><code>${(w.code ?? []).map(esc).join('\n')}</code></pre>${links(w)}</div>${art(w)}</article>`;
const sectionHead = (index, title, sub, count) => `<header class="section-head"><div><p class="eyebrow"><span class="section-number">${index}</span> / ${esc(sub)}</p><h2>${esc(title)}</h2></div><span class="section-count">${String(count).padStart(2,'0')} 项</span></header>`;
const flowGraph = () => {
  const inputs = ['灵感','需求','反馈'];
  const outputs = ['产品','工具','AI 技能'];
  const rows = [72,167,262];
  const inputPaths=rows.map((y,i)=>`<path id="in-${i}" class="flow-wire" d="M128 ${y+26} C170 ${y+26} 164 193 218 193"/>`).join('');
  const outputPaths=rows.map((y,i)=>`<path id="out-${i}" class="flow-wire flow-out" data-route="${i}" d="M402 193 C448 193 450 ${y+26} 492 ${y+26}"/>`).join('');
  const nodes=(names,x,side)=>names.map((label,i)=>`<g class="flow-node flow-${side}" data-route="${i}" transform="translate(${x} ${rows[i]})"><rect width="112" height="52" rx="10"/><circle cx="17" cy="26" r="3.5" class="flow-indicator"/><text x="60" y="32" text-anchor="middle">${esc(label)}</text></g>`).join('');
  return `<figure class="flow-figure" aria-labelledby="flow-caption">
  <svg id="creative-flow" class="creative-flow" data-phase="0" data-route="0" viewBox="0 0 620 390" role="img" aria-label="灵感、需求与反馈汇聚到 Tealun 与 AI，经过 Plan、Do、Check、Act 迭代，产出产品、工具与 AI 技能。">
  <defs><radialGradient id="flow-halo"><stop stop-color="#c47a44" stop-opacity=".25"/><stop offset="1" stop-color="#c47a44" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="310" cy="190" rx="185" ry="154" fill="url(#flow-halo)"/>
  <text class="flow-label" x="16" y="48">INPUT</text><text class="flow-label" x="492" y="48">OUTPUT</text>
  ${inputPaths}${outputPaths}
  <path id="feedback-wire" class="flow-wire flow-feedback" d="M548 314 C548 374 72 374 72 314"/>
  <text class="flow-label flow-return" x="310" y="367" text-anchor="middle">CONTINUOUS ITERATION</text>
  ${nodes(inputs,16,'input')}${nodes(outputs,492,'output')}
  <g class="flow-core"><rect x="218" y="137" width="184" height="112" rx="15"/><text x="310" y="178" text-anchor="middle" class="flow-brand">Tealun × AI</text><text x="310" y="204" text-anchor="middle" class="flow-core-label">开发工作流</text><text id="flow-phase-label" x="310" y="228" text-anchor="middle" class="flow-phase">PLAN</text></g>
  <g class="flow-stages">${site.method.steps.map((s,i)=>`<g class="flow-stage" data-phase="${i}" transform="translate(${213+i*49} 268)"><rect rx="5" width="46" height="26"/><text x="23" y="17" text-anchor="middle">${esc(s.skills)}</text></g>`).join('')}</g>
  <g class="flow-signals" aria-hidden="true">${Array.from({length:11},(_,i)=>`<circle class="flow-signal" opacity="0" data-signal="${i}" r="${i===10?3:4}"/>`).join('')}</g>
  </svg><figcaption id="flow-caption"><span class="flow-caption-dot"></span> 从真实需求出发，通过持续迭代，让想法变成可用的作品。</figcaption></figure>`;
};
const fullName = `${p.name} · ${p.alias}`;
const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullName)}｜设计与 AI 产品创造</title>
<meta name="description" content="${esc(p.intro)}">
<meta property="og:title" content="${esc(fullName)}｜设计与 AI 产品创造">
<meta property="og:description" content="${esc(p.intro)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://dev.tealun.com/">
<link rel="canonical" href="https://dev.tealun.com/">
<meta name="twitter:card" content="summary">
<meta name="twitter:site" content="@TealunDu">
<meta name="theme-color" content="#171615">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script src="/ambient.js" defer></script>
<script src="/flow.js" defer></script>
</head>
<body>

<a class="skip" href="#works">跳到作品</a>
<header class="site-header"><div class="shell nav">
<a class="wordmark" href="#top" aria-label="Tealun 首页"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 8h24M16 8v21" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="20" r="2" fill="currentColor"/></svg></span><span>tealun<span class="brand-period"> / devs</span></span></a>
<nav aria-label="主要导航"><a href="#method">方法</a><a href="#works">产品</a><a href="#tools">工具</a><a href="#skills">技能</a><a href="#about">关于</a></nav>
<a class="header-link" href="https://github.com/tealun">GitHub ${arrow}</a>
</div></header>
<main id="top">
<section class="hero" aria-labelledby="hero-title">
<canvas id="ambient" aria-hidden="true"></canvas>
<div class="hero-copper" aria-hidden="true">
<picture class="copper-frame copper-frame--a"><source media="(max-width: 760px)" srcset="/copper-mobile-a.png"><img src="/copper-desktop-a.png" alt="" width="1440" height="844" fetchpriority="high"></picture>
<picture class="copper-frame copper-frame--b"><source media="(max-width: 760px)" srcset="/copper-mobile-b.png"><img src="/copper-desktop-b.png" alt="" width="1440" height="844"></picture>
</div>
<div class="hero-inner shell">
<div class="hero-content"><p class="eyebrow hero-eyebrow"><span class="signal-dot"></span>${esc(p.eyebrow)}</p>
<h1 id="hero-title">${p.lead.map((l, i) => `<span class="${i === 1 ? 'hero-accent' : ''}">${esc(l)}</span>`).join('')}</h1>
<p class="hero-intro">${esc(p.intro)}</p>
<div class="hero-actions"><a class="button button--primary" href="#works">浏览作品 <span aria-hidden="true">↓</span></a><a class="button button--secondary" href="#about">关于我 <span aria-hidden="true">↗</span></a></div>
</div>
<div class="hero-stats" aria-label="作品集概览">
<div class="stat-total"><strong>${String(site.works.length).padStart(2,'0')}</strong><span>已收录作品</span></div>
<div><strong>${String(products.length).padStart(2,'0')}</strong><span>产品</span></div><div><strong>${String(tools.length).padStart(2,'0')}</strong><span>工具</span></div><div><strong>${String(skills.length).padStart(2,'0')}</strong><span>AI 技能</span></div>

</div>
</div>
<div class="hero-end" aria-hidden="true"></div>
</section>
<section id="method" class="section shell method" aria-labelledby="method-heading">
<div class="method-layout"><div class="method-intro"><header class="section-head"><div><p class="eyebrow"><span class="section-number">01</span> / CREATIVE FLOW</p><h2 id="method-heading">从想法到作品。</h2></div></header>
<p class="section-intro">${esc(site.method.intro)} 每一次创造都经历规划、实现、验证与迭代，而不是止步于一次生成。</p>
<a class="project-link method-link" href="#works">查看创造成果 ${arrow}</a></div>
${flowGraph()}</div>
<ol class="method-grid">${site.method.steps.map((s,i)=>`<li><span class="method-no">0${i+1}</span><span class="method-en">${esc(s.skills)}</span><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
</section>
<section id="works" class="section shell" aria-labelledby="products-heading">
${sectionHead('02','产品 / Products','PRODUCTS',products.length).replace('<h2>','<h2 id="products-heading">')}
<p class="section-intro">从学习、时间管理、专业摄影到行业实训。每个产品都从具体的需要出发。</p>
<div class="feature-grid">${major.map(card).join('\n')}</div>
<div class="compact-grid product-compact">${minor.map(small).join('\n')}</div>
</section>
<section id="tools" class="section shell" aria-labelledby="tools-heading">
${sectionHead('03','工具 / Tools','TOOLS & EXPERIMENTS',tools.length).replace('<h2>','<h2 id="tools-heading">')}
<p class="section-intro">解决工作与生活中的具体问题。</p>
<div class="compact-grid">${tools.map(small).join('\n')}</div>
</section>
<section id="skills" class="section shell" aria-labelledby="skills-heading">
${sectionHead('04','AI 技能 / Skills','SKILLS & WORKFLOWS',skills.length).replace('<h2>','<h2 id="skills-heading">')}
<p class="section-intro">把开发、设计与内容创作经验，变为 AI 可执行的工作流。</p>
${skills.filter(w => w.featured).map(flagship).join('')}
<div class="compact-grid skills-grid">${skills.filter(w => !w.featured).map(small).join('\n')}</div>
</section>
<section id="about" class="section shell about" aria-labelledby="about-heading">
<div><p class="eyebrow"><span class="section-number">05</span> / ABOUT ME</p><h2 id="about-heading">设计出身，<br><span>用 AI 创造。</span></h2><p class="about-name">${esc(p.name)} <span>·</span> ${esc(p.alias)}</p></div>
<div class="about-body">${p.about.map(t => `<p>${esc(t)}</p>`).join('')}<div class="contacts">${p.contacts.map(c=>`<a href="${esc(c.url)}">${esc(c.label)} ${arrow}</a>`).join('')}</div></div>
</section>
</main>
<footer class="footer shell"><span>© ${new Date().getFullYear()} Tealun</span><span>DESIGN / AI / PRODUCTS</span><a href="#top">返回顶部 ↑</a></footer>
</body>
</html>`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of readdirSync('src')) cpSync(`src/${f}`, `dist/${f}`);
writeFileSync('dist/index.html', html);
console.log(`built dist/index.html: ${site.works.length} works (${products.length} products, ${tools.length} tools, ${skills.length} skills)`);
