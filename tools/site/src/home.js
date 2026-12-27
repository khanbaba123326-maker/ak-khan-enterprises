// The home page: the flight over the lake, the film, the categories, the shop.
import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import Lenis from 'lenis';
import { $, $$, D, calm, view } from './core.js'; import { rails } from './rails.js'; import { shore } from './shore.js'; import { sky } from './sky.js';
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const net = navigator.connection || {}, thrift = calm || net.saveData || /2g/.test(net.effectiveType || ''), small = matchMedia('(max-width:760px)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches, hd = $('#hd'), html = D.documentElement;

// smooth wheel on computers; phones keep their own scrolling
let lenis; if (fine && !calm) { lenis = new Lenis({ lerp: .1, wheelMultiplier: .9 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => { if (!html.classList.contains('lock')) lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
D.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), t = a && D.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); if (lenis) lenis.scrollTo(t, { duration: 1.6 }); else t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });

// ---------- the flight; the big logo in the sky becomes the small logo at the top ----------
const root = $('#sky'), big = $('.sk-h svg'), flight = sky(root, { small, fine }), logo = $('.hd .logo svg');
// the middle of the page stands in the living valley; where that cannot be, the photographs stay
const way = !thrift && !root.classList.contains('flat') && innerHeight >= 540 ? shore(view, { small, to: y => lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }) }) : null, top = $(way ? '.mq' : '.gl'); if (!way) html.classList.remove('w2'); view.fail = () => { html.classList.remove('w2'); way?.off(); view.fail = null; ScrollTrigger.refresh(); }; addEventListener('resize', () => { if (innerWidth > innerHeight && innerHeight < 470) view.fail?.(); });   // a phone turned on its side is too low for it
Promise.race([flight.ready || 0, new Promise(r => setTimeout(r, 4000))]).then(() => flight.go());
let from, to; const spots = () => { big.style.transform = ''; const a = big.getBoundingClientRect(), b = logo.getBoundingClientRect(), y = calm ? 0 : scrollY; from = { x: a.left, y: a.top + (root.getBoundingClientRect().top < 0 ? 0 : y), w: a.width }; to = { x: b.left, y: b.top, w: b.width }; };
const shift = () => { const k = Math.min(1, Math.max(0, scrollY / (innerHeight * .42))), e = k * k * (3 - 2 * k), s = 1 + (to.w / from.w - 1) * e; big.style.transform = `translate(${(to.x - from.x) * e}px,${(to.y - from.y) * e}px) scale(${s})`; const end = k >= 1; hd.classList.toggle('bare', !end); big.style.visibility = end ? 'hidden' : ''; { const g = top.getBoundingClientRect(); hd.classList.toggle('sea', way ? g.top > 60 : g.bottom > 64); hd.classList.toggle('ink', g.top < 60); } root.classList.toggle('off', scrollY > 30); };
spots(); shift(); addEventListener('scroll', shift, { passive: true }); addEventListener('resize', () => { spots(); shift(); }); D.fonts?.ready.then(() => { spots(); shift(); });

// ---------- the film, with the name of what is seen ----------
const film = $('.rl video'), tag = $('.rl-n'), cuts = JSON.parse(tag.dataset.t || '[]'); let cur = 0;
if (!thrift) { new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); film.src = small ? film.dataset.m : film.dataset.src; film.load(); }, { rootMargin: '1800px' }).observe(film); film.addEventListener('playing', () => film.classList.add('on'), { once: true }); new IntersectionObserver(([e]) => { if (e.isIntersecting) film.play().catch(() => {}); else film.pause(); }, { threshold: .2 }).observe(film);
  const name = () => { const t = film.currentTime; let k = 0; while (k + 1 < cuts.length && cuts[k + 1][0] <= t + .04) k++; if (k !== cur && cuts[k]) { const same = cuts[k][2] === cuts[cur]?.[2]; cur = k; tag.href = `products/${cuts[k][1]}.html`; if (!same) { const i = $('i', tag); i.textContent = cuts[k][2]; if (!calm) gsap.fromTo(i, { yPercent: 112 }, { yPercent: 0, duration: .55, ease: 'expo.out' }); } } if (!film.paused) requestAnimationFrame(name); }; film.addEventListener('play', () => requestAnimationFrame(name)); }
if (!calm) gsap.fromTo('.rl-s', { clipPath: small ? 'inset(0% 5% 0% 5% round 34px)' : 'inset(0% 9% 0% 9% round 44px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.rl', start: 'top 85%', end: 'top top', scrub: true } });

if (!calm) gsap.to('.rl .w', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.rl', start: 'bottom 62%', end: 'bottom 30%', scrub: true } });

// ---------- big words rise ----------
const words = e => { const t = e.textContent; e.setAttribute('aria-label', t); e.innerHTML = t.split(' ').map(w => `<span class="wm0" aria-hidden="true"><i>${w}</i></span>`).join(' '); return $$('.wm0>i', e); };
if (!calm) $$('[data-w]').forEach(h => gsap.fromTo(words(h), { yPercent: 115 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));

// ---------- the photographs move sideways on computers ----------
const row = $('.gl-r'); if (!way && fine && !calm && innerWidth > 1000) { row.style.overflow = 'visible'; row.style.width = 'max-content'; const far = () => Math.max(0, row.scrollWidth - innerWidth); gsap.to(row, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: '.gl-s', start: 'top top', end: () => '+=' + far(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } }); }

// ---------- kinds of products ----------
const tb = $$('.tabs button'), pn = $$('.pn'); const show = i => { tb.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); pn.forEach((p, k) => { p.hidden = k !== i; }); if (!calm) gsap.fromTo($$('.c', pn[i]).slice(0, 6), { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: .75, ease: 'power3.out', stagger: .055, clearProps: 'all' }); ScrollTrigger.refresh(); };
tb.forEach((b, i) => { b.onclick = () => show(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const k = (i + d + tb.length) % tb.length; show(k); tb[k].focus(); } }; });
rails(); addEventListener('load', () => ScrollTrigger.refresh()); D.fonts?.ready.then(() => { ScrollTrigger.refresh(); way?.place(); });
