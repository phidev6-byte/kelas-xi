document.addEventListener("DOMContentLoaded", () => {
    const htmlEl = document.documentElement;
    document.getElementById("yearNow").textContent = new Date().getFullYear();

    // 1. Muat Data Tersimpan dari LocalStorage (Khusus Versi Pelajar)
    const STORAGE_KEY = "biodata_pelajar_v1";
    const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    document.querySelectorAll(".editable").forEach(el => {
        const key = el.dataset.key;
        if (key && savedData[key]) {
            el.textContent = savedData[key];
        }
    });

    const savedTheme = localStorage.getItem("biodata_theme");
    const savedAccent = localStorage.getItem("biodata_accent");
    if (savedTheme) htmlEl.setAttribute("data-theme", savedTheme);
    if (savedAccent) {
        htmlEl.setAttribute("data-accent", savedAccent);
        document.querySelectorAll(".accent-dot").forEach(d => {
            d.classList.toggle("active", d.dataset.color === savedAccent);
        });
    }

    // 2. Efek Typewriter Dinamis (Peran Pelajar)
    const roles = [
        "Pelajar SMA",
        "Penggemar Teknologi & Coding",
        "Anggota Ekskul IT",
        "Pembelajar Kreatif"
    ];
    let roleIdx = 0, charIdx = 0, deleting = false;
    const typeEl = document.getElementById("typewriter");

    function runTypewriter() {
        const current = roles[roleIdx];
        typeEl.textContent = deleting
            ? current.substring(0, charIdx--)
            : current.substring(0, charIdx++);

        let speed = deleting ? 50 : 95;
        if (!deleting && charIdx === current.length + 1) {
            deleting = true;
            speed = 1500;
        } else if (deleting && charIdx === 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            speed = 350;
        }
        setTimeout(runTypewriter, speed);
    }
    runTypewriter();

    // 3. Animasi Penghitung Angka (Counter)
    document.querySelectorAll(".stat-num").forEach(counter => {
        const target = +counter.dataset.target;
        let count = 0;
        const step = Math.max(1, Math.ceil(target / 35));
        const timer = setInterval(() => {
            count += step;
            if (count >= target) {
                counter.textContent = target;
                clearInterval(timer);
            } else {
                counter.textContent = count;
            }
        }, 45);
    });

    // 4. Toggle Mode Gelap / Terang
    const themeToggle = document.getElementById("themeToggle");
    themeToggle.textContent = htmlEl.getAttribute("data-theme") === "light" ? "🌙" : "☀️";
    themeToggle.addEventListener("click", () => {
        const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
        htmlEl.setAttribute("data-theme", next);
        localStorage.setItem("biodata_theme", next);
        themeToggle.textContent = next === "light" ? "🌙" : "☀️";
    });

    // 5. Pemilih Warna Aksen
    document.querySelectorAll(".accent-dot").forEach(dot => {
        dot.addEventListener("click", () => {
            document.querySelectorAll(".accent-dot").forEach(d => d.classList.remove("active"));
            dot.classList.add("active");
            const color = dot.dataset.color;
            htmlEl.setAttribute("data-accent", color);
            localStorage.setItem("biodata_accent", color);
        });
    });

    // 6. Filter Kategori Keahlian
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filter = btn.dataset.filter;
            document.querySelectorAll(".skill-card").forEach(card => {
                card.style.display = (filter === "all" || card.dataset.cat === filter) ? "block" : "none";
            });
        });
    });

    // 7. Mode Edit Langsung + Simpan Otomatis
    const editBtn = document.getElementById("toggleEditBtn");
    let editMode = false;

    editBtn.addEventListener("click", () => {
        editMode = !editMode;
        const editables = document.querySelectorAll(".editable");

        if (editMode) {
            editables.forEach(el => {
                el.contentEditable = "true";
                el.classList.add("is-editing");
            });
            editBtn.textContent = "💾 Simpan Perubahan";
            showToast("Mode Edit Aktif — Klik teks mana saja untuk mengubah datamu");
        } else {
            const toSave = {};
            editables.forEach(el => {
                el.contentEditable = "false";
                el.classList.remove("is-editing");
                if (el.dataset.key) toSave[el.dataset.key] = el.textContent.trim();
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
            editBtn.textContent = "✏️ Edit Biodata";
            showToast("Perubahan berhasil disimpan di browser!");
        }
    });

    // 8. Reset Data ke Default
    document.getElementById("resetDataBtn").addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    });

    // 9. Salin Kontak & Cetak PDF
    document.getElementById("copyEmailHero").addEventListener("click", () => {
        const email = document.getElementById("emailVal").textContent.trim();
        navigator.clipboard.writeText(email);
        showToast("Email disalin: " + email);
    });

    document.querySelectorAll(".mini-copy").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetText = document.getElementById(btn.dataset.copy).textContent.trim();
            navigator.clipboard.writeText(targetText);
            showToast("Berhasil disalin: " + targetText);
        });
    });

    document.getElementById("printBtn").addEventListener("click", () => window.print());

    // 10. Modal Detail Karya
    const modal = document.getElementById("projectModal");
    document.querySelectorAll(".open-modal").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const card = e.target.closest(".project-card");
            document.getElementById("modalTitle").textContent = card.dataset.title;
            document.getElementById("modalDesc").textContent = card.dataset.desc;
            document.getElementById("modalTech").textContent = card.dataset.tech;
            modal.classList.add("open");
        });
    });

    document.getElementById("closeModal").addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
    });

    function showToast(msg) {
        const toast = document.getElementById("toast");
        toast.textContent = msg;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2600);
    }
});