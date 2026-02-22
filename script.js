/* ── Cursor ── */
const cd = document.getElementById('cd');
const cr = document.getElementById('cr');
let mx = 0, my = 0, rx = 0, ry = 0;

window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cd.style.left = mx + 'px'; cd.style.top = my + 'px';
});

(function loop() {
    rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
    cr.style.left = rx + 'px'; cr.style.top = ry + 'px';
    requestAnimationFrame(loop);
})();

document.querySelectorAll('a, button, .stat, .skill-card, .exp-item, .proj-card, .rec-item, .contact-link-item').forEach(el => {
    el.addEventListener('mouseenter', () => { cd.classList.add('on'); cr.classList.add('on'); });
    el.addEventListener('mouseleave', () => { cd.classList.remove('on'); cr.classList.remove('on'); });
});

/* ── Scroll progress ── */
const bar = document.getElementById('bar');
window.addEventListener('scroll', () => {
    const t = window.pageYOffset, m = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? t / m : 0})`;
}, { passive: true });

/* ── Nav stuck ── */
const nav = document.getElementById('nav');
const secs = document.querySelectorAll('section[id]');
const nls = document.querySelectorAll('.nav-link');

function tick() {
    const y = window.pageYOffset;
    nav.classList.toggle('stuck', y > 64);
    if (y < 80) {
        nls.forEach(l => {
            l.classList.remove('active');
            if (l.getAttribute('href') === '#home') l.classList.add('active');
        });
        return;
    }
    secs.forEach(s => {
        const top = s.offsetTop - 120;
        if (y >= top && y < top + s.offsetHeight)
            nls.forEach(l => {
                l.classList.remove('active');
                if (l.getAttribute('href') === '#' + s.id) l.classList.add('active');
            });
    });
}
window.addEventListener('scroll', tick, { passive: true });
tick();

/* ── Intersection observer ── */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('.cu').forEach(startCount);
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* ── Count-up ── */
function startCount(el) {
    if (el._done) return;
    el._done = true;
    const target = +el.dataset.t, suffix = el.dataset.s || '', dur = 1400, t0 = performance.now();
    (function f(now) {
        const p = Math.min((now - t0) / dur, 1), ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(ease * target) + suffix;
        if (p < 1) requestAnimationFrame(f);
    })(t0);
}

/* ── 3D tilt on project cards ── */
document.querySelectorAll('.proj-card').forEach(c => {
    c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transition = 'transform 0.08s ease';
        c.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateZ(8px)`;
    });
    c.addEventListener('mouseleave', () => {
        c.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
        c.style.transform = 'none';
    });
});

/* ── Magnetic form button ── */
const fBtn = document.getElementById('submitBtn');
if (fBtn) {
    fBtn.addEventListener('mousemove', e => {
        const r = fBtn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        fBtn.style.transition = 'transform 0.08s ease, box-shadow 0.25s, background 0.25s';
        fBtn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
    });
    fBtn.addEventListener('mouseleave', () => {
        fBtn.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s, background 0.25s';
        fBtn.style.transform = 'none';
    });
}

/* ── Smooth scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        const t = document.querySelector(a.getAttribute('href'));
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

/* ── Form ── */
const form = document.getElementById('contactForm');
const sBtn = document.getElementById('submitBtn');
const sStatus = document.getElementById('formStatus');

form.addEventListener('submit', async function (e) {
    e.preventDefault();
    sBtn.classList.add('loading');
    sBtn.disabled = true;
    sStatus.className = 'form-status';
    sStatus.textContent = '';
    try {
        const res = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
            sStatus.textContent = '✓ Message sent — I\'ll be in touch soon.';
            sStatus.className = 'form-status show ok';
            form.reset();
        } else {
            const j = await res.json().catch(() => ({}));
            throw new Error(j?.errors?.map(e => e.message).join(', ') || 'Submission failed. Please email directly.');
        }
    } catch (err) {
        sStatus.textContent = '✕ ' + err.message;
        sStatus.className = 'form-status show err';
    } finally {
        sBtn.classList.remove('loading');
        sBtn.disabled = false;
    }
});

// end