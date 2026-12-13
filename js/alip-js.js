'use strict';

const THEME_STORAGE_KEY = 'tema-portofolio';
const MESSAGE_MIN_LENGTH = 10;
const MESSAGE_MAX_LENGTH = 500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initTheme() {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function readStoredTheme() {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      // Akses storage bisa diblokir (mis. mode privat); tema tetap jalan tanpa penyimpanan.
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Gagal menyimpan tidak boleh merusak fitur ganti tema.
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    button.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'
    );
  }

  applyTheme(readStoredTheme() ?? (systemDark.matches ? 'dark' : 'light'));

  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    storeTheme(next);
  });

  // Ikuti perubahan tema sistem hanya jika pengguna belum memilih sendiri.
  systemDark.addEventListener('change', (event) => {
    if (readStoredTheme() === null) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
}

function initMobileMenu() {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('menu-utama');

  function setOpen(isOpen) {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    menu.classList.toggle('nav__list--open', isOpen);
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initSmoothScroll() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) {
      return;
    }
    const target = document.getElementById(link.hash.slice(1));
    if (!target) {
      return;
    }
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    if (location.hash !== link.hash) {
      history.pushState(null, '', link.hash);
    }
    // Fokus dipindahkan agar pengguna keyboard dan pembaca layar ikut berpindah bagian.
    target.focus({ preventScroll: true });
  });
}

function initActiveNav() {
  const links = Array.from(document.querySelectorAll('.nav__link'));
  const sections = links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        links.forEach((link) => {
          const isActive = link.hash === `#${entry.target.id}`;
          link.classList.toggle('nav__link--active', isActive);
          if (isActive) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    // Garis pantau sempit di tengah layar agar hanya satu bagian yang aktif.
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));
}

function initContactForm() {
  const form = document.getElementById('form-kontak');
  const status = document.getElementById('status-form');

  const validators = {
    nama: (value) => (value ? '' : 'Nama wajib diisi.'),
    email: (value) => {
      if (!value) {
        return 'Email wajib diisi.';
      }
      return EMAIL_PATTERN.test(value) ? '' : 'Format email tidak valid. Contoh: nama@contoh.com';
    },
    pesan: (value) => {
      if (!value) {
        return 'Pesan wajib diisi.';
      }
      if (value.length < MESSAGE_MIN_LENGTH) {
        return `Pesan minimal ${MESSAGE_MIN_LENGTH} karakter (saat ini ${value.length}).`;
      }
      if (value.length > MESSAGE_MAX_LENGTH) {
        return `Pesan maksimal ${MESSAGE_MAX_LENGTH} karakter (saat ini ${value.length}).`;
      }
      return '';
    },
  };

  const fields = Object.keys(validators).map((name) => form.elements[name]);

  function validateField(field) {
    const message = validators[field.name](field.value.trim());
    document.getElementById(`${field.id}-error`).textContent = message;
    field.setAttribute('aria-invalid', String(message !== ''));
    return message === '';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';

    const results = fields.map(validateField);
    const firstInvalid = fields[results.indexOf(false)];
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // Backend belum ada: data sengaja tidak dikirim ke mana pun.
    // Ganti blok ini dengan fetch() ke endpoint pengiriman saat backend tersedia.
    status.textContent = `Terima kasih, ${form.elements.nama.value.trim()}! Pesan Anda berhasil dikirim.`;
    form.reset();
  });

  form.addEventListener('input', (event) => {
    if (event.target.getAttribute('aria-invalid') === 'true') {
      validateField(event.target);
    }
  });
}

function initFooterYear() {
  document.getElementById('tahun-footer').textContent = new Date().getFullYear();
}

// Kelas "js" membuat gaya yang bergantung pada JavaScript tidak menyembunyikan konten saat JS mati.
document.documentElement.classList.add('js');
initTheme();
initMobileMenu();
initSmoothScroll();
initActiveNav();
initReveal();
initContactForm();
initFooterYear();