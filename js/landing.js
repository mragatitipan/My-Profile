import {esc, ul} from './data.js';

/** Isi landing page orisinal dengan highlight Network Engineering & Cyber Security. */
export function renderLanding(p) {
  const initial = (p.name || 'R').trim().charAt(0).toLowerCase();
  const s = p.site || {};
  document.title = s.siteTitle || `${p.name} — Supervisor IT Engineering`;
  if (s.favicon) {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
    link.href = s.favicon;
  }

  document.getElementById('landing-content').innerHTML = `
    <nav class="topbar">
      <div class="brand">
        <div class="logo-box" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <circle cx="12" cy="11" r="2.5"/>
          </svg>
        </div>
        <div>
          <div class="brand-name">${esc((p.name || 'MUHAMMAD RAGA TITIPAN').toUpperCase())}</div>
          <div class="brand-sub">${esc((p.title || 'SUPERVISOR IT ENGINEERING').toUpperCase())}</div>
        </div>
      </div>
      <div class="top-actions">
        <button id="btn-cv" class="pill-btn">VIEW CV</button>
      </div>
    </nav>

    <div class="hero-main">
      <p class="eyebrow"><span class="dot"></span> ${esc(s.heroEyebrow || 'NETWORK ENGINEERING · CYBER SECURITY')}</p>
      <h1 class="hero-title">
        ${esc(s.heroTitle1 || 'Building resilient')}<br>
        <em>${esc(s.heroTitle2 || 'IT infrastructure.')}</em>
      </h1>
      <p class="hero-sub">${esc(s.heroSub || 'IT OPERATIONS · NETWORK SECURITY · SYSTEM ARCHITECTURE')}</p>
      <div class="hero-cta">
        <button id="start" class="btn-primary">EXPLORE 3D WORLD <span>↗</span></button>
        <button id="btn-how" class="btn-glass">HOW TO PLAY</button>
      </div>
      <div class="social-row">
        ${(() => {
          const c = p.contact || {};
          const list = p.socials?.length ? p.socials : [
            c.linkedin && {name: 'LinkedIn', url: c.linkedin},
            c.github && {name: 'GitHub', url: c.github},
            c.gitlab && {name: 'GitLab', url: c.gitlab},
            c.instagram && {name: 'Instagram', url: c.instagram},
            c.youtube && {name: 'YouTube', url: c.youtube},
            c.whatsapp && {name: 'WhatsApp', url: c.whatsapp},
          ].filter(Boolean);
          return list.filter(s => s.visible !== false).map(s => {
            let host = ''; try { host = new URL(s.url).hostname; } catch {}
            const ico = host ? `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32" alt="" width="14" height="14" style="border-radius:3px;vertical-align:middle;margin-right:6px" onerror="this.style.display='none'">` : '';
            return `<a href="${esc(s.url)}" target="_blank" rel="noopener">${ico}${esc(s.name)}</a>`;
          }).join('') + (c.email ? `<a href="mailto:${esc(c.email)}">📧 Email</a>` : '');
        })()}
      </div>
    </div>

    <footer class="bottombar">
      <span><span class="dot"></span> © ${new Date().getFullYear()} ${esc(p.name || 'Muhammad Raga Titipan, S.T., M.T.')}</span>
      <span class="sep">|</span>
      <button id="btn-terms" class="link-btn">Terms &amp; Privacy</button>
    </footer>

    <!-- Modal Terms & Conditions -->
    <div id="terms-modal" class="l-modal">
      <div class="l-card">
        <h2>Terms &amp; Privacy</h2>
        <p>Seluruh konten, desain, data pengalaman kerja, dan karya pada situs ini adalah hak cipta milik <b>${esc(p.name || 'Muhammad Raga Titipan, S.T., M.T.')}</b>.</p>
        <p>Situs ini hanya menampilkan informasi portofolio profesional dan tidak mengumpulkan atau melacak data pribadi pengunjung.</p>
        <button class="btn-primary" id="close-terms">Tutup</button>
      </div>
    </div>

    <!-- Modal How To Play -->
    <div id="how-modal" class="l-modal">
      <div class="l-card">
        <h2>How to Play</h2>
        <ul>
          <li><b>WASD / Arrow Keys:</b> Jalan keliling kota 3D</li>
          <li><b>Shift:</b> Lari lebih cepat</li>
          <li><b>Klik Layar + Mouse:</b> Putar kamera (ala GTA V)</li>
          <li><b>Scroll:</b> Zoom in / out</li>
          <li><b>E:</b> Masuk ke gedung untuk lihat Experience, Projects, Skills & Contact</li>
          <li><b>Esc:</b> Lepas kursor mouse / tutup jendela</li>
        </ul>
        <button class="btn-primary" id="close-how">Mengerti</button>
      </div>
    </div>

    <!-- Modal Quick CV -->
    <div id="cv-modal" class="l-modal">
      <div class="l-card l-card-wide">
        <div class="cv-head">
          <div>
            <h2>${esc(p.name)}</h2>
            <p class="cv-role">${esc(p.title)} · ${esc(p.tagline)}</p>
          </div>
          <button class="btn-glass" id="close-cv">Tutup</button>
        </div>
        <p>${esc(p.summary)}</p>
        <h3>Education</h3>
        ${(p.education || []).map(e => `<p><b>${esc(e.degree)}</b><br>${esc(e.school)} <small>(${esc(e.period)})</small></p>`).join('')}
        <h3>Experience</h3>
        ${(p.experience || []).map(e => `<p><b>${esc(e.role)}</b> · ${esc(e.company)} <small>(${esc(e.period)})</small></p>${ul(e.points)}`).join('')}
        <h3>Key Projects</h3>
        ${(p.projects || []).map(e => `<p><b>${esc(e.name)}</b> · ${esc(e.role)} <small>(${esc(e.period)})</small></p>${ul(e.points)}`).join('')}
        <h3>Skills</h3>
        ${(p.skills || []).map(s => `<p><b>${esc(s.group)}:</b> ${esc(s.items)}</p>`).join('')}
      </div>
    </div>
  `;

  const howModal = document.getElementById('how-modal');
  const cvModal = document.getElementById('cv-modal');
  const termsModal = document.getElementById('terms-modal');
  document.getElementById('btn-how').onclick = () => howModal.style.display = 'flex';
  document.getElementById('close-how').onclick = () => howModal.style.display = 'none';
  document.getElementById('btn-cv').onclick = () => cvModal.style.display = 'flex';
  document.getElementById('close-cv').onclick = () => cvModal.style.display = 'none';
  document.getElementById('btn-terms').onclick = () => termsModal.style.display = 'flex';
  document.getElementById('close-terms').onclick = () => termsModal.style.display = 'none';
  [howModal, cvModal, termsModal].forEach(m => m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; }));
}
