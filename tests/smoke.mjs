import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const site=JSON.parse(readFileSync('content/site.json','utf8'));
const html=readFileSync('dist/index.html','utf8'),en=readFileSync('dist/en/index.html','utf8');
const css=readFileSync('dist/styles.css','utf8'),ambient=readFileSync('dist/ambient.js','utf8'),flow=readFileSync('dist/flow.js','utf8'),lang=readFileSync('dist/lang.js','utf8');
assert.equal(site.works.length,24);assert.deepEqual(['products','tools','skills'].map(g=>site.works.filter(w=>w.group===g).length),[8,6,10]);
assert(!html.includes('Document Illustrator') && !en.includes('Document Illustrator'));
assert(!site.works.some(w=>w.name==='Tchat'));assert.deepEqual(site.person.lead,['以AI为助力','让灵感持续落地']);assert.deepEqual(site.method.steps.map(s=>s.name),['想法','行动','检验','沉淀']);
assert(site.works.some(w=>w.name==='沫读英语学习'));assert(site.works.some(w=>w.name==='Tiko.day 恰时'));assert(site.works.some(w=>w.subtitle==='精密测量3D实训室'));
for(const s of ['Tealun Devs｜AI 独立开发者','hreflang="en"','data-palette="spectrum"','palette-menu control-menu','data-theme-mode="system"','brand-mark brand-logo','/lang.js'])assert(html.includes(s),s);
assert(en.includes('<html lang="en" data-palette="spectrum">'));assert(en.includes('AI Indie Developer'));assert(css.includes('Final brand controls: spectrum metal'));assert(flow.includes('tealun.theme.mode')&&flow.includes('system'));assert(lang.includes('Moread English Learning'));assert(ambient.includes('24*Math.PI/180')&&ambient.includes('active*.82'));
assert(html.includes('id="palette-wheel-gradient" gradientUnits="userSpaceOnUse"'));
const shareImage = readFileSync('dist/og-card.png');
assert.equal(shareImage.subarray(1, 4).toString(), 'PNG');
assert.deepEqual([shareImage.readUInt32BE(16), shareImage.readUInt32BE(20)], [1200, 630]);
for (const page of [html, en]) {
  const imageUrl = page.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  assert.match(imageUrl, /^https:\/\/dev\.tealun\.com\/og-card\.png\?v=[a-f0-9]{12}$/);
  assert(page.includes(`<meta name="twitter:image" content="${imageUrl}">`));
}
for (const file of ['ambient.js', 'styles.css', 'favicon.svg', 'copper-desktop-a.png', 'copper-desktop-b.png', 'copper-mobile-a.png', 'copper-mobile-b.png']) {
  const version = createHash('sha256').update(readFileSync(`dist/${file}`)).digest('hex').slice(0, 12);
  const url = `"/${file}?v=${version}"`;
  assert(html.includes(url) && en.includes(url), `Missing versioned resource: ${file}`);
}
assert(readFileSync('dist/robots.txt','utf8').includes('sitemap.xml'));assert(readFileSync('dist/sitemap.xml','utf8').includes('/en/'));
console.log('PASS: final Tealun Devs source state');

// Keep project storytelling checks in the existing local/CI entry point.
const { checkProjectDemos } = await import("./project-demos.mjs");
checkProjectDemos();
