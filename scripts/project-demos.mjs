// Original line illustrations. Geometry lives here; all product copy lives in site.json.
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const path = (d, cls = '') => `<path class="${cls}" d="${d}"/>`;
const rect = (x, y, w, h, cls = '', rx = 6) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const circle = (x, y, r, cls = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const text = (x, y, value, cls = '') => `<text class="demo-label ${cls}" x="${x}" y="${y}" text-anchor="middle">${esc(value)}</text>`;
const group = (body, cls, phase = 0) => `<g class="${cls}" style="--phase:${phase}s">${body}</g>`;
const doc = (x, y, w = 66, h = 86) => rect(x, y, w, h) + path(`M${x + 13} ${y + 20}h${w - 26}m-${w - 26} 14h${w - 26}m-${w - 26} 14h${w - 35}`, 'demo-faint');
const check = (x, y) => path(`M${x} ${y}l6 6 13-15`, 'demo-accent');
const wire = (d, delay = 0, duration = 8) => `${path(d, 'demo-wire')}<g class="demo-packet"><circle r="8" class="demo-halo"/><circle r="3" class="demo-core"/><animateMotion path="${d}" dur="${duration}s" begin="${-delay}s" repeatCount="indefinite" calcMode="paced"/></g>`;
const dish = (x, y) => `<g transform="translate(${x} ${y})">${circle(0, 0, 29)}${circle(0, 0, 21, 'demo-faint')}${path('M-12 3q-2-17 12-13t12 13q-12 15-24 0Zm6-14-2-8m13 8 6-6')}</g>`;
const book = (x, y) => path(`M${x} ${y}q22-9 44 0v56q-22-9-44 0Zm44 0q22-9 44 0v56q-22-9-44 0`);

const scenes = {
  read: (l) => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const x = 70 + 56 * i;
      return text(x, 199, String(i + 1).padStart(2, '0'), 'demo-mono') + group(circle(x, 166, 9) + circle(x, 166, 3, 'demo-core'), 'demo-day', i * 1.2);
    }).join('');
    return doc(35, 46, 57, 77) + text(64, 26, l[0]) + wire('M98 86H168', 0, 8.4) +
      book(187, 53) + group(path('M200 72h21m-21 13h24m27-12h22m-22 13h19', 'demo-accent'), 'demo-ink') +
      wire('M280 86H355', 3, 8.4) + doc(367, 46, 65, 77) + group(check(386, 99), 'demo-read-result') + text(400, 26, l[1]) +
      path('M70 141v25h336v-25', 'demo-wire') + wire('M70 166H406', 0, 8.4) + days +
      text(82, 237, l[2]) + text(240, 237, l[3]) + text(398, 237, l[4]) +
      text(240, 276, l[5], 'demo-footnote');
  },
  time: (l) => {
    const branches = [72, 150, 228].map((y, i) => wire(`M130 150C164 150 157 ${y} 188 ${y}`, i * 1.5, 6) +
      rect(188, y - 25, 91, 50) + text(233, y + 7, l[i + 1]) + wire(`M279 ${y}C311 ${y} 306 ${y} 338 ${y}`, i * 1.5 + 2, 6)).join('');
    return rect(25, 115, 105, 70) + path('M39 136h67m-67 15h49', 'demo-faint') + text(78, 208, l[0]) + branches +
      rect(338, 39, 116, 222) + path('M338 77h116M374 77v184M414 77v184M338 124h116m-116 47h116m-116 47h116', 'demo-faint') +
      text(396, 65, l[4]) + group(rect(345, 88, 61, 25, 'demo-fill'), 'demo-slot', 0) +
      group(rect(382, 135, 64, 25, 'demo-fill') + check(388, 146), 'demo-slot', 2) +
      group(rect(345, 184, 61, 25, 'demo-fill') + path('M353 192h44m-44 8h28', 'demo-accent'), 'demo-slot', 4);
  },
  measure: (l) => {
    // Outer faces stop at x=112 and x=214: exactly tangent to the 102-unit workpiece.
    const ticks = Array.from({ length: 29 }, (_, i) => path(`M${94 + i * 11} 83v${i % 5 === 0 ? 12 : 6}`, 'demo-caliper-tick')).join('');
    // Standard outside-jaw profile checked against the manufacturer's E12047 dimension drawing (p. 7):
    // the inner measuring faces stay straight; only the outer backs taper toward the tips.
    const fixedJaw = path('M82 98H112V223H105L97 211L82 135Z', 'demo-caliper-metal demo-caliper-outer-jaw') +
      path('M84 82V48L96 36V82', 'demo-caliper-metal');
    const movingJaw = path('M214 118H244V135L229 211L221 223H214Z', 'demo-caliper-metal demo-caliper-outer-jaw') +
      path('M214 68V37L226 49V68', 'demo-caliper-metal');
    const display = rect(188, 66, 100, 52, 'demo-caliper-metal', 7) + rect(199, 76, 78, 29, 'demo-caliper-screen', 3) +
      group(text(238, 97, '--.--', 'demo-mono'), 'demo-measure-wait') +
      group(text(238, 97, '24.80', 'demo-mono'), 'demo-measure-value') +
      circle(267, 124, 6, 'demo-caliper-metal') + path('M264 120v8m3-9v10m3-8v6', 'demo-caliper-tick');
    return rect(66, 82, 368, 16, 'demo-caliper-beam', 2) + ticks + fixedJaw +
      circle(163, 184, 51, 'demo-workpiece') + circle(163, 184, 30, 'demo-workpiece-hole') +
      path('M163 144v8m0 64v8M123 184h8m64 0h8', 'demo-faint') +
      group(movingJaw + display, 'demo-caliper-slider') +
      group(path('M112 174v20m102-20v20M112 237v14m102-14v14', 'demo-accent') + wire('M112 244H214', 0, 7), 'demo-measure-contact') +
      text(416, 122, 'mm', 'demo-mono demo-footnote') +
      text(84, 282, l[0]) + text(240, 282, l[1]) + text(392, 282, l[2]);
  },
  food: (l) => rect(34, 60, 116, 150) + path('M77 75h30', 'demo-faint') + dish(92, 139) +
    wire('M165 136H300', 0, 6) + group(path('m216 107 8 15 17 2-13 12 3 17-15-8-15 8 3-17-12-12 17-2Z'), 'demo-ink') +
    rect(319, 54, 128, 159) + dish(383, 139) + group(path('M329 92V65h27m64 0h17v27M329 184v18h27m64 0h17v-18', 'demo-accent'), 'demo-ink') +
    text(93, 247, l[0]) + text(235, 247, l[1]) + text(383, 247, l[2]) + text(240, 284, l[3], 'demo-footnote'),
  bazi: (l) => rect(28, 92, 88, 104) + path('M28 119h88M49 85v17m44-17v17M45 140h18m15 0h18m-51 20h18m15 0h18', 'demo-faint') +
    wire('M125 145H175', 0, 7) + Array.from({ length: 4 }, (_, i) => group(rect(186 + i * 22, 82, 17, 116) + path(`M${190 + i * 22} 111h9m-9 27h9m-9 27h9`), 'demo-slot', i)).join('') +
    wire('M280 145H346', 3, 7) + doc(357, 91, 85, 107) + group(path('M369 167h58m-58 14h42', 'demo-accent'), 'demo-ink') +
    text(72, 245, l[0]) + text(229, 245, l[1]) + text(400, 245, l[2]),
  loop: (l) => {
    const nodes = [[108, 81], [372, 81], [372, 211], [108, 211]];
    return wire('M108 81H372V211H108V81', 0, 10) + nodes.map(([x, y], i) => group(
      circle(x, y, 32) + [doc(x - 13, y - 17, 26, 34), path(`m${x - 14} ${y - 13} 26 13-26 13Z`), check(x - 10, y), path(`M${x - 15} ${y - 10}h30m-30 10h22m-22 10h30`)][i] + text(x, y + 57, l[i]), 'demo-node', i * 2.5)).join('') +
      text(240, 154, l[4], 'demo-footnote');
  },
  card: (l) => rect(30, 77, 106, 127) + circle(61, 109, 12) + path('M83 105h35m-35 13h24M45 145h75m-75 15h58m-58 15h65', 'demo-faint') +
    wire('M148 140H222', 0, 7) + rect(235, 77, 79, 127) + path('M251 98h47m-47 17h33m-33 18h40', 'demo-faint') +
    wire('M325 140H365', 3, 7) + path('M376 188V99m0 89h67M387 172v-21h11v21m9 0v-40h11v40m9 0v-63h11v63', 'demo-accent') +
    text(82, 248, l[0]) + text(274, 248, l[1]) + text(406, 248, l[2]),
  pdf: (l) => doc(32, 76, 75, 113) + text(70, 144, 'PDF', 'demo-mono') + wire('M119 137H196', 0, 7) +
    book(239, 88) + group(path('M283 88q27 5 52-14v56q-25 19-52 14Z', 'demo-accent'), 'demo-page') +
    text(72, 249, l[0]) + text(284, 249, l[1]) + path('M377 143h52m-10-9 10 9-10 9', 'demo-faint'),
  carrot: (l) => {
    // Rounded three-part silhouette echoes the supplied mascot, rather than a sharp triangle.
    const leaves = path('M136 108C119 105 116 91 120 80C133 83 138 95 136 108ZM137 107C127 92 133 78 141 73C149 86 148 99 137 107ZM139 107C139 94 151 87 164 89C163 102 152 109 139 107Z', 'demo-carrot-leaves');
    const body = path('M110 125Q110 107 137 107Q164 107 164 125V138Q164 151 150 153H124Q110 151 110 138ZM121 155H153V164Q153 174 143 175H131Q121 174 121 164ZM129 178H145V182Q145 189 137 193Q129 189 129 182Z', 'demo-carrot-body');
    const eyes = '<g class="demo-carrot-eyes"><ellipse cx="126" cy="131" rx="5.5" ry="8"/><ellipse cx="148" cy="131" rx="5.5" ry="8"/>' + circle(127.5, 128, 1.7, 'demo-carrot-glint') + circle(149.5, 128, 1.7, 'demo-carrot-glint') + '</g>';
    const face = eyes + path('M132 143q5 5 10 0M121 117q5-3 9 0m13 0q5-3 9 0', 'demo-carrot-face') + circle(118, 141, 3, 'demo-carrot-cheek') + circle(156, 141, 3, 'demo-carrot-cheek');
    return path('M29 205h421', 'demo-wire') + rect(277, 173, 33, 32, 'demo-obstacle', 4) +
      path('M285 180h17m-17 8h10', 'demo-faint') +
      path('M64 146h27m-36 16h34', 'demo-wire') +
      wire('M184 165Q270 40 356 165', 0, 6) +
      group('<g transform="translate(0 12)">' + leaves + body + face + '</g>', 'demo-carrot-runner') +
      text(97, 263, l[0]) + text(252, 263, l[1]) + text(397, 263, l[2]);
  },
  table: (l) => {
    const grid = (x, y, cls) => rect(x, y, 112, 106, cls) + path(`M${x + 34} ${y}v106m36-106v106M${x} ${y + 34}h112m-112 35h112`, cls);
    return grid(37, 78, 'demo-faint') + path('M29 95V69h28m72 0h29v28M29 167v26h28m72 0h29v-26', 'demo-accent') +
      wire('M169 131H299', 0, 6) + grid(320, 78, '') + group(rect(354, 112, 36, 35, 'demo-fill') + path('M371 122v16'), 'demo-ink') +
      text(93, 246, l[0]) + text(236, 246, l[1]) + text(377, 246, l[2]);
  },
  archive: (l) => doc(31, 49, 48, 61) + path('M35 147q-13-12 0-22l18-9q16-7 22 5m-34 13 21-10m-12 35q12 9 25-2l12-10q11-15-2-23') +
    rect(35, 195, 49, 35) + path('m35 227 15-18 12 10 8-6 14 14', 'demo-faint') +
    wire('M93 80C163 80 131 143 205 143', 0, 7) + wire('M95 143H205', 2, 7) + wire('M96 211C156 211 143 143 205 143', 4, 7) +
    rect(205, 111, 55, 64) + path('m213 122 36 10-20 7-7 23-9-40Z') + wire('M271 143H331', 2, 7) +
    rect(341, 82, 104, 119) + path('M352 106h77m-77 21h50m-50 21h71', 'demo-faint') + circle(411, 175, 13) + path('m421 185 15 15') +
    text(70, 271, l[0]) + text(231, 271, l[1]) + text(393, 271, l[2]),
  write: (l) => doc(34, 80, 76, 107) + wire('M124 132H188', 0, 7) +
    path('M202 92h72m-72 22h53m-53 22h62m-62 22h47m-47 22h65') + wire('M286 132H344', 3, 7) +
    doc(356, 80, 84, 107) + group(path('M367 101h61m-61 14h61m-61 14h61m-61 14h47', 'demo-accent'), 'demo-ink') +
    text(72, 246, l[0]) + text(239, 246, l[1]) + text(399, 246, l[2]),
  novel: (l) => circle(81, 109, 19) + circle(45, 169, 12) + circle(118, 169, 12) + path('M71 126 51 158m40-32 20 32', 'demo-faint') +
    wire('M138 139H193', 0, 7) + path('M205 83h70m-70 26h70m-70 26h70m-70 26h70m-70 26h70') +
    wire('M285 139H340', 3, 7) + book(350, 96) + check(383, 167) +
    text(80, 249, l[0]) + text(240, 249, l[1]) + text(397, 249, l[2]),
  forward: (l) => [92, 139, 186].map((y, i) => rect(32, y - 14, 85, 28) + path(`M45 ${y}h${[49, 49, 34][i]}`, 'demo-faint') + wire(`M128 ${y}C166 ${y} 160 139 200 139`, i * 2, 7)).join('') +
    path('M200 96h75l-26 42v45l-23-12v-33Z') + wire('M276 139H344', 2, 7) + rect(354, 101, 89, 74) +
    group(path('M365 119h63m-63 16h48m-48 16h58', 'demo-accent'), 'demo-ink') +
    text(75, 247, l[0]) + text(238, 247, l[1]) + text(399, 247, l[2]),
  lexicon: (l) => doc(34, 68, 62, 80) + doc(58, 111, 62, 80) + wire('M131 142H194', 0, 7) +
    path('M208 89q33-18 66 0v104q-33 18-66 0Zm0 0q33 18 66 0m-66 37q33 18 66 0m-66 35q33 18 66 0') +
    wire('M285 142H348', 3, 7) + book(351, 97) + text(77, 248, l[0]) + text(241, 248, l[1]) + text(396, 248, l[2]),
  lab: (l) => path('M40 178h84M51 174v-61h28v61m0-86h32v86M45 94h37', 'demo-faint') + wire('M133 139H194', 0, 7) +
    path('m208 107 32-19 32 19v57l-32 19-32-19Zm0 0 32 19 32-19m-32 19v57') +
    wire('M282 139H342', 3, 7) + rect(353, 92, 89, 92) + check(372, 137) +
    text(82, 247, l[0]) + text(239, 247, l[1]) + text(398, 247, l[2]),
  game: (l) => path('M38 172v-73h81v73Zm15-18 16-16 17 16 18-36', 'demo-faint') + wire('M131 139H195', 0, 7) +
    path('M210 180h66m-62-49h20v49m15-72h20v72') + circle(228, 105, 9, 'demo-accent') +
    wire('M284 139H347', 3, 7) + rect(362, 77, 64, 119) + path('M384 182h20') + check(382, 137) +
    text(80, 247, l[0]) + text(240, 247, l[1]) + text(395, 247, l[2]),
  design: (l) => rect(33, 81, 87, 106) + rect(43, 91, 67, 23, 'demo-faint') + path('M43 126h67m-67 14h67m-67 14h42', 'demo-faint') +
    wire('M131 135H197', 0, 7) + path('M212 95h55v80h-55Zm-8 7h-9m9 66h-9m78-73h9m-9 80h9M225 114h30m-30 18h20', 'demo-faint') +
    wire('M286 135H345', 3, 7) + rect(355, 81, 87, 106) + path('m383 116-12 17 12 17m30-34 12 17-12 17m-12-39-9 45', 'demo-accent') +
    text(77, 247, l[0]) + text(239, 247, l[1]) + text(399, 247, l[2]),
  article: (l) => rect(35, 91, 83, 94) + path('M47 110h58m-58 17h45m-45 17h53m-53 17h31', 'demo-faint') +
    wire('M129 139H194', 0, 7) + doc(204, 83, 71, 102) + wire('M285 139H345', 3, 7) +
    doc(356, 83, 84, 102) + check(387, 172) + text(77, 247, l[0]) + text(239, 247, l[1]) + text(398, 247, l[2]),
  assistant: (l) => [64, 118, 172].map((y) => rect(30, y - 24, 78, 48) + path(`M44 ${y - 8}h50m-50 13h38m-38 13h44`, 'demo-faint')).join('') +
    [64, 118, 172].map((y, i) => wire(`M108 ${y}C160 ${y} 170 138 202 138`, i * 1.6, 7)).join('') +
    circle(240, 138, 34) + check(231, 133) +
    wire('M274 138H336', 2, 7) + doc(348, 90, 84, 100) + group(path('M362 114h56m-56 14h56m-56 14h40', 'demo-accent'), 'demo-ink') +
    text(69, 247, l[0]) + text(240, 247, l[1]) + text(390, 247, l[2]),
  flavor: (l) => doc(34, 84, 78, 104) + path('M48 108q10-8 20 0t20 0t20 0M48 132q10-8 20 0t20 0t20 0M48 156q10-8 20 0t20 0t20 0', 'demo-faint') +
    wire('M124 138H188', 0, 7) + path('M200 100h64l-24 34v34l-16 10v-44Z') +
    wire('M276 138H340', 3, 7) + doc(352, 84, 84, 104) + group(path('M366 110h56m-56 15h56m-56 15h38', 'demo-accent'), 'demo-ink') + check(398, 166) +
    text(73, 247, l[0]) + text(232, 247, l[1]) + text(394, 247, l[2]),
  ebook: (l) => doc(30, 76, 58, 82) + doc(50, 100, 58, 82) +
    wire('M120 138H184', 0, 7) + book(198, 92) +
    wire('M294 138H344', 3, 7) +
    [76, 126, 176].map((y, i) => rect(356, y, 92, 38, '', 5) + text(402, y + 25, ['EPUB', 'AZW3', 'PDF'][i], 'demo-mono')).join('') +
    text(70, 247, l[0]) + text(242, 247, l[1]) + text(402, 247, l[2]),
  print: (l) => rect(32, 80, 84, 108) + rect(44, 92, 60, 26, 'demo-faint') + path('M44 130h60m-60 13h60m-60 13h38', 'demo-faint') +
    wire('M128 138H186', 0, 7) + rect(198, 84, 118, 104) + path('M257 84v104M210 100h36m-36 13h36m-36 13h24M268 100h36m-36 13h24m-24 13h36', 'demo-faint') +
    wire('M328 138H382', 3, 7) + rect(394, 90, 50, 96) + group(path('M404 110h30m-30 13h30m-30 13h18', 'demo-accent'), 'demo-ink') +
    path('M388 102V86h16M428 86h16v16M444 170v16h-16M404 186h-16v-16', 'demo-faint') +
    text(74, 247, l[0]) + text(257, 247, l[1]) + text(419, 247, l[2]),
  reliability: (l) => doc(32, 88, 80, 100) + group(circle(88, 160, 10) + check(82, 158), 'demo-ink') +
    wire('M124 138H192', 0, 7) +
    group(rect(204, 92, 72, 92) + path('M204 116h72M216 136h48m-48 18h48m-48 18h30', 'demo-faint') + check(214, 148), 'demo-node', 0) +
    wire('M288 138H340', 3, 7) + doc(352, 88, 84, 100) + group(path('M366 110h56m-56 15h56m-56 15h38', 'demo-accent'), 'demo-ink') + check(398, 166) +
    wire('M394 206C336 232 168 232 84 202', 5, 9) +
    text(72, 247, l[0]) + text(240, 247, l[1]) + text(394, 247, l[2])
};

const labelCounts = { read: 6, time: 5, measure: 3, food: 4, bazi: 3, loop: 5, card: 3, pdf: 2, carrot: 3, table: 3, archive: 3, write: 3, novel: 3, forward: 3, lexicon: 3, lab: 3, game: 3, design: 3, article: 3, assistant: 3, flavor: 3, ebook: 3, print: 3, reliability: 3 };
export const demoKinds = Object.freeze(Object.keys(scenes));
export function renderProjectDemo(work, locale = 'zh') {
  const demo = work.demo;
  if (!demo || !scenes[demo.kind]) throw new Error(`Missing project demo: ${work.name}`);
  const copy = demo[locale];
  if (!Array.isArray(copy?.labels) || copy.labels.length !== labelCounts[demo.kind] || copy.labels.some(label => typeof label !== 'string' || !label.trim()) || !copy.summary || !copy.title) throw new Error(`Missing ${locale} demo copy: ${work.name}`);
  const id = `demo-${demo.kind}`;
  return `<figure class="project-art project-demo art--${esc(demo.kind)}" data-demo="${esc(demo.kind)}" data-demo-state="running"><svg class="project-process" viewBox="0 0 480 300" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">${esc(copy.title)}</title><desc id="${id}-desc">${esc(copy.summary)}</desc>${scenes[demo.kind](copy.labels)}</svg></figure>`;
}
