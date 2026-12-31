(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const ANH = (n, s, r = 1) => `<img src="assets/img/${n}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2 * r}px 0 0 ${-s / 2}px">`, CANH = (s, c) => `<b style="display:block;width:${s}px;height:${s * .74}px;margin:${-s / 2}px;border-radius:80% 0 80% 24%;background:${c || ['#f8bfcd', '#fde3e9', '#b9dbf3', '#fff'][Math.random() * 4 | 0]};box-shadow:0 0 0 1.5px #8fbfe488"></b>`, SAO = (s, c = '#f5cf74') => `<svg width="${s}" height="${s}" viewBox="-10 -10 20 20" style="display:block;margin:${-s / 2}px"><path d="M0-10Q1.500-1.500 10 0Q1.500 1.500 0 10Q-1.500 1.500-10 0Q-1.500-1.500 0-10Z" fill="${c}"/></svg>`;
/* chuột rắc sao và cánh hoa */
let lanV = 0; const vet = (x, y) => ban(lanV++ % 2 ? SAO(ng(14, 26), ['#f5cf74', '#f29bb1', '#8fbfe4'][lanV % 3]) : CANH(ng(10, 17)), x, y, [{ transform: 'rotate(0deg) scale(.4)', opacity: 1 }, { transform: `translate(${ng(-30, 30)}px,${ng(36, 90)}px) rotate(${ng(-200, 200)}deg)`, opacity: 0 }], ng(800, 1400));
const no = (x, y) => { ban('<b style="display:block;width:110px;height:110px;margin:-55px;border:5px dotted #fff;border-radius:50%;box-shadow:inset 0 0 0 3px #f29bb1"></b>', x, y, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.1) rotate(60deg)', opacity: 0 }], 700); for (let i = 0; i < 13; i++) { const g = i / 13 * 6.28 + ng(-.2, .2), r = ng(56, 130); ban(i % 4 == 0 ? ANH(['s1', 's3', 's5', 's8'][i / 4 % 4 | 0], ng(30, 42), .9) : i % 2 ? SAO(ng(16, 30), i % 3 ? '#f5cf74' : '#fff') : CANH(ng(12, 20)), x, y, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r}px) rotate(${ng(-120, 120)}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(g) * r * 1.2}px,${Math.sin(g) * r + 90}px) rotate(${ng(-260, 260)}deg)`, opacity: 0 }], ng(1000, 1600), 'cubic-bezier(.2,.7,.5,1)'); } };
$$('.tranh').forEach(t => nghieng(t, $('.mon', t), 16));

/* sticker kéo đi đâu cũng được trong phần của nó */
$$('.stk').forEach(s => { let x = 0, y = 0, a = null; s.addEventListener('pointerdown', e => { a = [e.clientX - x, e.clientY - y]; s.setPointerCapture(e.pointerId); s.classList.add('cam'); e.preventDefault(); }); s.addEventListener('pointermove', e => { if (!a) return; x = e.clientX - a[0]; y = e.clientY - a[1]; s.style.translate = `${x}px ${y}px`; }); ['pointerup', 'pointercancel'].forEach(k => s.addEventListener(k, () => { a = null; s.classList.remove('cam'); })); });

/* sách dựng: chạm thì gập xuống rồi bật lên lần lượt */
{
  const b = $('.sach-dung'), L = ['.d-cay', '.d-cay2', '.d-dinh', '.d-thon', '.d-tho'].map(q => $(q, b)); let ban_ = false;
  const bat = (tre, gap) => { if (ban_) return; ban_ = true; L.forEach((e, i) => { if (gap) e.animate([{ scale: '1 1' }, { scale: '1.06 .02' }], { duration: 260, delay: (4 - i) * 50, easing: 'ease-in', fill: 'forwards' }); e.animate([{ scale: '1.06 .02' }, { scale: '.94 1.16', offset: .5 }, { scale: '1.04 .94', offset: .75 }, { scale: '1 1' }], { duration: 850, delay: tre + i * 140, easing: 'ease-out', fill: 'both' }); }); setTimeout(() => { ban_ = false; const r = b.getBoundingClientRect(); for (let i = 0; i < 10; i++) ban(i % 2 ? SAO(ng(18, 34)) : CANH(ng(14, 24)), r.left + r.width * ng(.2, .8), r.top + r.height * ng(.3, .7), [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${ng(-60, 60)}px,${ng(-150, -60)}px) rotate(${ng(-200, 200)}deg)`, opacity: 0 }], ng(1000, 1700)); }, tre + 900); };
  b.addEventListener('click', () => bat(430, true)); bat(html.classList.contains('mo') ? 2300 : 200, false);
}

/* hạc giấy trên dây giật mình khi rê chuột qua */
$('#dau').addEventListener('pointermove', e => { const w = innerWidth; $$('.day-hac img').forEach(h => { const r = h.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < w * .06 && !h.dataset.n) { h.dataset.n = 1; h.animate([{ rotate: '0deg' }, { rotate: '26deg', scale: 1.15 }, { rotate: '-18deg' }, { rotate: '8deg' }, { rotate: '0deg' }], { duration: 1100, easing: 'ease-out' }).onfinish = () => delete h.dataset.n; } }); }, { passive: true });

/* in mộc bản: quét mực, phủ giấy, xoa, lật giấy lên, phơi */
{
  const S = $('#in-moc'), muc_ = $('.mb-muc'), giay = $('.mb-giay'), but = $('.mb-but'), kho_ = $('.mb-kho'), n = $('#mbIn'), T = [['Học', 'học hỏi'], ['Thư', 'cuốn sách'], ['Mộng', 'giấc mơ'], ['Hoa', 'bông hoa'], ['Nguyệt', 'mặt trăng'], ['Tâm', 'tấm lòng']]; let k = 0, mauM = '#46587f', chay_ = false;
  const chon = i => { k = i; $$('.mb-ban use').forEach(u => u.setAttribute('href', '#ch' + i)); $$('.mb-chon button').forEach((b, j) => b.classList.toggle('dang', j === i)); $('.mb-nghia').innerHTML = `<b>${T[i][0]}</b> ${T[i][1]}`; };
  const in_ = async () => {
    if (chay_) return; chay_ = true; n.disabled = true; const W = giay.offsetWidth, doi_ = (e, kf, ms, ez = 'ease-in-out') => e.animate(kf, { duration: ms, easing: ez, fill: 'forwards' }).finished;
    S.style.setProperty('--mm', mauM);
    but.animate([0, .2, .4, .6, .8, 1].map((p, i) => ({ transform: `translate(${(i % 2 ? .12 : -.62) * W}px,${p * W * .72}px) rotate(${i % 2 ? 10 : -10}deg)` })).concat({ transform: 'none' }), { duration: 1500, easing: 'ease-in-out' });
    await doi_(muc_, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(-4% -4% -4% -4%)' }], 1250, 'linear');
    await doi_(giay, [{ transform: 'translateY(-120%) rotateZ(-14deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 620, 'cubic-bezier(.3,.7,.4,1)');
    await doi_(giay, [{ transform: 'none' }, { transform: 'scale(.985)' }, { transform: 'none' }, { transform: 'scale(.985)' }, { transform: 'none' }], 620);
    await doi_(giay, [{ transform: 'none' }, { transform: 'translateY(-16%) rotateY(90deg)' }, { transform: 'translateY(-6%) rotateY(180deg)' }], 900);
    const r = giay.getBoundingClientRect(); no(r.left + r.width / 2, r.top + r.height / 2); await new Promise(q => setTimeout(q, 700));
    const s = document.createElement('span'); s.style.color = mauM; s.style.setProperty('--g', ng(-6, 6).toFixed(1) + 'deg'); s.innerHTML = `<svg><use href="#ch${k}"/></svg>`; if (kho_.children.length > 4) kho_.firstChild.remove(); kho_.append(s);
    const q = s.getBoundingClientRect(); s.animate([{ transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(${(r.width / q.width).toFixed(2)})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' });
    giay.getAnimations().forEach(a => a.cancel()); doi_(muc_, [{ opacity: 1 }, { opacity: 0 }], 400).then(() => muc_.getAnimations().forEach(a => a.cancel())); setTimeout(() => { chay_ = false; n.disabled = false; }, 450);
  };
  $$('.mb-chon button').forEach((b, i) => b.onclick = () => { if (!chay_) chon(i); }); $$('.mb-mau button').forEach(b => b.onclick = () => { if (chay_) return; mauM = b.dataset.m; $$('.mb-mau button').forEach(x => x.classList.toggle('dang', x === b)); }); n.onclick = in_;
  new MutationObserver((d, o) => { if (S.classList.contains('da')) { o.disconnect(); setTimeout(in_, 700); } }).observe(S, { attributes: true, attributeFilter: ['class'] });
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/s2.webp" alt="">';
/* phần nào hiện lần đầu thì một đôi hạc giấy bay ngang, rắc cánh hoa */
let lanG = 0; const GIO = () => { const w = innerWidth, d = lanG++ % 2 ? -1 : 1, s = kep(w * .075, 70, 160), x0 = d > 0 ? -s : w + s, y = innerHeight * ng(.16, .3); [0, 1].forEach(k => ban(`<img src="assets/img/${k ? 'hach' : 'hac'}.webp" alt="" style="display:block;width:${s * (k ? .7 : 1)}px;max-width:none;scale:${d} 1">`, x0 - d * k * s * 1.3, y + k * s * .5, [{ transform: `rotate(${-6 * d}deg)` }, { transform: `translate(${d * w * .3}px,-40px) rotate(${4 * d}deg)`, offset: .3 }, { transform: `translate(${d * w * .65}px,30px) rotate(${-5 * d}deg)`, offset: .62 }, { transform: `translate(${d * (w + s * 3.6)}px,-60px)` }], 2900, 'ease-in-out')); for (let i = 0; i < 14; i++) setTimeout(() => { const t = i / 14; ban(i % 3 ? CANH(ng(12, 22)) : SAO(ng(20, 34)), x0 + d * (w + s * 2) * (t * t * (3 - 2 * t)), y + s * .4, [{ transform: 'rotate(0deg)', opacity: 1 }, { transform: `translate(${ng(-70, 70)}px,${ng(200, 430)}px) rotate(${ng(-300, 300)}deg)`, opacity: 0 }], ng(1300, 2100), 'ease-in'); }, 140 + i * 170); };
{
  const san = $('#ket'), troi = $('.troi-dem'), MP = ['#fff3d0', '#f8bfcd', '#b9dbf3', '#ffffff'], co = () => kep(innerWidth * .08, 70, 180); let h = 0;
  const tho = (x, y) => { const s = ng(54, 96), d = Math.random() < .5 ? -1 : 1, e = document.createElement('img'); e.src = `assets/img/${++h % 2 ? 'hac' : 'hach'}.webp`; e.alt = ''; e.style.cssText = `position:absolute;left:${x - s / 2}px;top:${y - s * .4}px;width:${s}px;max-width:none;scale:${d} 1`; troi.append(e); e.animate([{ transform: `translateY(${san.offsetHeight * .7 - y}px) scale(.4) rotate(14deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1, offset: .6 }, { transform: `translate(${ng(60, 200)}px,${-y - 90}px) rotate(-12deg) scale(.7)`, opacity: 1 }], { duration: 3600, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'both' }).onfinish = () => e.remove(); setTimeout(() => phaoHoa(troi, x, y, MP, h % 3 ? 'tim' : 'tron', co()), 1500); };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); tho(e.clientX, Math.min(e.clientY - r.top, r.height * .55)); });
  const hoi = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) tho((Math.random() < .5 ? ng(.06, .3) : ng(.72, .94)) * innerWidth, ng(.14, .4) * san.offsetHeight); setTimeout(hoi, ng(1900, 3200)); }; hoi();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
