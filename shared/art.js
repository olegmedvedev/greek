// Comic-style characters drawn in code: flat colours, thick ink outlines (same look as Road to Troodos).
const INK = '#1b1b22';
const svg = body => `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const shadow = '<ellipse cx="60" cy="133" rx="40" ry="5" fill="#000" opacity=".2" stroke="none"/>';
const eyes = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="4.5" fill="${INK}" stroke="none"/><circle cx="${x2}" cy="${y}" r="4.5" fill="${INK}" stroke="none"/>`;

export const art = {
  cat: svg(`${shadow}
    <path d="M86 122q30 0 22-34" fill="none" stroke-width="13"/>
    <path d="M86 122q30 0 22-34" fill="none" stroke="#f5921e" stroke-width="6"/>
    <ellipse cx="60" cy="108" rx="28" ry="24" fill="#f5921e"/>
    <ellipse cx="60" cy="114" rx="14" ry="15" fill="#fff3c2" stroke="none"/>
    <path d="M30 50l-4-30 26 14zM90 50l4-30-26 14z" fill="#f5921e"/>
    <circle cx="60" cy="60" r="31" fill="#f5921e"/>
    <path d="M31 40q29-36 58 0z" fill="#8a6234"/>
    <path d="M22 41h76" stroke-width="8"/>
    ${eyes(48, 72, 60)}
    <path d="M56 69h8l-4 5z" fill="#ff8a8a" stroke-width="2.5"/>
    <path d="M60 74q-6 7-12 2M60 74q6 7 12 2" fill="none" stroke-width="3"/>
    <path d="M36 68l-14-3M36 74l-14 3M84 68l14-3M84 74l14 3" stroke-width="2"/>
    <path d="M26 114l-10 16" stroke-width="7"/>
    <circle cx="32" cy="102" r="13" fill="#bfe6f5"/>
    <path d="M26 98q4-5 9-4" fill="none" stroke="#fff" stroke-width="3"/>`),

  yiayia: svg(`${shadow}
    <path d="M32 132l10-56h36l10 56z" fill="#5b4a8a"/>
    <path d="M48 80h24v52h-24z" fill="#f7efdc"/>
    <circle cx="60" cy="50" r="26" fill="#f2c9a0"/>
    <path d="M32 56q-6-42 28-42t28 42q-8-24-28-24t-28 24z" fill="#3a3a44"/>
    <circle cx="50" cy="52" r="8" fill="#fff" stroke-width="3"/><circle cx="70" cy="52" r="8" fill="#fff" stroke-width="3"/>
    <path d="M58 52h4" stroke-width="3"/>
    <circle cx="50" cy="53" r="3" fill="${INK}" stroke="none"/><circle cx="70" cy="53" r="3" fill="${INK}" stroke="none"/>
    <path d="M52 68q8-5 16 0" fill="none" stroke-width="3"/>
    <path d="M42 62q-4 8 0 10q4-2 0-10z" fill="#7fc4e0" stroke-width="2"/>`),

  turtle: svg(`${shadow}
    <rect x="40" y="110" width="15" height="20" rx="6" fill="#8fbf5a"/><rect x="82" y="110" width="15" height="20" rx="6" fill="#8fbf5a"/>
    <path d="M110 110l9 5" stroke-width="7"/>
    <path d="M40 108q-22 6-24-12q-2-18 14-18t16 18z" fill="#8fbf5a"/>
    <path d="M34 116q0-54 38-54t38 54z" fill="#3f8f4a"/>
    <path d="M54 116l9-30h18l9 30M63 86l9-22 9 22" fill="none" stroke-width="3"/>
    <circle cx="25" cy="90" r="3.5" fill="${INK}" stroke="none"/>
    <path d="M19 100q5 3 10 0" fill="none" stroke-width="2.5"/>`),

  mouflon: svg(`${shadow}
    <rect x="42" y="116" width="11" height="16" rx="3" fill="#5e3a22"/><rect x="67" y="116" width="11" height="16" rx="3" fill="#5e3a22"/>
    <ellipse cx="60" cy="102" rx="30" ry="24" fill="#9a6236"/>
    <ellipse cx="60" cy="110" rx="14" ry="13" fill="#e9dcbb" stroke="none"/>
    <path d="M46 38q-34-22-34 12q0 24 22 14" fill="none" stroke-width="15"/>
    <path d="M46 38q-34-22-34 12q0 24 22 14" fill="none" stroke="#f3e8cb" stroke-width="7"/>
    <path d="M74 38q34-22 34 12q0 24-22 14" fill="none" stroke-width="15"/>
    <path d="M74 38q34-22 34 12q0 24-22 14" fill="none" stroke="#f3e8cb" stroke-width="7"/>
    <path d="M40 34h40l-7 44q-13 10-26 0z" fill="#b5794a"/>
    <ellipse cx="60" cy="74" rx="12" ry="9" fill="#f3e8cb"/>
    ${eyes(50, 70, 54)}
    <path d="M56 71h8l-4 4z" fill="${INK}" stroke-width="2"/>`),
  donkey: svg(`${shadow}
    <rect x="42" y="116" width="11" height="16" rx="3" fill="#6f7480"/><rect x="67" y="116" width="11" height="16" rx="3" fill="#6f7480"/>
    <ellipse cx="60" cy="102" rx="29" ry="24" fill="#9aa0ad"/>
    <ellipse cx="60" cy="110" rx="14" ry="13" fill="#e6e8ee" stroke="none"/>
    <path d="M46 40q-18-32-8-38q13 5 18 34zM74 40q18-32 8-38q-13 5-18 34z" fill="#9aa0ad"/>
    <path d="M45 33q-9-18-5-23q7 5 9 19zM75 33q9-18 5-23q-7 5-9 19z" fill="#f2b8b8" stroke="none"/>
    <path d="M40 34h40l-5 44q-15 12-30 0z" fill="#9aa0ad"/>
    <path d="M52 35q8-12 16 0z" fill="#3a3a44"/>
    <ellipse cx="60" cy="75" rx="16" ry="11" fill="#f4f1e8"/>
    <circle cx="54" cy="75" r="2.2" fill="${INK}" stroke="none"/><circle cx="66" cy="75" r="2.2" fill="${INK}" stroke="none"/>
    ${eyes(50, 70, 52)}`),
  // props for the intro comics, same canvas as the characters so they line up with them
  cheese: svg(`${shadow}<ellipse cx="60" cy="122" rx="46" ry="10" fill="#fff"/>
    <rect x="22" y="84" width="76" height="36" rx="7" fill="#fff3c2"/>
    <path d="M36 92l14 20M54 92l14 20M72 92l14 20" stroke="#c9974f" stroke-width="5"/>`),
  mystery: svg(`<circle cx="60" cy="86" r="38" fill="#ffd23a"/>
    <text x="60" y="108" text-anchor="middle" font-size="62" font-weight="900" fill="#e8392b" stroke-width="3" paint-order="stroke">?</text>`),
  bag: svg(`${shadow}<path d="M44 70q0-22 16-22t16 22" fill="none" stroke-width="7"/>
    <path d="M40 62l6-28 8 28zM58 60l6-32 8 32zM74 64l5-24 7 24z" fill="#f5921e"/>
    <path d="M46 34l-4-8M46 34l4-9M64 28l-4-9M64 28l5-8M79 40l-3-8M79 40l5-7" stroke="#45a03c"/>
    <path d="M26 70h68l-6 58H32z" fill="#e8392b"/>
    <rect x="50" y="88" width="20" height="16" rx="3" fill="#ffd23a"/>`),
  watermelon: svg(`${shadow}<path d="M16 86a44 44 0 0 0 88 0z" fill="#3f8f4a"/>
    <path d="M26 86a34 34 0 0 0 68 0z" fill="#ff5a5a"/>
    <circle cx="46" cy="98" r="3" fill="${INK}" stroke="none"/><circle cx="60" cy="107" r="3" fill="${INK}" stroke="none"/><circle cx="74" cy="98" r="3" fill="${INK}" stroke="none"/>`),
  ball: svg(`${shadow}<circle cx="60" cy="92" r="36" fill="#fff"/>
    <path d="M60 56a36 36 0 0 1 31 54L60 92z" fill="#e8392b"/><path d="M60 56a36 36 0 0 0-31 54L60 92z" fill="#2f7be0"/>
    <path d="M29 110a36 36 0 0 0 62 0L60 92z" fill="#ffd23a"/><circle cx="60" cy="92" r="6" fill="#fff"/>`),
  machine: svg(`${shadow}<path d="M60 40V22"/><circle cx="60" cy="18" r="6" fill="#e8392b"/>
    <rect x="24" y="40" width="72" height="88" rx="10" fill="#9aa3ab"/>
    <circle cx="60" cy="76" r="24" fill="#fff"/><path d="M60 76V60M60 76l12 8"/>
    <circle cx="40" cy="114" r="5" fill="#ffd23a"/><circle cx="60" cy="114" r="5" fill="#45a03c"/><circle cx="80" cy="114" r="5" fill="#e8392b"/>`),
};

art.yiayiaHappy = art.yiayia.replace('<path d="M52 68q8-5 16 0" fill="none" stroke-width="3"/>', '<path d="M51 65q9 8 18 0" fill="none" stroke-width="3"/>').replace('<path d="M42 62q-4 8 0 10q4-2 0-10z" fill="#7fc4e0" stroke-width="2"/>', '');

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
