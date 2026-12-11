document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');

    // 1. Light / Dark Theme Switcher
    const savedTheme = localStorage.getItem('kilim_theme') || 'dark';
    applyTheme(savedTheme);

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        localStorage.setItem('kilim_theme', theme);
        if (themeBtn) {
            themeBtn.textContent = theme === 'dark' ? 'Light Theme' : 'Dark Theme';
        }
    }

    themeBtn?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });

    // 2. Cart Count Badge Sync
    try {
        const cartRaw = localStorage.getItem('kilim_cart') || localStorage.getItem('cart') || '[]';
        const items = JSON.parse(cartRaw);
        const total = Array.isArray(items)
            ? items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0)
            : 0;
        const badge = document.getElementById('nav-cart-count');
        if (badge) badge.textContent = String(total);
    } catch (_) { }

    // 3. Why Choose Us Accordion
    document.querySelectorAll('.accordion__trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.accordion__item');
            const isOpen = item.classList.contains('is-open');

            document.querySelectorAll('.accordion__item').forEach((el) => {
                el.classList.remove('is-open');
                el.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false');
                el.querySelector('.accordion__chevron').innerHTML = '&#8964;';
            });

            if (!isOpen) {
                item.classList.add('is-open');
                btn.setAttribute('aria-expanded', 'true');
                btn.querySelector('.accordion__chevron').innerHTML = '&#8963;';
            }
        });
    });

    // 4. Workshop Areas Carousel + Bottom Progress Thumb
    const workshops = [
        { title: 'Fayoum-Looms', img: 'assets/showcase-1.jpg' },
        { title: 'Tunis-Pottery', img: 'assets/showcase-2.jpg' },
        { title: 'Old-Cairo-Brass', img: 'assets/showcase-3.jpg' }
    ];

    let idx = 0;
    const mainImg = document.getElementById('showcase-main-img');
    const prevImg = document.getElementById('showcase-prev-img');
    const nextImg = document.getElementById('showcase-next-img');
    const titleEl = document.getElementById('showcase-title');
    const thumbEl = document.getElementById('showcase-thumb');

    function updateShowcase(nextIndex) {
        idx = (nextIndex + workshops.length) % workshops.length;
        const prevIdx = (idx - 1 + workshops.length) % workshops.length;
        const nextIdx = (idx + 1) % workshops.length;

        if (mainImg) mainImg.src = workshops[idx].img;
        if (prevImg) prevImg.src = workshops[prevIdx].img;
        if (nextImg) nextImg.src = workshops[nextIdx].img;
        if (titleEl) titleEl.textContent = workshops[idx].title;
        if (thumbEl) thumbEl.style.left = `${idx * 33.33}%`;
    }

    document.getElementById('showcase-next')?.addEventListener('click', () => {
        updateShowcase(idx + 1);
    });

    // 5. Testimonials Controls
    const dots = document.querySelectorAll('#testimonial-dots .dot');
    let slideIdx = 0;

    function setSlide(newIdx) {
        slideIdx = (newIdx + dots.length) % dots.length;
        dots.forEach((d, i) => d.classList.toggle('is-active', i === slideIdx));
    }

    dots.forEach((dot, i) => dot.addEventListener('click', () => setSlide(i)));
    document.getElementById('review-prev')?.addEventListener('click', () => setSlide(slideIdx - 1));
    document.getElementById('review-next')?.addEventListener('click', () => setSlide(slideIdx + 1));

    // 6. Load category cards from /api/products (Phase 2 API integration)
    (async () => {
        try {
            const res = await fetch('/api/products');
            if (!res.ok) return;
            const data = await res.json();
            const products = Array.isArray(data) ? data : data.products;
            if (!Array.isArray(products) || !products.length) return;

            const counts = {};
            for (const p of products) {
                if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
            }
            const categories = Object.keys(counts);
            const cards = document.querySelectorAll('.cat-cards .cat-card');
            cards.forEach((card, i) => {
                const cat = categories[i];
                if (!cat) return;
                card.href = `products.html?cat=${encodeURIComponent(cat)}`;
                const titleNode = card.querySelector('.cat-card__title, h3, span');
                if (titleNode) {
                    titleNode.textContent = `${cat} (${counts[cat]})`;
                }
            });
        } catch (_) { }
    })();
});