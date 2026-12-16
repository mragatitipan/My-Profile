// Sumber data: localStorage ('rga_profile') dulu, kalau kosong baru fetch data/profile.json

export async function loadProfile() {
  const local = localStorage.getItem('rga_profile');
  if (local) {
    try { return JSON.parse(local); } catch {}
  }
  const r = await fetch('data/profile.json?' + Date.now());
  if (!r.ok) throw new Error('Gagal memuat data/profile.json');
  return r.json();
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

export const ul = arr => '<ul>' + (arr || []).map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';

const imgs = arr => (arr || []).map(src => `<img src="${esc(src)}" alt="Preview">`).join('');
const logoImg = src => src ? `<img src="${esc(src)}" alt="Logo" style="height:42px;width:auto;border-radius:8px;margin-right:10px;vertical-align:middle">` : '';

/** Ubah profil jadi daftar gedung untuk game. */
export function profileToSpots(p) {
  const c = p.contact || {};
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : '';
  return [
    {name: 'Telkom University', type: 'telkom', color: 0xdc2626, x: -42, z: -8,
      html: (p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" style="max-height:140px">` : '') +
        `<p>${esc(p.summary)}</p><h3>Education</h3>` +
        (p.education || []).map(e => `<p><b>${esc(e.degree)}</b><br>${esc(e.school)} · ${esc(e.period)}</p>`).join('')},
    {name: 'Rohtek · Pupuk Kujang', type: 'rohtek', color: 0xf97316, x: 42, z: -12,
      html: (p.experience || []).filter(e => e.company.includes('Rohtek')).map(e =>
        `<h3>${logoImg(e.logo)}${esc(e.role)} · ${esc(e.company)}</h3><small>${esc(e.period)}</small>${ul(e.points)}${imgs(e.images)}`).join('')},
    {name: 'Nutech Integrasi', type: 'nutech', color: 0x2563eb, x: 42, z: 12,
      html: (p.experience || []).filter(e => e.company.includes('Nutech')).map(e =>
        `<h3>${logoImg(e.logo)}${esc(e.role)} · ${esc(e.company)}</h3><small>${esc(e.period)}</small>${ul(e.points)}${imgs(e.images)}`).join('') +
        '<h3>Skills & Achievements</h3>' + (p.skills || []).map(s => `<p><b>${esc(s.group)}:</b> ${esc(s.items)}</p>`).join('')},
    {name: 'Projects', type: 'office', color: 0x3b82f6, x: -42, z: 12,
      html: (p.projects || []).map(e => `<h3>${esc(e.name)}</h3><small>${esc(e.role)} · ${esc(e.period)}</small>${ul(e.points)}${imgs(e.images)}`).join('')},
    {name: 'Contact', type: 'office', color: 0xeab308, x: 0, z: -40,
      html: `<p>📧 ${esc(c.email)}<br>📱 ${esc(c.phone)}<br>📍 ${esc(c.location)}</p><p>${(p.socials?.length ? p.socials : [
        c.whatsapp && {name: 'WhatsApp', url: c.whatsapp}, c.linkedin && {name: 'LinkedIn', url: c.linkedin},
        c.github && {name: 'GitHub', url: c.github}, c.gitlab && {name: 'GitLab', url: c.gitlab},
        c.instagram && {name: 'Instagram', url: c.instagram}, c.youtube && {name: 'YouTube', url: c.youtube}
      ].filter(Boolean)).filter(s => s.visible !== false).map(s => link(s.url, s.name)).join(' · ')}</p><p>${esc(p.availability)}</p>`},
  ];
}
