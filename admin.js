const SUPABASE_URL = 'https://ivjzxfvdvfmutpqqbgip.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DasIbz-QepDA8esBYvTCBA_qGOnSkWA';
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const DETAIL_KEYS = ['business_name', 'business_name_hi', 'owner_name', 'phone', 'whatsapp', 'address', 'experience', 'working_hours'];
const RATE_KEYS = ['rate_6inch', 'rate_8inch', 'rate_custom'];
const PHOTO_MAX = 50 * 1024 * 1024;
const VIDEO_MAX = 50 * 1024 * 1024;

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|tiff?|svg)$/i;
const VIDEO_EXT = /\.(mp4|webm|mov|mkv|avi|3gp|m4v|wmv|flv|mpe?g)$/i;

const EXT_MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif',
  webp: 'image/webp', bmp: 'image/bmp', heic: 'image/heic', heif: 'image/heif',
  avif: 'image/avif', tif: 'image/tiff', tiff: 'image/tiff', svg: 'image/svg+xml',
  mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
  mkv: 'video/x-matroska', avi: 'video/x-msvideo', '3gp': 'video/3gpp',
  wmv: 'video/x-ms-wmv', flv: 'video/x-flv', mpg: 'video/mpeg', mpeg: 'video/mpeg'
};

let currentUser = null;

const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function showMsg(id, text, type = 'success') {
  const el = $(id);
  el.textContent = text;
  el.className = 'msg ' + type;
}

function baseName(fileName) {
  return fileName.replace(/\.[^.]+$/, '');
}

function isAllowedFile(file, kind) {
  if (kind === 'photo') {
    return (file.type && file.type.startsWith('image/')) || IMAGE_EXT.test(file.name);
  }
  return (file.type && file.type.startsWith('video/')) || VIDEO_EXT.test(file.name);
}

function guessContentType(file) {
  if (file.type) return file.type;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  return EXT_MIME[ext] || 'application/octet-stream';
}

/* ---------- LOGIN ---------- */

function showLogin() {
  $('loginSection').hidden = false;
  $('dashboard').hidden = true;
}

async function enterDashboard(user) {
  const { data, error } = await db
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) {
    await db.auth.signOut();
    showLogin();
    showMsg('loginMsg', 'आपके पास एडमिन एक्सेस नहीं है।', 'error');
    return;
  }

  currentUser = user;
  $('userEmail').textContent = user.email;
  $('loginSection').hidden = true;
  $('dashboard').hidden = false;

  await Promise.all([loadSettings(), loadPhotos(), loadVideos()]);
}

async function init() {
  const { data } = await db.auth.getSession();
  if (data.session) {
    await enterDashboard(data.session.user);
  } else {
    showLogin();
  }
}

$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  showMsg('loginMsg', 'लॉगिन हो रहा है...', 'info');
  const { data, error } = await db.auth.signInWithPassword({
    email: $('loginEmail').value.trim(),
    password: $('loginPassword').value
  });
  if (error) {
    showMsg('loginMsg', 'लॉगिन विफल: ' + error.message, 'error');
    return;
  }
  await enterDashboard(data.user);
});

$('logoutBtn').addEventListener('click', async () => {
  await db.auth.signOut();
  currentUser = null;
  showLogin();
});

/* ---------- SETTINGS ---------- */

async function loadSettings() {
  const { data, error } = await db.from('site_settings').select('key,value');
  if (error) {
    showMsg('detailsMsg', 'सेटिंग्स लोड नहीं हुईं: ' + error.message, 'error');
    return;
  }
  const map = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
  [...DETAIL_KEYS, ...RATE_KEYS].forEach((key) => {
    const el = document.querySelector(`[name="${key}"]`);
    if (el) el.value = map[key] ?? '';
  });
}

async function saveSettings(keys, msgId) {
  const now = new Date().toISOString();
  const rows = keys.map((key) => ({
    key,
    value: document.querySelector(`[name="${key}"]`).value.trim(),
    updated_at: now
  }));
  const { error } = await db.from('site_settings').upsert(rows, { onConflict: 'key' });
  if (error) {
    showMsg(msgId, 'सेव नहीं हुआ: ' + error.message, 'error');
    return;
  }
  showMsg(msgId, 'सफलतापूर्वक सेव हो गया!', 'success');
}

$('detailsForm').addEventListener('submit', (e) => {
  e.preventDefault();
  saveSettings(DETAIL_KEYS, 'detailsMsg');
});

$('ratesForm').addEventListener('submit', (e) => {
  e.preventDefault();
  saveSettings(RATE_KEYS, 'ratesMsg');
});

/* ---------- LISTS ---------- */

async function loadPhotos() {
  const { data, error } = await db
    .from('gallery_photos')
    .select('id,caption,title,photo_url,storage_path,created_at')
    .order('created_at', { ascending: false });
  if (error) {
    showMsg('photoMsg', 'फोटो लिस्ट लोड नहीं हुई: ' + error.message, 'error');
    return;
  }
  renderList('photoList', data || [], 'photo');
}

async function loadVideos() {
  const { data, error } = await db
    .from('gallery_videos')
    .select('id,title,video_url,storage_path,created_at')
    .order('created_at', { ascending: false });
  if (error) {
    showMsg('videoMsg', 'वीडियो लिस्ट लोड नहीं हुई: ' + error.message, 'error');
    return;
  }
  renderList('videoList', data || [], 'video');
}

function renderList(containerId, rows, kind) {
  const box = $(containerId);
  if (!rows.length) {
    box.innerHTML = `<p class="empty">अभी कोई ${kind === 'photo' ? 'फोटो' : 'वीडियो'} नहीं है।</p>`;
    return;
  }

  box.innerHTML = rows.map((r) => {
    const name = kind === 'photo' ? (r.caption || r.title || 'बिना नाम') : (r.title || 'बिना नाम');
    const preview = kind === 'photo'
      ? `<img src="${esc(r.photo_url)}" alt="${esc(name)}">`
      : `<video src="${esc(r.video_url)}" muted preload="metadata"></video>`;

    return `
      <div class="media-item">
        ${preview}
        <p>${esc(name)}</p>
        <button type="button" class="del-btn"
          data-kind="${kind}"
          data-id="${esc(r.id)}"
          data-path="${esc(r.storage_path || '')}">डिलीट करें</button>
      </div>`;
  }).join('');
}

/* ---------- UPLOAD (multiple, any type) ---------- */

async function uploadMedia(kind, form) {
  const isPhoto = kind === 'photo';
  const cfg = isPhoto
    ? { bucket: 'gallery', table: 'gallery_photos', input: 'photoFiles', text: 'photoCaption', msg: 'photoMsg', max: PHOTO_MAX, label: 'फोटो' }
    : { bucket: 'videos', table: 'gallery_videos', input: 'videoFiles', text: 'videoTitle', msg: 'videoMsg', max: VIDEO_MAX, label: 'वीडियो' };

  const files = Array.from($(cfg.input).files);
  if (!files.length) {
    showMsg(cfg.msg, `कृपया ${cfg.label} चुनें।`, 'error');
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  const baseText = $(cfg.text).value.trim();
  let okCount = 0;
  const failed = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    showMsg(cfg.msg, `${i + 1}/${files.length} अपलोड हो रही है: ${file.name}`, 'info');

    if (!isAllowedFile(file, kind)) {
      failed.push(`${file.name} (गलत फाइल टाइप)`);
      continue;
    }
    if (file.size > cfg.max) {
      failed.push(`${file.name} (साइज़ 50MB से बड़ा है)`);
      continue;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${Date.now()}_${i}_${safeName}`;

    const { error: upErr } = await db.storage
      .from(cfg.bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: guessContentType(file)
      });
    if (upErr) {
      failed.push(`${file.name} (${upErr.message})`);
      continue;
    }

    const { data: urlData } = db.storage.from(cfg.bucket).getPublicUrl(path);
    const label = baseText
      ? (files.length > 1 ? `${baseText} ${i + 1}` : baseText)
      : baseName(file.name);

    const row = isPhoto
      ? { title: label, caption: label, photo_url: urlData.publicUrl, storage_path: path, uploaded_by: currentUser.id }
      : { title: label, video_url: urlData.publicUrl, storage_path: path };

    const { error: dbErr } = await db.from(cfg.table).insert(row);
    if (dbErr) {
      await db.storage.from(cfg.bucket).remove([path]);
      failed.push(`${file.name} (${dbErr.message})`);
      continue;
    }
    okCount++;
  }

  $(cfg.input).value = '';
  $(cfg.text).value = '';
  submitBtn.disabled = false;

  if (isPhoto) await loadPhotos();
  else await loadVideos();

  if (failed.length === 0) {
    showMsg(cfg.msg, `${okCount} ${cfg.label} सफलतापूर्वक अपलोड हो गई!`, 'success');
  } else {
    showMsg(cfg.msg, `${okCount} अपलोड हुईं। असफल: ${failed.join('; ')}`, 'error');
  }
}

$('photoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  uploadMedia('photo', e.target);
});

$('videoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  uploadMedia('video', e.target);
});

/* ---------- DELETE (admin only) ---------- */

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.del-btn');
  if (!btn) return;

  const isPhoto = btn.dataset.kind === 'photo';
  const id = btn.dataset.id;
  const path = btn.dataset.path;
  const table = isPhoto ? 'gallery_photos' : 'gallery_videos';
  const bucket = isPhoto ? 'gallery' : 'videos';
  const msgId = isPhoto ? 'photoMsg' : 'videoMsg';

  if (!confirm(`यह ${isPhoto ? 'फोटो' : 'वीडियो'} हमेशा के लिए डिलीट हो जाएगा. पक्का?`)) return;

  btn.disabled = true;

  // पहले DB row हटाएं। RLS के कारण सिर्फ admin ही हटा सकता है।
  const { data, error } = await db.from(table).delete().eq('id', id).select();
  if (error || !data || data.length === 0) {
    btn.disabled = false;
    showMsg(msgId, 'डिलीट नहीं हुआ: ' + (error ? error.message : 'अनुमति नहीं है'), 'error');
    return;
  }

  // फिर Storage की फाइल हटाएं (legacy rows में path नहीं होता, उन्हें skip करें)
  if (path) {
    const { error: stErr } = await db.storage.from(bucket).remove([path]);
    if (stErr) {
      showMsg(msgId, 'Row हट गई, पर फाइल नहीं हटी: ' + stErr.message, 'error');
    } else {
      showMsg(msgId, 'सफलतापूर्वक डिलीट हो गया।', 'success');
    }
  } else {
    showMsg(msgId, 'सफलतापूर्वक डिलीट हो गया।', 'success');
  }

  if (isPhoto) await loadPhotos();
  else await loadVideos();
});

init();