// Comic-style art drawn in code (same look as Road to Troodos): flat colours, thick ink outlines,
// one darker tone for shade on the right side and small white highlights.
const INK = '#1b1b22';
const svg = body => `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const shadow = '<ellipse cx="60" cy="133" rx="40" ry="5" fill="#000" opacity=".2" stroke="none"/>';
// shapes without an outline: shade, highlights, blush
const flat = (d, fill, more = '') => `<path d="${d}" fill="${fill}" stroke="none" ${more}/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none" ${more}/>`;
const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.8" fill="${INK}" stroke="none"/>${dot(x + 1.6, y - 2.2, 1.7, '#fff')}`;
const blush = (x1, x2, y) => dot(x1, y, 5, '#f2907c', 'opacity=".55"') + dot(x2, y, 5, '#f2907c', 'opacity=".55"');
// a thick inked line with a coloured core: tails, arms, horns
const cord = (d, color, w) => `<path d="${d}" fill="none" stroke-width="${w + 7}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;

const yiayia = happy => svg(`${shadow}
  <ellipse cx="48" cy="132" rx="10" ry="4.5" fill="${INK}"/><ellipse cx="72" cy="132" rx="10" ry="4.5" fill="${INK}"/>
  <path d="M30 131l10-53q20-8 40 0l10 53z" fill="#6a5aa8"/>
  ${flat('M72 77q5 0 8 1l10 53H76z', '#54468c')}
  <path d="M46 86h28l4 45H42z" fill="#f7efdc"/>
  <rect x="53" y="106" width="14" height="12" rx="2" fill="#f7efdc" stroke-width="2.5"/>
  ${cord('M41 84q-11 12-6 26', '#6a5aa8', 6)}${cord('M79 84q11 12 6 26', '#54468c', 6)}
  <circle cx="35" cy="112" r="5.5" fill="#f2c9a0" stroke-width="3"/><circle cx="85" cy="112" r="5.5" fill="#f2c9a0" stroke-width="3"/>
  <path d="M34 62q-7-47 26-47t26 47q-3 9-8 12H42q-5-3-8-12z" fill="#8c3b4a"/>
  ${flat('M70 17q17 8 16 45q-3 9-8 12h-5q9-28-3-57z', '#6e2c39')}
  ${dot(44, 30, 2, '#fff')}${dot(58, 22, 2, '#fff')}${dot(74, 28, 2, '#fff')}${dot(38, 44, 2, '#fff')}${dot(82, 44, 2, '#fff')}
  <ellipse cx="60" cy="54" rx="22" ry="21" fill="#f2c9a0"/>
  <path d="M39 50q3-18 21-17q18-1 21 17q-9-9-21-8q-12-1-21 8z" fill="#e6e6ec" stroke-width="3"/>
  <path d="M53 79l7 4 7-4 2 9-9-3-9 3z" fill="#8c3b4a" stroke-width="3"/>
  ${blush(44, 76, 63)}
  <circle cx="50" cy="55" r="8" fill="#fff" stroke-width="3"/><circle cx="70" cy="55" r="8" fill="#fff" stroke-width="3"/>
  <path d="M58 55h4" stroke-width="3"/>
  ${dot(50, 56, 3, INK)}${dot(70, 56, 3, INK)}${dot(51.2, 54.6, 1.1, '#fff')}${dot(71.2, 54.6, 1.1, '#fff')}
  <path d="M60 61q3 4 0 6" fill="none" stroke-width="2.5"/>
  ${happy ? '<path d="M52 68q8 7 16 0" fill="none" stroke-width="3"/>'
    : '<path d="M53 71q7-5 14 0" fill="none" stroke-width="3"/><path d="M42 64q-4 8 0 10q4-2 0-10z" fill="#7fc4e0" stroke-width="2"/>'}`);

export const art = {
  cat: svg(`${shadow}
    ${cord('M84 122q32 2 24-34', '#f5921e', 7)}
    <path d="M107.5 97h3.5M107 108h3.5" stroke="#c96a10" stroke-width="3"/>
    <ellipse cx="46" cy="132" rx="10" ry="5" fill="#f5921e"/><ellipse cx="74" cy="132" rx="10" ry="5" fill="#f5921e"/>
    <path d="M35 131q-4-36 25-37q29 1 25 37z" fill="#dcbb7e"/>
    ${flat('M68 95q20 5 17 36H72q4-20-4-36z', '#c19c5c')}
    <path d="M48 96l12 15 12-15" fill="none" stroke-width="3.5"/>
    <path d="M37 118h46" stroke-width="5"/><rect x="55" y="113.5" width="10" height="9" rx="2" fill="#ffd23a" stroke-width="2.5"/>
    <g transform="translate(0 5)">
    <path d="M30 49l-5-31 27 14zM90 49l5-31-27 14z" fill="#f5921e"/>
    ${flat('M32 41l-3-16 14 8zM88 41l3-16-14 8z', '#ffb9a8')}
    <ellipse cx="60" cy="61" rx="33" ry="29" fill="#f5921e"/>
    ${flat('M80 38q14 10 13 24q-1 14-13 23q8-23 0-47z', '#d97a12')}
    <path d="M29 58h8M30 66h7M91 58h-8M90 66h-7" stroke="#c96a10" stroke-width="3"/>
    <ellipse cx="60" cy="72" rx="15" ry="10" fill="#fff3c2" stroke="none"/>
    <path d="M33 41q27-39 54 0z" fill="#8a6234"/>
    ${flat('M66 21q15 5 21 20H74q-1-11-8-20z', '#6e4d27')}
    <path d="M35 37q25-9 50 0" fill="none" stroke="#3a2a16" stroke-width="5"/>
    ${cord('M20 44q40-11 80 0', '#8a6234', 4)}
    ${eye(48, 61)}${eye(72, 61)}
    <path d="M56 68h8l-4 5z" fill="#ff8a8a" stroke-width="2.5"/>
    <path d="M60 73q-6 7-12 2M60 73q6 7 12 2" fill="none" stroke-width="3"/>
    <path d="M38 70l-15-3M38 75l-15 3M82 70l15-3M82 75l15 3" stroke-width="2"/>
    </g>
    ${cord('M77 103q9 4 8 13', '#c19c5c', 6)}
    <circle cx="85" cy="118" r="5.5" fill="#d97a12" stroke-width="3"/>
    ${cord('M43 103q-9 4-9 13', '#dcbb7e', 6)}
    <path d="M24.5 107l15 15.5" stroke-width="7"/>
    <circle cx="34" cy="117" r="6" fill="#f5921e" stroke-width="3"/>
    <circle cx="16" cy="98" r="13" fill="#bfe6f5" fill-opacity=".75"/>
    <path d="M9 94q4-6 10-5" fill="none" stroke="#fff" stroke-width="3"/>`),

  yiayia: yiayia(false),
  yiayiaHappy: yiayia(true),

  turtle: svg(`${shadow}
    <rect x="40" y="108" width="16" height="23" rx="7" fill="#7db04e"/><rect x="82" y="108" width="16" height="23" rx="7" fill="#6a9a40"/>
    <path d="M44 127v4M50 127v4M86 127v4M92 127v4" stroke-width="2"/>
    ${cord('M108 111l6 4', '#8fbf5a', 3)}
    <path d="M44 106q-10 5-20-1q-13-8-9-23q4-12 18-10q12 2 14 15z" fill="#8fbf5a"/>
    ${flat('M40 76q6 4 7 11l-3 19q-6 3-12 2q10-12 8-32z', '#74a548')}
    <path d="M34 115q-2-53 38-53t40 53z" fill="#3f8f4a"/>
    ${flat('M88 67q25 11 24 48H98q1-32-10-48z', '#2f7239')}
    <path d="M60 82l12-8 12 8v12l-12 8-12-8zM72 74V63M84 82l13-7M84 94l16 6M60 82l-8-3M60 94l-14 7M72 102v5" fill="none" stroke="#2f7239" stroke-width="3"/>
    <path d="M46 82q6-11 16-15" fill="none" stroke="#86d291" stroke-width="4"/>
    <rect x="30" y="107" width="86" height="10" rx="5" fill="#e0b85a"/>
    <circle cx="27" cy="86" r="6" fill="#fff" stroke-width="2.5"/>${dot(25.5, 87, 2.8, INK)}${dot(26.5, 85.6, 1, '#fff')}
    ${dot(31, 97, 3.5, '#f2907c', 'opacity=".6"')}
    <path d="M18 97q5 4 11 1" fill="none" stroke-width="2.5"/>`),

  mouflon: svg(`${shadow}
    <rect x="42" y="114" width="12" height="16" rx="3" fill="#7a4a2a"/><rect x="66" y="114" width="12" height="16" rx="3" fill="#633a1f"/>
    <rect x="42" y="126" width="12" height="6" rx="2" fill="#2f2f3a" stroke-width="3"/><rect x="66" y="126" width="12" height="6" rx="2" fill="#2f2f3a" stroke-width="3"/>
    <ellipse cx="60" cy="102" rx="30" ry="24" fill="#9a6236"/>
    ${flat('M78 83q13 8 12 20q-1 12-13 20q9-20 1-40z', '#7d4f2b')}
    <ellipse cx="60" cy="110" rx="14" ry="13" fill="#e9dcbb" stroke="none"/>
    ${cord('M46 38q-34-22-34 12q0 24 22 14', '#f3e8cb', 8)}${cord('M74 38q34-22 34 12q0 24-22 14', '#e2d3ad', 8)}
    <path d="M19.7 27.6l1.6 4.8M11 37.9l4.8 1.4M9.5 50h5M18.9 63.4l-2.8 4.2M100.3 27.6l-1.6 4.8M109 37.9l-4.8 1.4M110.5 50h-5M101.1 63.4l2.8 4.2" stroke="#b9a273" stroke-width="2.5"/>
    <path d="M41 46l-13 3 11 7zM79 46l13 3-11 7z" fill="#b5794a" stroke-width="3"/>
    <path d="M40 34h40l-7 44q-13 10-26 0z" fill="#b5794a"/>
    ${flat('M69 35h10l-7 43q-4 3-8 4q7-24 5-47z', '#99623a')}
    <path d="M51 34q9 10 18 0z" fill="#7a4a2a" stroke-width="3"/>
    <ellipse cx="60" cy="74" rx="12" ry="9" fill="#f3e8cb"/>
    ${eye(50, 55)}${eye(70, 55)}
    <path d="M56 71h8l-4 4z" fill="${INK}" stroke-width="2"/>
    <path d="M56 78q4 3 8 0" fill="none" stroke-width="2"/>`),

  donkey: svg(`${shadow}
    <rect x="42" y="114" width="12" height="16" rx="3" fill="#6f7480"/><rect x="66" y="114" width="12" height="16" rx="3" fill="#5c616c"/>
    <rect x="42" y="126" width="12" height="6" rx="2" fill="#2f2f3a" stroke-width="3"/><rect x="66" y="126" width="12" height="6" rx="2" fill="#2f2f3a" stroke-width="3"/>
    <ellipse cx="60" cy="102" rx="29" ry="24" fill="#9aa0ad"/>
    ${flat('M78 83q12 8 11 20q-1 12-12 20q8-20 1-40z', '#7f8593')}
    <ellipse cx="60" cy="110" rx="14" ry="13" fill="#e6e8ee" stroke="none"/>
    <path d="M46 40q-18-32-8-38q13 5 18 34zM74 40q18-32 8-38q-13 5-18 34z" fill="#9aa0ad"/>
    ${flat('M45 33q-9-18-5-23q7 5 9 19zM75 33q9-18 5-23q-7 5-9 19z', '#f2b8b8')}
    <path d="M40 34h40l-5 44q-15 12-30 0z" fill="#9aa0ad"/>
    ${flat('M69 35h10l-5 43q-5 4-10 5q8-24 5-48z', '#7f8593')}
    <path d="M49 37q3-15 11-8q8-8 11 8z" fill="#3a3a44" stroke-width="3"/>
    <ellipse cx="60" cy="76" rx="17" ry="12" fill="#f4f1e8"/>
    ${dot(54, 73, 2.2, INK)}${dot(66, 73, 2.2, INK)}
    <path d="M52 80q8 5 16 0" fill="none" stroke-width="2.5"/>
    ${eye(50, 54)}${eye(70, 54)}`),

  // props for the intro comics, same canvas as the characters so they line up with them
  cheese: svg(`${shadow}<ellipse cx="60" cy="122" rx="46" ry="10" fill="#fff"/>
    ${flat('M24 124q36 12 72 0q-6 6-36 6t-36-6z', '#d9d9de')}
    <rect x="22" y="84" width="76" height="36" rx="7" fill="#fff3c2"/>
    ${flat('M80 86h11q5 0 5 5v24q0 3-5 3H80z', '#f0dc9a')}
    <path d="M36 92l14 20M54 92l14 20M72 92l14 20" stroke="#c9974f" stroke-width="5"/>
    <path d="M30 90h20" stroke="#fff" stroke-width="3"/>`),
  mystery: svg(`<circle cx="60" cy="86" r="38" fill="#ffd23a"/>
    ${flat('M82 55q20 16 14 42q-6 22-28 27q26-22 14-69z', '#f0b800')}
    <text x="60" y="108" text-anchor="middle" font-size="62" font-weight="900" fill="#e8392b" stroke-width="3" paint-order="stroke">?</text>`),
  bag: svg(`${shadow}<path d="M44 70q0-22 16-22t16 22" fill="none" stroke-width="7"/>
    <path d="M40 62l6-28 8 28zM58 60l6-32 8 32zM74 64l5-24 7 24z" fill="#f5921e"/>
    <path d="M46 34l-4-8M46 34l4-9M64 28l-4-9M64 28l5-8M79 40l-3-8M79 40l5-7" stroke="#45a03c"/>
    <path d="M26 70h68l-6 58H32z" fill="#e8392b"/>
    ${flat('M76 72h16l-6 54H74q6-27 2-54z', '#c22a1e')}
    <rect x="50" y="88" width="20" height="16" rx="3" fill="#ffd23a"/>`),
  watermelon: svg(`${shadow}<path d="M16 86a44 44 0 0 0 88 0z" fill="#3f8f4a"/>
    ${flat('M21 88a39 39 0 0 0 78 0z', '#d8f0c0')}
    <path d="M26 86a34 34 0 0 0 68 0z" fill="#ff5a5a" stroke-width="3"/>
    ${dot(46, 98, 3, INK)}${dot(60, 107, 3, INK)}${dot(74, 98, 3, INK)}${dot(60, 94, 2.5, INK)}`),
  ball: svg(`${shadow}<circle cx="60" cy="92" r="36" fill="#fff"/>
    <path d="M60 56a36 36 0 0 1 31 54L60 92z" fill="#e8392b"/><path d="M60 56a36 36 0 0 0-31 54L60 92z" fill="#2f7be0"/>
    <path d="M29 110a36 36 0 0 0 62 0L60 92z" fill="#ffd23a"/><circle cx="60" cy="92" r="6" fill="#fff"/>
    <path d="M40 70q6-7 13-9" fill="none" stroke="#fff" stroke-width="4"/>`),
  machine: svg(`${shadow}<path d="M60 40V22"/><circle cx="60" cy="18" r="6" fill="#e8392b"/>
    <rect x="24" y="40" width="72" height="88" rx="10" fill="#9aa3ab"/>
    ${flat('M80 42h8q6 0 6 8v68q0 8-6 8h-8z', '#7c858e')}
    <circle cx="60" cy="76" r="24" fill="#fff"/><path d="M60 76V60M60 76l12 8"/>
    <circle cx="40" cy="114" r="5" fill="#ffd23a"/><circle cx="60" cy="114" r="5" fill="#45a03c"/><circle cx="80" cy="114" r="5" fill="#e8392b"/>
    <path d="M32 50h16" stroke="#fff" stroke-width="3"/>`),
};

// ---- scenery: a strip of landscape that sits on the horizon behind the cast
const land = body => `<svg viewBox="0 0 400 120" xmlns="http://www.w3.org/2000/svg"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const house = (x, y, w, h, wall, roof) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}"/>
  <path d="M${x - 5} ${y}l${w / 2 + 5}-${h * 0.6} ${w / 2 + 5} ${h * 0.6}z" fill="${roof}"/>
  <rect x="${x + w * 0.2}" y="${y + h * 0.3}" width="${w * 0.22}" height="${h * 0.3}" fill="#7fc4e0" stroke-width="2"/>
  <rect x="${x + w * 0.58}" y="${y + h * 0.45}" width="${w * 0.24}" height="${h * 0.55}" fill="#8a6234" stroke-width="2"/>`;
const cypress = (x, y, h, color = '#27502d') => `<ellipse cx="${x}" cy="${y - h / 2}" rx="${h * 0.22}" ry="${h / 2}" fill="${color}"/>`;
const pine = (x, y, s = 1) => [0, 1, 2].map(j => `<path d="M${x} ${y - s * (30 + j * 12)}l${s * (14 - j * 3)} ${s * 22}h${-s * (28 - j * 6)}z" fill="${['#27502d', '#2f6336', '#3c7a44'][j]}"/>`).join('');
const bumps = (y, step, lift, fill) => `<path d="M-4 124V${y}${Array.from({ length: Math.ceil(408 / step) }, () => `q${step / 2}-${lift} ${step} 0`).join('')}V124z" fill="${fill}"/>`;
const village = (hill, front, wall, roof, dome) => land(`
  <path d="M-4 124V84Q60 50 130 76T260 68T404 78V124z" fill="${hill}"/>
  ${cypress(198, 92, 46)}${cypress(214, 96, 34)}${cypress(336, 94, 40)}
  ${house(40, 62, 36, 34, wall, roof)}${house(104, 70, 30, 28, wall, roof)}
  <rect x="250" y="56" width="40" height="42" fill="${wall}"/><path d="M250 56a20 20 0 0 1 40 0z" fill="${dome}"/>
  <path d="M270 36v-12M265 28h10" stroke-width="3"/><rect x="263" y="74" width="14" height="24" rx="7" fill="#8a6234" stroke-width="2"/>
  <path d="M-4 124V104Q100 88 200 102T404 98V124z" fill="${front}"/>`);

const backdrops = {
  village: village('#9ccf7a', '#7fb85e', '#f7efdc', '#dc6a45', '#2f7be0'),
  evening: village('#b98a5a', '#96683f', '#f3d9b0', '#a8452c', '#3a4a8c'),
  garden: land(`${bumps(92, 44, 22, '#4f9a3c')}
    ${[30, 118, 206, 294, 372].map(x => `<path d="M${x} 96V70" stroke="#2f7239" stroke-width="4"/><circle cx="${x}" cy="62" r="11" fill="#ffd23a"/><circle cx="${x}" cy="62" r="4.5" fill="#8a6234" stroke-width="2"/>`).join('')}
    ${Array.from({ length: 14 }, (_, k) => `<path d="M${k * 30 + 2} 124V96l6-7 6 7v28z" fill="#f7efdc"/>`).join('')}
    <path d="M-4 104H404M-4 116H404" stroke-width="3"/>`),
  beach: land(`<path d="M-4 124V74H404V124z" fill="#2f9fd0"/>
    <path d="M250 74q30-26 70-8q14 6 22 8z" fill="#9ccf7a"/>
    <path d="M10 88q10-7 20 0t20 0M90 100q10-7 20 0t20 0M200 90q10-7 20 0t20 0M300 104q10-7 20 0t20 0M150 110q10-7 20 0t20 0" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M100 82h44l-8 12h-28z" fill="#e8392b"/><path d="M122 82V44l22 32z" fill="#fff"/><path d="M122 82V50l-16 26z" fill="#ffd23a"/>
    ${bumps(112, 80, 10, '#f6e3a1')}`),
  mountain: land(`<path d="M-4 124L56 44l40 44 70-76 66 80 52-50 120 82z" fill="#8fa3c7"/>
    <path d="M56 44l14 16-12 4-10-6zM166 12l20 24-14 6-10-10-12 8zM284 42l14 14-12 6-12-6z" fill="#fff"/>
    ${pine(24, 118)}${pine(108, 122, 0.8)}${pine(236, 120)}${pine(330, 124, 0.9)}${pine(378, 120, 0.7)}
    ${bumps(114, 100, 8, '#eef3f7')}`),
};
const cloud = `<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg"><path d="M22 50q-18 0-16-14q2-12 16-10q2-16 20-16q14 0 20 12q8-8 20-4q12 4 10 16q14 0 14 9t-14 7z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M30 42h34M74 42h18" stroke="#d5e6f2" stroke-width="4" stroke-linecap="round"/></svg>`;
/** The layers that turn a plain sky into a place: two clouds and the landscape on the horizon. */
// The screen is rebuilt after every tap. A negative delay taken from the clock puts each new cloud
// where the old one was, so the sky does not jump back. The periods match the durations in style.css.
const at = seconds => `style="animation-delay:-${((performance.now() / 1000) % (seconds * 2)).toFixed(2)}s"`;
export const scenery = bg => `<div class="cloud" ${at(16)}>${cloud}</div><div class="cloud far" ${at(23)}>${cloud}</div><div class="backdrop">${backdrops[bg]}</div>`;

/** Speaker icon for the listen button and the sound switch; crossed out when the sound is off. */
export const speaker = (on = true) => `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M3.5 9.5h3.5l5-4.5v14l-5-4.5H3.5z" fill="${INK}"/>
  ${on ? '<path d="M15.5 9q2.2 3 0 6M18.3 6.6q4.2 5.4 0 10.8" fill="none"/>' : '<path d="M15.5 9l5.5 6M21 9l-5.5 6" fill="none" stroke="#e8392b" stroke-width="2.8"/>'}
</g></svg>`;

/** Greek flag: nine stripes and a white cross in the corner. */
export const flag = `<svg viewBox="0 0 27 18" xmlns="http://www.w3.org/2000/svg"><rect width="27" height="18" fill="#fff"/><path d="M0 1h27M0 5h27M0 9h27M0 13h27M0 17h27" stroke="#0d5eaf" stroke-width="2"/><rect width="10" height="10" fill="#0d5eaf"/><path d="M5 0v10M0 5h10" stroke="#fff" stroke-width="2"/></svg>`;

/** Jagged comic burst with a word inside. */
export function burst(text) {
  let pts = '';
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12, r = i & 1 ? 62 : 100 - (i % 3) * 8;
    pts += `${(130 + Math.cos(a) * r * 1.25).toFixed(1)},${(85 + Math.sin(a) * r * 0.8).toFixed(1)} `;
  }
  return `<svg viewBox="0 0 260 170" xmlns="http://www.w3.org/2000/svg"><polygon points="${pts}" fill="#ffe14a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <text x="130" y="98" text-anchor="middle" font-size="${Math.min(38, Math.round(270 / text.length))}" font-weight="900" fill="#e8392b" stroke="${INK}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${text}</text></svg>`;
}
