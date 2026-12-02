(function () {
  const ADMIN_URL = '/admin';

  const style = document.createElement('style');
  style.textContent = `
    .admin-pop-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
    }
    .admin-pop {
      background: #fff;
      color: #0b3d6e;
      border-radius: 14px;
      padding: 22px;
      min-width: 250px;
      max-width: 90vw;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
      font-family: system-ui, "Segoe UI", sans-serif;
      text-align: center;
    }
    .admin-pop h3 {
      margin: 0 0 14px;
      font-size: 1.1rem;
    }
    .admin-pop a {
      display: block;
      margin: 8px 0;
      padding: 10px 14px;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
    }
    .admin-pop .a-login {
      background: #0b3d6e;
      color: #fff;
    }
    .admin-pop .a-home {
      background: #e2e8f0;
      color: #0b3d6e;
    }
    .admin-pop .a-close {
      background: none;
      border: 0;
      color: #64748b;
      cursor: pointer;
      margin-top: 6px;
      font-size: 0.95rem;
    }
  `;
  document.head.appendChild(style);

  function closePopup() {
    const existing = document.querySelector('.admin-pop-overlay');
    if (existing) existing.remove();
  }

  function openPopup() {
    closePopup();

    const overlay = document.createElement('div');
    overlay.className = 'admin-pop-overlay';

    const box = document.createElement('div');
    box.className = 'admin-pop';

    const title = document.createElement('h3');
    title.textContent = 'राजलक्ष्मी वाटर बोरिंग';

    const loginLink = document.createElement('a');
    loginLink.className = 'a-login';
    loginLink.href = ADMIN_URL;
    loginLink.textContent = 'एडमिन लॉगिन';

    const homeLink = document.createElement('a');
    homeLink.className = 'a-home';
    homeLink.href = '/';
    homeLink.textContent = 'होम पेज';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'a-close';
    closeBtn.textContent = 'बंद करें';
    closeBtn.addEventListener('click', closePopup);

    box.append(title, loginLink, homeLink, closeBtn);
    overlay.appendChild(box);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePopup();
    });

    document.body.appendChild(overlay);
  }

  // Logo par click: link ko rokkar popup dikhaye (capture phase, taaki link pehle na chale)
  document.addEventListener('click', (e) => {
    const img = e.target.closest ? e.target.closest('img') : null;
    if (!img || !img.src || !img.src.toLowerCase().includes('logo')) return;

    e.preventDefault();
    e.stopPropagation();
    openPopup();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePopup();
  });
})();