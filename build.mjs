import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

function assetUrl(file) {
  const version = createHash('sha256').update(readFileSync(`src/${file}`)).digest('hex').slice(0, 12);
  return `/${file}?v=${version}`;
}

const favicon = assetUrl('favicon.svg');
const shareImage = `https://dev.tealun.com${assetUrl('og-card.png')}`;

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
const qrIcon = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 2h4v4H2zM10 2h4v4h-4zM2 10h4v4H2zM10 10h2v2h2v2h-4z"/></svg>';
const links = w => w.links?.length || w.experience === 'carrot' ? `<div class="project-links">${w.experience === 'carrot' ? `<a href="/qrcode.webp" class="qr-trigger" id="carrot-experience" aria-haspopup="dialog">${qrIcon}扫码体验</a>` : ''}${(w.links ?? []).map(l => `<a href="${esc(l.url)}" class="project-link">${esc(l.label)}${arrow}</a>`).join('')}</div>` : '';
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
// All signal movement lives inside the SVG, including in script-free HTML viewers.
const flowGraph = () => {
  const sources = [
    ['设计','M4 4l12 3 4 9-5 5-9-4ZM4 4l8 8M15 21l6-6M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z'],
    ['摄影','M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'],
    ['写作','M4 20l1-5L16 4l4 4L9 19ZM13 7l4 4M12 20h9'],
    ['开发','M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18']
  ];
  const branches = ['产品','工具','AI 技能'];
  const packets = (d,count,dur,shift) => Array.from({length:count},(_,i)=>{
    const begin = -((i*.28+shift)%dur).toFixed(2);
    return `<g class="pulse" opacity="0"><circle r="8" fill-opacity=".14"/><circle r="4.4"/>
      <animateMotion path="${d}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="paced"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.07;.93;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`;
  }).join('');
  const inputs=sources.map(([name,path],i)=>{
    const y=44+74*i,d=`M119 ${y} C176 ${y} 160 155 219 155`;
    return `<path class="wire" d="${d}"/>${packets(d,1,2.15+i*.19,i*.56+.2)}
    <g transform="translate(9 ${y-25})"><rect class="terminal" width="110" height="50" rx="12"/>
    <path d="${path}" transform="translate(13 13)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" stroke="currentColor" fill="none"/>
    <text x="71" y="32">${name}</text></g>`;
  }).join('');
  const outputs=branches.map((name,i)=>{
    const y=69+i*86,d=`M401 155 C460 155 442 ${y} 494 ${y}`;
    return `<g class="branch branch-${i}"><path class="wire idle" d="${d}"/>
    <g transform="translate(494 ${y-25})"><rect class="terminal" rx="12" width="120" height="50"/>
    <circle cx="18" cy="25" r="5" fill="currentColor" opacity=".35"/><text x="67" y="32">${name}</text></g>
    <g class="route-on"><path class="live-wire" d="${d}"/>${packets(d,3,1.8,.33)}
    <g transform="translate(494 ${y-25})"><rect class="terminal selected" rx="12" width="120" height="50"/>
    <circle class="live-dot" cx="18" cy="25" r="5"/><text x="67" y="32">${name}</text></g>
    <text x="310" y="184" class="route-readout">生成${name}</text></g></g>`;
  }).join('');
  const feedback='M554 267 C554 344 64 344 64 292';
  return `<figure class="flow-figure" aria-labelledby="flow-caption">
  <svg id="creative-flow" class="creative-flow" viewBox="0 0 624 346" role="img" aria-label="设计、摄影、写作与开发经验汇入 Tealun × AI，形成产品、工具与 AI 技能。">
  <defs><radialGradient id="flow-halo"><stop stop-color="#e07c38" stop-opacity=".23"/><stop offset="1" stop-color="#e07c38" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="310" cy="155" rx="182" ry="151" fill="url(#flow-halo)"/>
  <path id="feedback-wire" class="wire idle" d="${feedback}"/>${packets(feedback,1,5.6,1.9)}
  ${inputs}
  <rect class="terminal hub" x="219" y="103" width="182" height="104" rx="19"/>
  <text x="310" y="147" class="flow-brand">Tealun × AI</text>
  ${outputs}
  </svg><figcaption id="flow-caption">设计、摄影、写作与开发经验，在一次次迭代中变成作品。</figcaption></figure>`;
};
const fullName = `${p.name} · ${p.alias}`;
const html = `<!doctype html>
<html lang="zh-CN" data-palette="spectrum">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tealun Devs｜AI 独立开发者 · 产品、开源工具与 AI 技能</title>
<meta name="description" content="Tealun（摆渡人）的 AI 独立开发作品集：通过 Vibe Coding 与 AI 辅助编程创造沫读、Tiko.day、Foodoot 等产品，分享开源工具、AI Agent 技能与开发工作流。">
<meta name="author" content="Tealun">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:title" content="Tealun Devs｜AI 独立开发者 · 产品、开源工具与 AI 技能">
<meta property="og:description" content="以 AI 为助力，让灵感持续落地。Tealun 的产品、开源工具与 AI 技能作品集。">
<meta property="og:type" content="website">
<meta property="og:url" content="https://dev.tealun.com/">
<meta property="og:image" content="${shareImage}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Tealun Devs">
<meta property="og:site_name" content="Tealun Devs">
<link rel="canonical" href="https://dev.tealun.com/">
<link rel="alternate" hreflang="zh-CN" href="https://dev.tealun.com/">
<link rel="alternate" hreflang="en" href="https://dev.tealun.com/en/">
<link rel="alternate" hreflang="x-default" href="https://dev.tealun.com/">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@TealunDu">
<meta name="twitter:title" content="Tealun Devs｜AI 独立开发者">
<meta name="twitter:description" content="以 AI 为助力，让灵感持续落地。">
<meta name="twitter:image" content="${shareImage}">
<meta name="twitter:image:alt" content="Tealun Devs">
<meta name="theme-color" content="#171615">
<link rel="icon" href="${favicon}" type="image/svg+xml">
<link rel="stylesheet" href="${assetUrl('styles.css')}">

<script src="${assetUrl('lang.js')}" defer></script>
<script src="${assetUrl('flow.js')}" defer></script>
<script src="${assetUrl('ambient.js')}" defer></script>
<script src="${assetUrl('qr.js')}" defer></script>
</head>
<body>

<a class="skip" href="#works">跳到作品</a>
<input class="theme-check" type="checkbox" id="theme" role="switch" aria-label="浅色模式" autocomplete="off">
<div class="page">
<header class="site-header"><div class="shell nav">
<a class="wordmark" href="#top" aria-label="Tealun 首页"><span class="brand-mark brand-logo" aria-hidden="true"><img src="${favicon}" alt="" width="24" height="24"></span><span>tealun<span class="brand-period"> / devs</span></span></a>
<nav aria-label="主要导航"><a href="#method">方法</a><a href="#works">产品</a><a href="#tools">工具</a><a href="#skills">技能</a><a href="#about">关于</a></nav>
<div class="nav-end">
<a class="lang-switch" href="/en/" aria-label="Switch to English">EN</a>
<a class="header-link" href="https://github.com/tealun">GitHub ${arrow}</a>
<details class="palette-menu control-menu"><summary aria-label="选择配色" title="选择配色"><svg class="palette-wheel" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="palette-wheel-gradient" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21"><stop offset="0" stop-color="#79bca9"/><stop offset=".32" stop-color="#80a6cf"/><stop offset=".62" stop-color="#9a86c2"/><stop offset=".84" stop-color="#c88b68"/><stop offset="1" stop-color="#d6bc73"/></linearGradient></defs><circle cx="12" cy="12" r="8.2" fill="none" stroke="url(#palette-wheel-gradient)" stroke-width="4"/><circle cx="12" cy="12" r="3.7" fill="var(--bg)"/></svg></summary><div class="control-popover palette-popover" role="menu"><button type="button" data-palette="spectrum"><i class="swatch swatch--spectrum"></i><span>光谱金属</span></button><button type="button" data-palette="jade"><i class="swatch swatch--jade"></i><span>青玉</span></button><button type="button" data-palette="ice"><i class="swatch swatch--ice"></i><span>冰蓝</span></button><button type="button" data-palette="violet"><i class="swatch swatch--violet"></i><span>紫晶</span></button><button type="button" data-palette="copper"><i class="swatch swatch--copper"></i><span>原铜</span></button></div></details>
<details class="theme-menu control-menu"><summary aria-label="外观模式" title="外观模式"><svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></summary><div class="control-popover theme-popover" role="menu"><button type="button" data-theme-mode="system"><span>跟随系统</span></button><button type="button" data-theme-mode="dark"><span>深色</span></button><button type="button" data-theme-mode="light"><span>浅色</span></button></div></details>
</div>
</div></header>
<main id="top">
<section class="hero" aria-labelledby="hero-title">
<canvas id="ambient" aria-hidden="true"></canvas>
<div class="hero-copper" aria-hidden="true">
<picture class="copper-frame copper-frame--a"><source media="(max-width: 760px)" srcset="${assetUrl('copper-mobile-a.png')}"><img src="${assetUrl('copper-desktop-a.png')}" alt="" width="1440" height="844" fetchpriority="high"></picture>
<picture class="copper-frame copper-frame--b"><source media="(max-width: 760px)" srcset="${assetUrl('copper-mobile-b.png')}"><img src="${assetUrl('copper-desktop-b.png')}" alt="" width="1440" height="844"></picture>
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
<dialog class="qr-dialog" id="carrot-dialog" aria-labelledby="carrot-title" aria-describedby="carrot-instructions">
  <div class="qr-dialog-inner">
    <button type="button" class="qr-close" aria-label="关闭扫码体验" autofocus>×</button>
    <p class="qr-kicker">CARROT RUN</p>
    <h2 id="carrot-title">萝卜逃了个逃</h2>
    <div class="qr-frame"><span class="qr-corner qr-corner--tl"></span><span class="qr-corner qr-corner--tr"></span><span class="qr-corner qr-corner--bl"></span><span class="qr-corner qr-corner--br"></span><img src="/qrcode.webp" width="430" height="430" alt="萝卜逃了个逃微信小游戏小程序码"></div>
    <p id="carrot-instructions">微信扫一扫，即刻体验</p>
    <a class="project-link qr-original" href="/qrcode.webp" target="_blank" rel="noopener">查看原始小程序码 ${arrow}</a>
  </div>
</dialog>
</div>
</body>
</html>`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of readdirSync('src')) cpSync(`src/${f}`, `dist/${f}`);
writeFileSync('dist/index.html', html);
mkdirSync('dist/en', { recursive: true });
const enHtml = html
  .replace('<html lang="zh-CN" data-palette="spectrum">','<html lang="en" data-palette="spectrum">')
  .replace('<title>Tealun Devs｜AI 独立开发者 · 产品、开源工具与 AI 技能</title>','<title>Tealun Devs | AI Indie Developer · Products, Open-Source Tools & AI Skills</title>')
  .replace('<meta name="description" content="Tealun（摆渡人）的 AI 独立开发作品集：通过 Vibe Coding 与 AI 辅助编程创造沫读、Tiko.day、Foodoot 等产品，分享开源工具、AI Agent 技能与开发工作流。">','<meta name="description" content="Tealun’s AI-powered indie developer portfolio: products including Moread, Tiko.day and Foodoot, plus open-source tools, AI agent skills and Vibe Coding workflows.">')
  .replace('<meta property="og:title" content="Tealun Devs｜AI 独立开发者 · 产品、开源工具与 AI 技能">','<meta property="og:title" content="Tealun Devs | AI Indie Developer · Products, Open-Source Tools & AI Skills">')
  .replace('<meta property="og:description" content="以 AI 为助力，让灵感持续落地。Tealun 的产品、开源工具与 AI 技能作品集。">','<meta property="og:description" content="AI as leverage. Keep turning ideas into real products.">')
  .replace('<meta property="og:url" content="https://dev.tealun.com/">','<meta property="og:url" content="https://dev.tealun.com/en/">')
  .replace('<link rel="canonical" href="https://dev.tealun.com/">','<link rel="canonical" href="https://dev.tealun.com/en/">')
  .replace('<meta name="twitter:title" content="Tealun Devs｜AI 独立开发者">','<meta name="twitter:title" content="Tealun Devs | AI Indie Developer">')
  .replace('<meta name="twitter:description" content="以 AI 为助力，让灵感持续落地。">','<meta name="twitter:description" content="AI as leverage. Keep turning ideas into real products.">');
writeFileSync('dist/en/index.html', enHtml);
console.log(`built dist/index.html + dist/en/index.html: ${site.works.length} works (${products.length} products, ${tools.length} tools, ${skills.length} skills)`);
