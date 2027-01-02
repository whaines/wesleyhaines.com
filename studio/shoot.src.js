import { studio, SETS } from './studio.src.js';
window.shoot = async (n, px, o = {}) => { const c = document.createElement('canvas'); document.body.replaceChildren(c); const s = studio(n, c, { keep: 1, ...o }); await s.ready; s.size(px, px, 1); s.pose(o.x || 0, o.y || 0, 1); s.at(o.t ?? 0); s.draw(); const u = c.toDataURL('image/png'); s.off(); return u; };
window.sets = Object.keys(SETS);
