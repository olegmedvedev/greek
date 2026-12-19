// Local player profiles: everything lives in this browser's localStorage, no accounts or passwords.
const KEY = 'greek-profiles';
const load = () => JSON.parse(localStorage.getItem(KEY) ?? '{"users":[],"current":null}');
const save = s => localStorage.setItem(KEY, JSON.stringify(s));
const find = (s, name) => s.users.find(u => u.name === name);

export const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const users = () => load().users;
export const current = () => { const s = load(); return find(s, s.current)?.name ?? null; };

/** Returns an error message for the player, or null when the profile was created and selected. */
export function addUser(raw, avatar) {
  const name = raw.trim().slice(0, 12), s = load();
  if (!name) return 'Напиши своё имя!';
  if (find(s, name)) return 'Такой детектив уже есть!';
  s.users.push({ name, avatar, stars: {} });
  s.current = name;
  save(s);
  return null;
}
/** Returns an error message for the player, or null when the profile was renamed. */
export function renameUser(old, raw) {
  const name = raw.trim().slice(0, 12), s = load(), u = find(s, old);
  if (!u) throw new Error('No such player: ' + old);
  if (!name) return 'Напиши имя!';
  if (name !== old && find(s, name)) return 'Такой детектив уже есть!';
  u.name = name;
  if (s.current === old) s.current = name;
  save(s);
  return null;
}
export function setAvatar(name, avatar) {
  const s = load(), u = find(s, name);
  if (!u) throw new Error('No such player: ' + name);
  u.avatar = avatar;
  save(s);
}
export function selectUser(name) { const s = load(); s.current = name; save(s); }
export function removeUser(name) {
  const s = load();
  s.users = s.users.filter(u => u.name !== name);
  if (s.current === name) s.current = null;
  save(s);
}

// profiles made before avatars existed have none
export const avatar = name => find(load(), name).avatar ?? 'cat';
export const stars = (lesson, name = current()) => find(load(), name)?.stars[lesson] ?? 0;
export const totalStars = name => Object.values(find(load(), name).stars).reduce((a, b) => a + b, 0);
/** The unfinished run of a lesson, or null. */
export const loadRun = lesson => { const s = load(); return find(s, s.current)?.runs?.[lesson] ?? null; };
export function saveRun(lesson, run) {
  const s = load(), u = find(s, s.current);
  if (!u) throw new Error('No player selected');
  (u.runs ??= {})[lesson] = run;
  save(s);
}
export function clearRun(lesson) {
  const s = load(), u = find(s, s.current);
  if (!u) throw new Error('No player selected');
  if (u.runs) delete u.runs[lesson];
  save(s);
}
/** Keeps the best result. */
export function saveStars(lesson, n) {
  const s = load(), u = find(s, s.current);
  if (!u) throw new Error('No player selected');
  u.stars[lesson] = Math.max(n, u.stars[lesson] ?? 0);
  save(s);
}
