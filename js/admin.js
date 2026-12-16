// Editor data profil 100% client-side (LocalStorage + UI Accordion + Live Image Preview)

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'rga_profile';
const PW_KEY = 'rga_admin_pw';
const getPw = () => localStorage.getItem(PW_KEY) || 'admin123';

/** Modal konfirmasi custom (menggantikan confirm() & alert() bawaan browser) */
function askConfirm(title, msg, okText = 'Ya, Hapus') {
  return new Promise(resolve => {
    $('cm-title').textContent = title;
    $('cm-msg').textContent = msg;
    $('cm-ok').textContent = okText;
    $('confirm-modal').style.display = 'flex';
    const done = val => { $('confirm-modal').style.display = 'none'; resolve(val); };
    $('cm-ok').onclick = () => done(true);
    $('cm-cancel').onclick = () => done(false);
  });
}

const SITE = [
  ['siteTitle', 'Judul Website / Nama Domain (Tab Browser)', '', 'Contoh: Muhammad Raga Titipan — Portfolio'],
  ['heroEyebrow', 'Teks Atas Judul (Eyebrow)', '', 'Contoh: NETWORK ENGINEERING · CYBER SECURITY'],
  ['heroTitle1', 'Judul Besar Baris 1', '', 'Contoh: Building resilient'],
  ['heroTitle2', 'Judul Besar Baris 2 (Italic)', '', 'Contoh: IT infrastructure.'],
  ['heroSub', 'Sub-Judul Landing Page', '', 'Contoh: IT OPERATIONS · NETWORK SECURITY'],
  ['footerLeft', 'Footer Kiri', '', 'Contoh: SUPERVISOR IT ENGINEERING'],
  ['footerRight', 'Footer Kanan', '', 'Contoh: JAKARTA, INDONESIA'],
];
const SIMPLE = [
  ['name', 'Nama Lengkap & Gelar', '', 'Contoh: Muhammad Raga Titipan, S.T., M.T.'],
  ['title', 'Jabatan', '', 'Contoh: Supervisor IT Engineering'],
  ['tagline', 'Tagline', '', 'Contoh: Full-Stack Developer & Cyber Security Specialist'],
  ['summary', 'Profile Summary', 'area', 'Ceritakan ringkas pengalaman & keahlian Anda...'],
  ['availability', 'Availability', '', 'Contoh: Available for: Full-time, Remote'],
  ['languages', 'Languages', '', 'Contoh: Indonesian (Native), English (Professional)'],
];
const CONTACT = [
  ['email', 'Email', '', 'Contoh: nama@email.com'],
  ['phone', 'Telepon', '', 'Contoh: +62 852-xxxx-xxxx'],
  ['whatsapp', 'WhatsApp URL', '', 'Contoh: https://wa.me/62852xxxx'],
  ['location', 'Lokasi', '', 'Contoh: Jakarta, Indonesia'],
  ['linkedin', 'LinkedIn URL', '', 'Contoh: https://linkedin.com/in/username'],
  ['github', 'GitHub URL', '', 'Contoh: https://github.com/username'],
  ['gitlab', 'GitLab URL', '', 'Contoh: https://gitlab.com/username'],
  ['instagram', 'Instagram URL', '', 'Contoh: https://instagram.com/username'],
  ['youtube', 'YouTube URL', '', 'Contoh: https://youtube.com/@username'],
];
const LISTS = {
  socials: {label: '🔗 Media Sosial (Bebas)', hasToggle: true, fields: [['name', 'Nama Platform', '', 'Contoh: TikTok / X / Telegram'], ['url', 'URL Profil', '', 'Contoh: https://tiktok.com/@username']]},
  experience: {label: '💼 Work Experience', open: true, hasLogo: true, hasImages: true, fields: [['role', 'Posisi'], ['company', 'Perusahaan'], ['period', 'Periode'], ['points', 'Poin (1 baris = 1 poin)', 'lines']]},
  projects: {label: '🚀 Key Projects', open: true, hasImages: true, fields: [['name', 'Nama Project'], ['role', 'Peran'], ['period', 'Periode'], ['points', 'Poin (1 baris = 1 poin)', 'lines']]},
  education: {label: '🎓 Education', fields: [['degree', 'Gelar'], ['school', 'Kampus'], ['period', 'Periode']]},
  leadership: {label: '🏆 Leadership & Other', fields: [['title', 'Judul'], ['period', 'Periode'], ['points', 'Poin (1 baris = 1 poin)', 'lines']]},
  skills: {label: '⚡ Skills', fields: [['group', 'Kelompok'], ['items', 'Daftar Skill (pisah koma)', 'area']]},
  achievements: {label: '🏅 Achievements', fields: [['title', 'Judul'], ['text', 'Isi', 'area']]},
};

let data = null;
let activeTab = 'site';

function compressImage(file, maxW = 800) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = img.width * scale; c.height = img.height * scale;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.78));
    };
    img.src = URL.createObjectURL(file);
  });
}

function imageUploader(parent, labelText, getArr, setArr, multiple = true) {
  const l = document.createElement('label'); l.textContent = labelText;
  const btn = document.createElement('label'); btn.className = 'upload-btn';
  btn.innerHTML = `📷 ${multiple ? 'Pilih / Tambah Gambar' : 'Pilih Gambar'}`;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = multiple;
  btn.append(inp);

  const thumbs = document.createElement('div'); thumbs.className = 'thumbs';
  const draw = () => {
    thumbs.innerHTML = '';
    (getArr() || []).forEach((src, idx) => {
      const wrap = document.createElement('div'); wrap.className = 'thumb';
      const img = document.createElement('img'); img.src = src; img.title = 'Klik untuk perbesar';
      img.onclick = () => { $('lb-img').src = src; $('lightbox').style.display = 'flex'; };
      const del = document.createElement('button'); del.textContent = '×';
      del.onclick = () => { const a = getArr(); a.splice(idx, 1); setArr(a); draw(); };
      wrap.append(img, del); thumbs.append(wrap);
    });
  };
  inp.onchange = async () => {
    const res = [];
    for (const f of inp.files) res.push(await compressImage(f, multiple ? 800 : 400));
    setArr(multiple ? [...(getArr() || []), ...res] : res.slice(0, 1));
    draw();
  };
  draw();
  parent.append(l, btn, thumbs);
}

function field(parent, obj, [key, label, type, ph]) {
  const wrap = document.createElement('div');
  const l = document.createElement('label'); l.textContent = label;
  const el = document.createElement(type ? 'textarea' : 'input');
  el.placeholder = ph || `Isi ${label.toLowerCase()}...`;
  el.value = type === 'lines' ? (obj[key] || []).join('\n') : (obj[key] ?? '');
  el.oninput = () => { obj[key] = type === 'lines' ? el.value.split('\n').map(s => s.trim()).filter(Boolean) : el.value; };
  wrap.append(l, el);
  parent.append(wrap);
}

const TABS = [
  ['site', '🌐 Website & Landing'],
  ['main', '👤 Info Utama & Foto'],
  ['contact', '📞 Kontak & Sosmed'],
  ...Object.entries(LISTS).map(([k, v]) => [k, v.label]),
];

function renderSidebar() {
  const sb = $('sidebar'); sb.innerHTML = '';
  TABS.forEach(([id, label]) => {
    const b = document.createElement('button');
    b.className = 'nav-btn' + (activeTab === id ? ' active' : '');
    b.textContent = label;
    b.onclick = () => { activeTab = id; function startApp() {
  $('login-box').style.display = 'none';
  $('app-wrap').style.display = 'flex';
  render();
}

if (sessionStorage.getItem('rga_auth') === '1') {
  startApp();
} else {
  $('login-box').style.display = 'block';
  $('pw-btn').onclick = () => {
    if ($('pw-in').value === getPw()) {
      sessionStorage.setItem('rga_auth', '1');
      startApp();
    } else {
      $('pw-err').textContent = 'Password salah!';
    }
  };
  $('pw-in').onkeydown = e => { if (e.key === 'Enter') $('pw-btn').click(); };
} };
    sb.append(b);
  });
}

function render() {
  renderSidebar();
  const f = $('form'); f.innerHTML = '';
  const title = TABS.find(t => t[0] === activeTab)?.[1] || '';
  const h = document.createElement('h2'); h.textContent = title; f.append(h);

  if (activeTab === 'site') {
    const g = document.createElement('div'); g.className = 'grid-2';
    data.site = {
      siteTitle: `${data.name || 'Muhammad Raga Titipan'} — Supervisor IT Engineering`,
      heroEyebrow: 'NETWORK ENGINEERING · CYBER SECURITY',
      heroTitle1: 'Building resilient',
      heroTitle2: 'IT infrastructure.',
      heroSub: 'IT OPERATIONS · NETWORK SECURITY · SYSTEM ARCHITECTURE',
      footerLeft: 'SUPERVISOR IT ENGINEERING',
      footerRight: 'JAKARTA, INDONESIA',
      ...(data.site || {}),
    };
    SITE.forEach(s => field(g, data.site, s));
    f.append(g);
    imageUploader(f, 'Favicon Website (Ikon Tab Browser)', () => data.site.favicon ? [data.site.favicon] : [], a => { data.site.favicon = a[0] || ''; }, false);

    const pwWrap = document.createElement('div');
    pwWrap.style.marginTop = '20px'; pwWrap.style.paddingTop = '16px'; pwWrap.style.borderTop = '1px solid rgba(255,255,255,.08)';
    pwWrap.innerHTML = `<label>🔐 Ubah Password Admin</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="new-pw" type="password" placeholder="Masukkan password baru..." style="max-width:280px"><button type="button" id="save-pw" class="ghost">Ganti Password</button></div>`;
    f.append(pwWrap);
    $('save-pw').onclick = () => {
      const v = $('new-pw').value.trim();
      if (!v) { $('msg').textContent = '⚠️ Password tidak boleh kosong!'; setTimeout(() => $('msg').textContent = '', 3000); return; }
      localStorage.setItem(PW_KEY, v);
      $('new-pw').value = '';
      $('msg').textContent = '✅ Password diperbarui!';
      setTimeout(() => $('msg').textContent = '', 3000);
    };
  } else if (activeTab === 'main') {
    const g = document.createElement('div'); g.className = 'grid-2';
    SIMPLE.forEach(s => field(s[2] ? f : g, data, s));
    h.after(g);
    imageUploader(f, 'Foto Profil', () => data.photo ? [data.photo] : [], a => { data.photo = a[0] || ''; }, false);
  } else if (activeTab === 'contact') {
    const g = document.createElement('div'); g.className = 'grid-2';
    data.contact ||= {};
    CONTACT.forEach(s => field(g, data.contact, s));
    f.append(g);
  } else {
    const cfg = LISTS[activeTab];
    data[activeTab] ||= [];
    data[activeTab].forEach((item, i) => {
      const box = document.createElement('div'); box.className = 'item';
      cfg.fields.forEach(s => field(box, item, s));
      if (cfg.hasLogo) imageUploader(box, 'Logo Perusahaan', () => item.logo ? [item.logo] : [], a => { item.logo = a[0] || ''; }, false);
      if (cfg.hasImages) imageUploader(box, 'Foto / Screenshot (klik thumbnail untuk preview)', () => item.images || [], a => { item.images = a; }, true);
      if (cfg.hasToggle) {
        const sw = document.createElement('label'); sw.className = 'switch';
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = item.visible !== false;
        cb.onchange = () => { item.visible = cb.checked; };
        sw.append(cb, document.createTextNode('Tampilkan di Website'));
        box.append(sw);
      }
      const del = document.createElement('button'); del.className = 'red'; del.textContent = '🗑 Hapus Item'; del.style.marginTop = '12px';
      del.onclick = () => { if (confirm('Hapus item ini?')) { data[activeTab].splice(i, 1); function startApp() {
  $('login-box').style.display = 'none';
  $('app-wrap').style.display = 'flex';
  render();
}

if (sessionStorage.getItem('rga_auth') === '1') {
  startApp();
} else {
  $('login-box').style.display = 'block';
  $('pw-btn').onclick = () => {
    if ($('pw-in').value === getPw()) {
      sessionStorage.setItem('rga_auth', '1');
      startApp();
    } else {
      $('pw-err').textContent = 'Password salah!';
    }
  };
  $('pw-in').onkeydown = e => { if (e.key === 'Enter') $('pw-btn').click(); };
} } };
      box.append(del); f.append(box);
    });
    const add = document.createElement('button'); add.className = 'ghost'; add.textContent = '+ Tambah Baru';
    add.onclick = () => { data[activeTab].push(Object.fromEntries(cfg.fields.map(([k,, t]) => [k, t === 'lines' ? [] : '']))); function startApp() {
  $('login-box').style.display = 'none';
  $('app-wrap').style.display = 'flex';
  render();
}

if (sessionStorage.getItem('rga_auth') === '1') {
  startApp();
} else {
  $('login-box').style.display = 'block';
  $('pw-btn').onclick = () => {
    if ($('pw-in').value === getPw()) {
      sessionStorage.setItem('rga_auth', '1');
      startApp();
    } else {
      $('pw-err').textContent = 'Password salah!';
    }
  };
  $('pw-in').onkeydown = e => { if (e.key === 'Enter') $('pw-btn').click(); };
} };
    f.append(add);
  }
}

const local = localStorage.getItem(STORAGE_KEY);
data = local ? JSON.parse(local) : await fetch('data/profile.json?' + Date.now()).then(r => r.json());
function startApp() {
  $('login-box').style.display = 'none';
  $('app-wrap').style.display = 'flex';
  render();
}

if (sessionStorage.getItem('rga_auth') === '1') {
  startApp();
} else {
  $('login-box').style.display = 'block';
  $('pw-btn').onclick = () => {
    if ($('pw-in').value === getPw()) {
      sessionStorage.setItem('rga_auth', '1');
      startApp();
    } else {
      $('pw-err').textContent = 'Password salah!';
    }
  };
  $('pw-in').onkeydown = e => { if (e.key === 'Enter') $('pw-btn').click(); };
}

$('save').onclick = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  $('msg').textContent = '✅ Tersimpan!';
  setTimeout(() => $('msg').textContent = '', 3000);
};
$('export').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  a.download = 'profile.json'; a.click();
};
$('reset').onclick = async () => {
  if (await askConfirm('Reset ke Default?', 'Semua perubahan di LocalStorage akan dihapus dan kembali ke data/profile.json asli.', 'Ya, Reset')) {
    localStorage.removeItem(STORAGE_KEY); location.reload();
  }
};
