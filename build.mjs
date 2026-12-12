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
const art = w => `<div class="project-art art--${esc(w.visual ?? 'read')}" aria-hidden="true"><span class="art-grid"></span><svg viewBox="0 0 192 168" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${glyphs[w.visual] ?? ''}</svg><span class="art-marker">+    +    +</span></div>`;
const card = (w, i) => `<article class="project project--feature">
  <div class="project-top"><span class="project-index">0${i + 1} / PRODUCT</span>${status(w)}</div>
  <div class="feature-body"><div class="feature-copy"><h3>${esc(w.name)}</h3><p class="project-subtitle">${esc(w.subtitle)}</p><p class="project-desc">${esc(w.what)}</p></div>${art(w)}</div>
  <div class="project-bottom"><span class="project-highlight">${esc(w.highlight)}</span>${links(w)}</div>
</article>`;
const small = w => `<article class="project project--compact"><div class="compact-top">${status(w)}</div><h3>${esc(w.name)}</h3>${w.subtitle ? `<p class="project-subtitle">${esc(w.subtitle)}</p>` : ''}<p class="project-desc">${esc(w.what)}</p>${links(w)}</article>`;
const flagship = w => `<article class="skill-feature"><div class="skill-copy"><div class="project-top"><span class="project-index">THE METHOD / OPEN SOURCE</span>${status(w)}</div><h3>${esc(w.name)}</h3><p class="project-subtitle">${esc(w.subtitle)}</p><p class="project-desc">${esc(w.what)}</p><pre><code>${(w.code ?? []).map(esc).join('\n')}</code></pre>${links(w)}</div>${art(w)}</article>`;
const sectionHead = (index, title, sub, count) => `<header class="section-head"><div><p class="eyebrow"><span class="section-number">${index}</span> / ${esc(sub)}</p><h2>${esc(title)}</h2></div><span class="section-count">${String(count).padStart(2,'0')} 项</span></header>`;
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
<meta name="theme-color" content="#0a1019">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script src="/ambient.js" defer></script>
</head>
<body>
<canvas id="ambient" aria-hidden="true"></canvas>
<a class="skip" href="#works">跳到作品</a>
<header class="site-header"><div class="shell nav">
<a class="wordmark" href="#top" aria-label="Tealun 首页"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 8h24M16 8v21" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="20" r="2" fill="currentColor"/></svg></span><span>tealun<span class="brand-period">.</span></span></a>
<nav aria-label="主要导航"><a href="#works">作品</a><a href="#skills">技能</a><a href="#method">方法</a><a href="#about">关于</a></nav>
<a class="header-link" href="https://github.com/tealun">GitHub ${arrow}</a>
</div></header>
<main id="top">
<section class="hero shell" aria-labelledby="hero-title">
<div class="hero-content"><p class="eyebrow hero-eyebrow"><span class="signal-dot"></span>${esc(p.eyebrow)}</p>
<h1 id="hero-title">${p.lead.map((l, i) => `<span class="${i === 1 ? 'hero-accent' : ''}">${esc(l)}</span>`).join('')}</h1>
<p class="hero-intro">${esc(p.intro)}</p>
<div class="hero-actions"><a class="button button--primary" href="#works">探索作品 <span aria-hidden="true">↓</span></a><a class="button button--secondary" href="#method">我的创造方法 <span aria-hidden="true">↗</span></a></div>
</div>
<div class="hero-visual" aria-hidden="true">
  <div class="visual-aura"></div>
  <svg viewBox="0 0 550 550" fill="none" class="orbit-visual">
   <defs><linearGradient id="orbit-color" x1="45" y1="70" x2="490" y2="470" gradientUnits="userSpaceOnUse"><stop stop-color="#a6f6df"/><stop offset=".52" stop-color="#759dcb"/><stop offset="1" stop-color="#af9cf5" stop-opacity=".25"/></linearGradient><radialGradient id="nucleus"><stop stop-color="#c9f9e8"/><stop offset=".28" stop-color="#68cdbd"/><stop offset="1" stop-color="#5b78bc" stop-opacity="0"/></radialGradient></defs>
   <circle cx="275" cy="275" r="229" stroke="#b8d2de" stroke-opacity=".13" stroke-dasharray="2 9"/>
   <circle cx="275" cy="275" r="187" stroke="#b8d2de" stroke-opacity=".12"/>
   <circle cx="275" cy="275" r="124" stroke="#b8d2de" stroke-opacity=".12"/>
   <g class="orbital-rings" stroke="url(#orbit-color)">
    <ellipse cx="275" cy="275" rx="220" ry="86" transform="rotate(-32 275 275)" stroke-opacity=".68"/>
    <ellipse cx="275" cy="275" rx="220" ry="86" transform="rotate(32 275 275)" stroke-opacity=".48"/>
    <ellipse cx="275" cy="275" rx="105" ry="223" transform="rotate(18 275 275)" stroke-opacity=".48"/>
    <ellipse cx="275" cy="275" rx="105" ry="223" transform="rotate(-18 275 275)" stroke-opacity=".24"/>
   </g>
   <circle cx="275" cy="275" r="108" fill="url(#nucleus)" opacity=".45"/>
   <circle cx="275" cy="275" r="44" fill="#111c27" stroke="#a4e4d5" stroke-opacity=".75"/>
   <path d="M254 260h42M275 260v35" stroke="#c7fae8" stroke-width="5" stroke-linecap="round"/>
   <circle cx="295" cy="289" r="3" fill="#aaf8da"/>
   <g class="orbit-points"><circle cx="111" cy="172" r="4" fill="#b8fce5"/><circle cx="425" cy="386" r="4" fill="#a4b6f5"/><circle cx="342" cy="68" r="3.5" fill="#a1edda"/><circle cx="460" cy="179" r="2.5" fill="#b4d4f7"/><circle cx="193" cy="458" r="3.5" fill="#c3e5f9"/></g>
   <path d="M27 275h31m434 0h31M275 27v31m0 434v31" stroke="#c1d6e1" stroke-opacity=".25"/>
  </svg>
  <span class="visual-label visual-label--top"><i></i> IDEA / 01</span><span class="visual-label visual-label--right"><i></i> AI / 02</span><span class="visual-label visual-label--bottom"><i></i> PRODUCT / 03</span>
  <div class="visual-caption">A CREATIVE SYSTEM <span>© TEALUN</span></div>
</div>
<div class="hero-stats" aria-label="作品集概览">
<div class="stat-total"><strong>${String(site.works.length).padStart(2,'0')}</strong><span>已收录作品</span></div>
<div><strong>${String(products.length).padStart(2,'0')}</strong><span>产品</span></div><div><strong>${String(tools.length).padStart(2,'0')}</strong><span>工具与实践</span></div><div><strong>${String(skills.length).padStart(2,'0')}</strong><span>AI 技能</span></div>
<p class="stat-date">UPDATED<br>${esc(site.dataAsOf)}</p>
</div>
</section>
<section id="works" class="section shell" aria-labelledby="products-heading">
${sectionHead('01','产品与创作','PRODUCTS',products.length).replace('<h2>','<h2 id="products-heading">')}
<p class="section-intro">从学习、时间管理到专业摄影和行业实训，探索 AI 与真实需求之间的交集。</p>
<div class="feature-grid">${major.map(card).join('\n')}</div>
<div class="compact-grid product-compact">${minor.map(small).join('\n')}</div>
</section>
<section id="tools" class="section shell" aria-labelledby="tools-heading">
${sectionHead('02','工具与实践','TOOLS & EXPERIMENTS',tools.length).replace('<h2>','<h2 id="tools-heading">')}
<p class="section-intro">一些从日常工作和个人兴趣里生长出来的工具。它们解决具体的问题，也留下探索的过程。</p>
<div class="compact-grid">${tools.map(small).join('\n')}</div>
</section>
<section id="skills" class="section shell" aria-labelledby="skills-heading">
${sectionHead('03','让 AI 更懂如何创造','SKILLS & WORKFLOWS',skills.length).replace('<h2>','<h2 id="skills-heading">')}
<p class="section-intro">将开发、设计和内容创作中的真实经验，整理为可复用的 AI 技能。</p>
${skills.filter(w => w.featured).map(flagship).join('')}
<div class="compact-grid skills-grid">${skills.filter(w => !w.featured).map(small).join('\n')}</div>
</section>
<section id="method" class="section shell method" aria-labelledby="method-heading">
<header class="section-head"><div><p class="eyebrow"><span class="section-number">04</span> / HOW I BUILD</p><h2 id="method-heading">创造不是一次性的灵感。</h2></div></header>
<p class="section-intro">${esc(site.method.intro)}</p>
<ol class="method-grid">${site.method.steps.map((s,i)=>`<li><span class="method-no">0${i+1}</span><span class="method-en">${esc(s.skills)}</span><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
</section>
<section id="about" class="section shell about" aria-labelledby="about-heading">
<div><p class="eyebrow"><span class="section-number">05</span> / ABOUT ME</p><h2 id="about-heading">设计出身。<br><span>用 AI 创造。</span></h2><p class="about-name">${esc(p.name)} <span>·</span> ${esc(p.alias)}</p></div>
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
