// sakanly.com — menu, live availability from the Sakanly system, and enquiry forms
(() => {
  const API = window.SAKANLY_API || 'https://propos-production-e3ff566d.up.railway.app/api/public/site';
  // our photos are ids served by the API; partner listings carry full https links
  const PHOTO = (id, thumb) => (/^https:\/\//.test(id) ? id : `${API.replace(/\/site$/, '')}/photo/${id}${thumb ? '?size=thumb' : ''}`);
  const WA = '971565913200';
  const ar = document.documentElement.lang === 'ar';
  const T = ar ? {
    month: 'شهرياً', single: 'للفرد', couples: 'للزوجين', night: 'لليلة', from: 'من', now: 'متاحة الآن', availableFrom: 'متاحة من', ladies: 'للسيدات فقط', mix: 'مختلط', men: 'للرجال', family: 'عائلات',
    PARTITION: 'غرفة خاصة', ROOM: 'غرفة', BED: 'سرير', STUDIO: 'استوديو', apt: 'شقة', deposit: 'تأمين', viewing: 'احجز معاينة', ask: 'واتساب',
    none: 'لا توجد غرف متاحة بهذا الاختيار الآن. راسلنا على واتساب ونبلغك أول ما تتوفر غرفة.', noHomes: 'كل البيوت محجوزة حالياً. راسلنا على واتساب بتواريخك.',
    err: 'تعذّر تحميل الأماكن المتاحة الآن. راسلنا على واتساب.', bed: 'غرفة نوم', beds: 'غرف نوم', studio: 'استوديو', bath: 'حمام', book: 'احجز مباشرة', airbnb: 'Airbnb', booking: 'Booking.com',
    perMonth: 'للشهر', photos: 'صور', sending: 'جارٍ الإرسال…', sendErr: 'تعذّر الإرسال، حاول مرة أخرى أو راسلنا على واتساب.', all: 'الكل', waRoom: 'مرحباً سكنلي، أسأل عن', waHome: 'مرحباً سكنلي، أسأل عن بيت عطلات في',
  } : {
    month: '/ month', single: 'single', couples: 'Couples', night: '/ night', from: 'From', now: 'Available now', availableFrom: 'Available from', ladies: 'Ladies only', mix: 'Mixed', men: 'Men only', family: 'Family',
    PARTITION: 'Private room', ROOM: 'Room', BED: 'Bed space', STUDIO: 'Studio', apt: 'Apartment', deposit: 'deposit', viewing: 'Book a viewing', ask: 'WhatsApp',
    none: 'Nothing matches right now. Message us on WhatsApp and we will tell you as soon as a room frees up.', noHomes: 'All our homes are booked right now. Send us your dates on WhatsApp.',
    err: 'We could not load what is available right now. Please message us on WhatsApp.', bed: 'bedroom', beds: 'bedrooms', studio: 'Studio', bath: 'bath', book: 'Book direct', airbnb: 'Airbnb', booking: 'Booking.com',
    perMonth: 'per month', photos: 'photos', sending: 'Sending…', sendErr: 'Could not send. Please try again or message us on WhatsApp.', all: 'All', waRoom: 'Hi Sakanly, I am asking about', waHome: 'Hi Sakanly, I am asking about a holiday home in',
  };
  const fmt = n => Number(n || 0).toLocaleString(ar ? 'ar-AE-u-nu-latn' : 'en-AE', { maximumFractionDigits: 0 });
  const aed = n => (ar ? `${fmt(n)} درهم` : `AED ${fmt(n)}`);
  const day = s => new Date(s).toLocaleDateString(ar ? 'ar-AE-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wa = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  // ── menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (btn) btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });

  // ── enquiry modal (room / home)
  const modal = document.getElementById('enquire');
  const openModal = (title, details, type) => {
    if (!modal) return;
    modal.querySelector('[data-title]').textContent = title;
    const f = modal.querySelector('form');
    f.dataset.lead = type;
    f.dataset.extra = JSON.stringify(details);
    modal.classList.add('open');
    setTimeout(() => f.querySelector('input[name=name]').focus(), 50);
  };
  if (modal) {
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.modal-x')) modal.classList.remove('open'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('open'); });
  }

  // ── forms → Sakanly system (Leasing, as new leads)
  document.querySelectorAll('form[data-lead]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      const submit = form.querySelector('button[type=submit]');
      const fd = Object.fromEntries(new FormData(form).entries());
      const { name, phone, email, message, website, ...details } = fd;
      Object.assign(details, JSON.parse(form.dataset.extra || '{}'));
      submit.disabled = true; const label = submit.textContent; submit.textContent = T.sending; msg.className = 'form-msg';
      try {
        const r = await fetch(`${API}/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: form.dataset.lead, name, phone, email, message, website, details, page: location.pathname, lang: ar ? 'ar' : 'en' }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || T.sendErr);
        location.href = `${ar ? '/ar' : ''}/thank-you/`;
      } catch (err) {
        msg.textContent = err.message || T.sendErr; msg.className = 'form-msg err';
        submit.disabled = false; submit.textContent = label;
      }
    });
  });

  // ── shared-living rooms, live
  const occTag = o => ({ LADIES: `<span class="tag ladies">${T.ladies}</span>`, MIX: `<span class="tag mix">${T.mix}</span>`, MEN: `<span class="tag">${T.men}</span>`, FAMILY: `<span class="tag">${T.family}</span>` }[o] || '');
  const roomCard = r => {
    const title = `${T[r.kind] || T.ROOM} ${esc(r.code)}`;
    const where = `${T.apt} ${esc(r.apartment)} · ${esc(r.building)}${r.area ? `, ${esc(r.area)}` : ''}`;
    const when = r.availableFrom ? `<span class="tag">${T.availableFrom} ${day(r.availableFrom)}</span>` : `<span class="tag now">${T.now}</span>`;
    const pic = r.photos && r.photos.length
      ? `<button class="room-pic" data-gallery='${esc(JSON.stringify(r.photos))}' data-gtitle="${esc(title)}" aria-label="${T.photos}"><img src="${PHOTO(r.photos[0], true)}" alt="${esc(title)}" loading="lazy"><span>${r.photos.length} ${T.photos}</span></button>` : '';
    return `<article class="card room${pic ? ' has-pic' : ''}">${pic}
      <div class="room-top"><div><h3>${title}</h3><div class="where">${where}</div></div></div>
      <div class="price">${aed(r.price)} <small>${T.month}${r.coupleRate ? ` · ${T.single}` : ''}</small></div>
      ${r.coupleRate ? `<div class="couple-price">${T.couples} <b>${aed(r.coupleRate)}</b> <small>${T.month}</small></div>` : ''}
      <div class="tags">${occTag(r.occupancy)}${when}${r.deposit ? `<span class="tag">${T.deposit} ${aed(r.deposit)}</span>` : ''}</div>
      ${r.amenities ? `<div class="small muted">${esc(r.amenities)}</div>` : ''}
      <div class="btns"><button class="btn btn-primary" data-room='${esc(JSON.stringify({ building: r.building, room: `${r.code} · ${T.apt} ${r.apartment}`, price: r.price }))}' data-title="${esc(`${title} · ${where}`)}">${T.viewing}</button>
      <a class="btn" target="_blank" rel="noopener" href="${wa(`${T.waRoom} ${title}, ${where} (${aed(r.price)})`)}">${T.ask}</a></div>
    </article>`;
  };
  document.querySelectorAll('[data-rooms]').forEach(async box => {
    const fixed = { building: box.dataset.building || '', occupancy: box.dataset.occupancy || '' };
    const filters = box.parentElement.querySelector('[data-room-filters]');
    let rooms = [];
    let occ = fixed.occupancy;
    const draw = () => {
      const list = rooms.filter(r => (!fixed.building || r.buildingSlug === fixed.building) && (!occ || r.occupancy === occ));
      box.innerHTML = list.length ? list.map(roomCard).join('') : `<div class="empty" style="grid-column:1/-1">${T.none}</div>`;
      const count = document.querySelector('[data-room-count]');
      if (count) count.textContent = list.length;
    };
    box.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
    try {
      rooms = await fetch(`${API}/rooms`).then(r => { if (!r.ok) throw new Error(); return r.json(); });
      if (box.dataset.limit) rooms = rooms.slice(0, Number(box.dataset.limit));
      draw();
      if (filters) filters.addEventListener('click', e => {
        const c = e.target.closest('.chip'); if (!c) return;
        occ = c.dataset.occ;
        filters.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c));
        draw();
      });
    } catch { box.innerHTML = `<div class="empty" style="grid-column:1/-1">${T.err}</div>`; }
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-room]'); if (!b) return;
      openModal(b.dataset.title, JSON.parse(b.dataset.room), 'shared');
    });
  });

  // ── holiday homes, live
  const homeArt = '<svg viewBox="0 0 200 120" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 110V52l44-30 44 30v58"/><path d="M108 110V38l36-22 36 22v72"/><path d="M10 110h180"/><path d="M50 110V80h28v30M126 56h12M152 56h12M126 76h12M152 76h12M126 96h12M152 96h12"/><circle cx="64" cy="58" r="7"/></svg>';
  document.querySelectorAll('[data-homes]').forEach(async box => {
    box.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
    try {
      const homes = await fetch(`${API}/homes`).then(r => { if (!r.ok) throw new Error(); return r.json(); });
      box.innerHTML = homes.length ? homes.map(h => {
        const size = h.bedrooms ? `${h.bedrooms} ${h.bedrooms > 1 ? T.beds : T.bed}` : T.studio;
        const title = `${size} · ${esc(h.building)}`;
        const rate = h.nightlyRate ? `<div class="price">${T.from} ${aed(h.nightlyRate)} <small>${T.night}</small></div>` : h.monthlyRent ? `<div class="price">${aed(h.monthlyRent)} <small>${T.month}</small></div>` : '';
        const art = h.photos && h.photos.length
          ? `<button class="art photo" data-gallery='${esc(JSON.stringify(h.photos))}' data-gtitle="${esc(title)}"><img src="${PHOTO(h.photos[0], true)}" alt="${esc(title)}" loading="lazy"><span>${h.photos.length} ${T.photos}</span></button>`
          : `<div class="art">${homeArt}</div>`;
        return `<article class="card home-card">${art}<div class="body">
          <h3>${title}</h3><div class="where small muted">${esc(h.area || 'Dubai')}${h.bathrooms ? ` · ${h.bathrooms} ${T.bath}` : ''}</div>
          ${rate}${h.amenities ? `<div class="small muted">${esc(h.amenities)}</div>` : ''}
          <div class="btns" style="margin-top:auto">
            <button class="btn btn-primary btn-sm" data-home='${esc(JSON.stringify({ home: `${size} · ${h.building}`, area: h.area || '' }))}' data-title="${esc(title)}">${T.book}</button>
            ${h.airbnbUrl ? `<a class="btn btn-sm" target="_blank" rel="noopener" href="${esc(h.airbnbUrl)}">${T.airbnb}</a>` : ''}
            ${h.bookingUrl ? `<a class="btn btn-sm" target="_blank" rel="noopener" href="${esc(h.bookingUrl)}">${T.booking}</a>` : ''}
            <a class="btn btn-sm" target="_blank" rel="noopener" href="${wa(`${T.waHome} ${h.building}`)}">${T.ask}</a>
          </div></div></article>`;
      }).join('') : `<div class="empty" style="grid-column:1/-1">${T.noHomes}</div>`;
    } catch { box.innerHTML = `<div class="empty" style="grid-column:1/-1">${T.err}</div>`; }
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-home]'); if (!b) return;
      openModal(b.dataset.title, JSON.parse(b.dataset.home), 'stay');
    });
  });

  // photo gallery (rooms and homes)
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-gallery]'); if (!g) return;
    const ids = JSON.parse(g.dataset.gallery); let i = 0;
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = `<button class="lb-x" aria-label="×">×</button><button class="lb-prev" aria-label="‹">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-next" aria-label="›">›</button>`;
    const img = box.querySelector('img'); const cap = box.querySelector('figcaption');
    const show = () => { img.src = PHOTO(ids[i]); cap.textContent = `${g.dataset.gtitle} · ${i + 1} / ${ids.length}`; };
    const close = () => { box.remove(); document.removeEventListener('keydown', key); };
    const key = ev => { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') { i = (i + 1) % ids.length; show(); } if (ev.key === 'ArrowLeft') { i = (i - 1 + ids.length) % ids.length; show(); } };
    box.addEventListener('click', ev => {
      if (ev.target.closest('.lb-next')) { i = (i + 1) % ids.length; show(); }
      else if (ev.target.closest('.lb-prev')) { i = (i - 1 + ids.length) % ids.length; show(); }
      else if (ev.target === box || ev.target.closest('.lb-x')) close();
    });
    document.addEventListener('keydown', key);
    document.body.appendChild(box); show();
  });

  // live counter on the home page
  document.querySelectorAll('[data-live-count]').forEach(async el => {
    try { const rooms = await fetch(`${API}/rooms`).then(r => r.json()); el.textContent = rooms.length; } catch { el.closest('[data-live-wrap]')?.remove(); }
  });

  // ── Sukna (سكنة): the AI search on the home page
  const BOT = ar ? 'سكنة' : 'Sukna';
  const S = ar ? {
    thinking: 'تبحث سكنة…', err: 'تعذّر الوصول إلى سكنة الآن. راسلنا على واتساب وسنساعدك فوراً.', more: n => `و${n} خيار آخر`,
    refine: 'ضيّق البحث:', cheaper: 'أرخص', ladies: 'للسيدات فقط', now: 'جاهز الآن', master: 'ماستر روم', withBath: 'بحمام خاص', studio: 'استوديو',
    waAsk: q => `مرحباً سكنلي، أبحث عن: ${q}`, waBtn: 'اسأل الفريق على واتساب', reset: 'بحث جديد', homeTitle: 'بيت عطلات', flat: 'شقة', bedrooms: n => n ? `${n} غرفة نوم` : 'استوديو',
    partner: 'من شركاء سكنلي', ours: 'من سكنلي', forSale: 'للبيع', offPlan: 'على الخريطة', forRent: 'للإيجار', year: 'سنوياً', handover: 'التسليم', plan: 'خطة السداد', cheques: n => `${n} شيكات`, sqft: 'قدم²', furnished: 'مفروشة',
    villa: 'فيلا', townhouse: 'تاون هاوس', penthouse: 'بنتهاوس', threeBed: '3 غرف', fourBed: '4+ غرف', buy: 'شراء', rent: 'إيجار',
    reqTitle: 'دع وسطاء سكنلي يبحثون لك في السوق كله', reqSub: 'نرسل لك خيارات مناسبة على واتساب خلال 24 ساعة. مجاناً.', reqName: 'الاسم', reqPhone: 'رقم واتساب', reqGo: 'أرسل الطلب', reqDone: n => `شكراً ${n}! وصل طلبك لفريق سكنلي وسنتواصل معك على واتساب قريباً.`, reqAsk: 'ابحثوا لي في السوق',
  } : {
    thinking: 'Sukna is searching…', err: 'Sukna can’t be reached right now. Message us on WhatsApp and we’ll help straight away.', more: n => `and ${n} more`,
    refine: 'Narrow it down:', cheaper: 'Cheaper', ladies: 'Ladies only', now: 'Ready now', master: 'Master room', withBath: 'Private bathroom', studio: 'Studio',
    waAsk: q => `Hi Sakanly, I’m looking for: ${q}`, waBtn: 'Ask the team on WhatsApp', reset: 'New search', homeTitle: 'Holiday home', flat: 'Apartment', bedrooms: n => n ? `${n} bedroom${n > 1 ? 's' : ''}` : 'Studio',
    partner: 'Sakanly partner listing', ours: 'Sakanly', forSale: 'For sale', offPlan: 'Off-plan', forRent: 'For rent', year: 'a year', handover: 'Handover', plan: 'Payment plan', cheques: n => `${n} cheques`, sqft: 'sq ft', furnished: 'Furnished',
    villa: 'Villa', townhouse: 'Townhouse', penthouse: 'Penthouse', threeBed: '3 bedrooms', fourBed: '4+ bedrooms', buy: 'Buy', rent: 'Rent',
    reqTitle: 'Let Sakanly’s brokers search the whole market for you', reqSub: 'We’ll WhatsApp you matching options within 24 hours. Free.', reqName: 'Name', reqPhone: 'WhatsApp number', reqGo: 'Send request', reqDone: n => `Thanks ${n}! Your request is with the Sakanly team and we’ll WhatsApp you shortly.`, reqAsk: 'Find it for me',
  };
  const TYPE_NAME = { apartment: S.flat, studio: S.bedrooms(0), villa: S.villa, townhouse: S.townhouse, penthouse: S.penthouse, room: T.ROOM, partition: T.PARTITION, bed: T.BED, master: S.master };
  // a home the team sourced from a partner, landlord or developer
  const marketCard = m => {
    const kind = TYPE_NAME[m.type] || S.flat;
    const size = m.type === 'studio' || m.bedrooms === 0 ? S.bedrooms(0) : m.bedrooms ? `${S.bedrooms(m.bedrooms)} ${['villa', 'townhouse', 'penthouse'].includes(m.type) ? kind : ''}`.trim() : kind;
    const title = m.title ? esc(m.title) : `${esc(size)}${m.building ? ` · ${esc(m.building)}` : ''}`;
    const sale = m.purpose === 'SALE';
    const per = { YEAR: S.year, MONTH: T.month, NIGHT: T.night }[m.pricePeriod] || '';
    const facts = [m.sizeSqft && `${Number(m.sizeSqft).toLocaleString('en')} ${S.sqft}`, m.bathrooms && `${m.bathrooms} ${T.bath}`, m.furnished && S.furnished, !sale && m.cheques && S.cheques(m.cheques),
      m.offPlan && m.handover && `${S.handover} ${m.handover}`, m.offPlan && m.paymentPlan && `${S.plan} ${m.paymentPlan}`].filter(Boolean);
    const art = m.photos && m.photos.length
      ? `<button class="art photo" data-gallery='${esc(JSON.stringify(m.photos))}' data-gtitle="${title}"><img src="${esc(PHOTO(m.photos[0], true))}" alt="${title}" loading="lazy"><span>${m.photos.length} ${T.photos}</span></button>`
      : `<div class="art">${homeArt}</div>`;
    const tag = sale ? (m.offPlan ? S.offPlan : S.forSale) : S.forRent;
    const label = `${tag}: ${m.title || size}${m.building ? `, ${m.building}` : ''}, ${m.area}`;
    return `<article class="card home-card market-card">${art}<div class="body">
      <div class="small muted"><span class="tag ${sale ? 'sale' : 'now'}">${tag}</span> ${S.partner}</div><h3>${title}</h3>
      <div class="where small muted">${esc([m.building && m.title ? m.building : '', m.developer, m.area].filter(Boolean).join(' · '))}</div>
      <div class="price">${aed(m.price)} ${per ? `<small>${per}</small>` : ''}</div>
      ${facts.length ? `<div class="small muted">${esc(facts.join(' · '))}</div>` : ''}
      <div class="btns" style="margin-top:auto">
        <button class="btn btn-primary btn-sm" data-home='${esc(JSON.stringify({ home: label, area: m.area || '', listing: m.id, purpose: sale ? 'buy' : 'rent' }))}' data-title="${esc(m.title || size)}" data-kind="${sale ? (m.offPlan ? 'offplan' : 'buy') : 'rent'}">${T.viewing}</button>
        <a class="btn btn-sm" target="_blank" rel="noopener" href="${wa(`${T.waRoom} ${label}`)}">${T.ask}</a>
      </div></div></article>`;
  };
  // the "we'll search the market for you" form, inside the chat
  const requestForm = (q, f) => `<form class="saka-request" data-req='${esc(JSON.stringify({ request: q, purpose: f.purpose || 'rent', offPlan: f.offPlan ? 'yes' : '', area: (f.dldAreas || [])[0] || f.area || '', unitType: (f.types || []).join(', '), budget: f.max || '' }))}'>
      <b>${S.reqTitle}</b><div class="small">${S.reqSub}</div>
      <div class="saka-req-row"><input name="name" required minlength="2" maxlength="120" placeholder="${S.reqName}" autocomplete="name"><input name="phone" required type="tel" maxlength="40" placeholder="${S.reqPhone}" autocomplete="tel" dir="ltr">
      <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button class="btn btn-sand btn-sm" type="submit">${S.reqGo}</button></div><div class="form-msg"></div></form>`;
  const unitCard = h => {
    const size = S.bedrooms(h.bedrooms);
    const title = `${size} · ${esc(h.building)}`;
    const home = h.listing === 'home';
    const rate = home && h.nightlyRate ? `<div class="price">${T.from} ${aed(h.nightlyRate)} <small>${T.night}</small></div>` : h.monthlyRent ? `<div class="price">${aed(h.monthlyRent)} <small>${T.month}</small></div>` : '';
    const art = h.photos && h.photos.length
      ? `<button class="art photo" data-gallery='${esc(JSON.stringify(h.photos))}' data-gtitle="${esc(title)}"><img src="${PHOTO(h.photos[0], true)}" alt="${esc(title)}" loading="lazy"><span>${h.photos.length} ${T.photos}</span></button>`
      : `<div class="art">${homeArt}</div>`;
    return `<article class="card home-card">${art}<div class="body">
      <div class="small muted">${home ? S.homeTitle : S.flat}</div><h3>${title}</h3><div class="where small muted">${esc(h.area || 'Dubai')}${h.bathrooms ? ` · ${h.bathrooms} ${T.bath}` : ''}</div>
      ${rate}${h.amenities ? `<div class="small muted">${esc(h.amenities)}</div>` : ''}
      <div class="btns" style="margin-top:auto">
        <button class="btn btn-primary btn-sm" data-home='${esc(JSON.stringify({ home: `${size} · ${h.building}${h.apartment ? ` · ${h.apartment}` : ''}`, area: h.area || '' }))}' data-title="${esc(title)}" data-kind="${home ? 'stay' : 'rent'}">${home ? T.book : T.viewing}</button>
        <a class="btn btn-sm" target="_blank" rel="noopener" href="${wa(`${home ? T.waHome : T.waRoom} ${size}, ${h.building}`)}">${T.ask}</a>
      </div></div></article>`;
  };
  document.querySelectorAll('[data-saka]').forEach(hero => {
    const form = hero.querySelector('.saka-box');
    const input = form.querySelector('input');
    const thread = hero.querySelector('.saka-thread');
    const mark = hero.querySelector('.saka-avatar').innerHTML;
    const history = [];
    let busy = false;
    // rotating examples in the search box
    const examples = (input.dataset.ph || '').split('|').filter(Boolean);
    let ex = 0;
    if (examples.length) setInterval(() => { if (document.activeElement !== input && !input.value) { ex = (ex + 1) % examples.length; input.placeholder = examples[ex]; } }, 3200);

    const add = (who, html) => {
      const el = document.createElement('div');
      el.className = `saka-msg ${who}`;
      el.innerHTML = who === 'me' ? `<div class="bubble">${html}</div>` : `<span class="saka-avatar" aria-hidden="true">${mark}</span><div class="bubble"><b class="who">${BOT}</b>${html}</div>`;
      thread.appendChild(el);
      return el;
    };
    const pills = f => {
      const out = [];
      const lab = { master: S.master, partition: T.PARTITION, room: T.ROOM, bed: T.BED, studio: S.studio, oneBed: S.bedrooms(1), twoBed: S.bedrooms(2), threeBed: S.threeBed, fourBed: S.fourBed, flat: S.flat, holiday: S.homeTitle, villa: S.villa, townhouse: S.townhouse, penthouse: S.penthouse };
      if (f.purpose === 'buy') out.push(f.offPlan ? S.offPlan : S.forSale);
      (f.types || []).forEach(x => lab[x] && out.push(lab[x]));
      if (f.gender === 'LADIES') out.push(T.ladies); if (f.gender === 'MEN') out.push(T.men); if (f.gender === 'MIX') out.push(T.mix);
      if (f.min && f.max) out.push(`${aed(f.min)} – ${aed(f.max)}`); else if (f.max) out.push(`${ar ? 'حتى' : 'up to'} ${aed(f.max)}`); else if (f.min) out.push(`${ar ? 'من' : 'from'} ${aed(f.min)}`);
      if (f.now) out.push(S.now);
      return out.length ? `<div class="saka-pills">${out.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '';
    };
    const refiners = (q, f) => {
      const opts = [];
      const home = f.purpose === 'buy' || (f.types || []).some(x => ['villa', 'townhouse', 'penthouse', 'twoBed', 'threeBed', 'fourBed'].includes(x)) || f.period === 'year';
      if (home) {
        if (f.purpose === 'buy' && !f.offPlan) opts.push([S.offPlan, `${q} ${ar ? 'على الخريطة' : 'off-plan'}`]);
        if (f.max) opts.push([S.cheaper, `${q} ${ar ? 'أقل من' : 'under'} ${Math.round(f.max * 0.85 / 1000) * 1000}`]);
        return opts;
      }
      if (!f.gender) opts.push([S.ladies, `${q} ${ar ? 'للسيدات فقط' : 'ladies only'}`]);
      const top = f.max || 0;
      const noBudget = q.replace(/(under|below|less than|up to|around|أقل من|اقل من|تحت|بحدود|في حدود|حوالي|لحد)?\s*(aed)?\s*[\d٠-٩][\d٠-٩,]*\s*(k|aed|درهم)?/gi, ' ').replace(/\s+/g, ' ').trim();
      opts.push([S.cheaper, `${noBudget} ${ar ? 'أقل من' : 'under'} ${top ? Math.round(top * 0.85 / 50) * 50 : 1500}`]);
      if (!f.now) opts.push([S.now, `${q} ${ar ? 'جاهز الآن' : 'ready now'}`]);
      if (!(f.types || []).includes('master')) opts.push([S.withBath, `${ar ? 'ماستر روم' : 'master room'} ${q}`]);
      return opts.slice(0, 3);
    };
    const ask = async q => {
      q = q.trim();
      if (!q || busy) return;
      busy = true;
      input.value = '';
      add('me', esc(q));
      const wait = add('bot', `<span class="saka-typing" aria-label="${S.thinking}"><i></i><i></i><i></i></span>`);
      wait.scrollIntoView({ behavior: 'smooth', block: 'center' });
      try {
        const res = await fetch(`${API}/saka`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, lang: ar ? 'ar' : 'en', history }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || S.err);
        history.push({ role: 'user', text: q }, { role: 'saka', text: data.reply });
        const cards = (data.results || []).map(r => (r.listing === 'room' ? roomCard(r) : r.listing === 'market' ? marketCard(r) : unitCard(r))).join('');
        const more = data.more ? `<div class="small" style="opacity:.75;margin-top:6px">${S.more(data.more)}</div>` : '';
        wait.querySelector('.bubble').innerHTML = `<b class="who">${BOT}</b>${esc(data.reply)}${pills(data.filters || {})}${more}`;
        if (cards) {
          const box = document.createElement('div');
          box.className = 'grid g3 saka-results';
          box.innerHTML = cards;
          thread.appendChild(box);
        }
        const nav = document.createElement('div');
        nav.className = 'saka-more';
        nav.innerHTML = `${refiners(q, data.filters || {}).map(([l, nq]) => `<button type="button" class="btn btn-sm" data-q="${esc(nq)}">${esc(l)}</button>`).join('')}
          <a class="btn btn-sm" target="_blank" rel="noopener" href="${wa(S.waAsk(q))}">${S.waBtn}</a>`;
        if (data.offerRequest) nav.insertAdjacentHTML('afterbegin', `<button type="button" class="btn btn-sm btn-sand" data-req-open>${S.reqAsk}</button>`);
        thread.appendChild(nav);
        if (data.offerRequest && !(data.results || []).length) {
          const box = document.createElement('div');
          box.innerHTML = requestForm(q, data.filters || {});
          thread.appendChild(box.firstElementChild);
          nav.querySelector('[data-req-open]')?.remove();
        } else if (data.offerRequest) nav.dataset.req = JSON.stringify([q, data.filters || {}]);
      } catch (e) {
        wait.querySelector('.bubble').innerHTML = `<b class="who">${BOT}</b>${esc(e.message || S.err)} <a href="${wa(S.waAsk(q))}" target="_blank" rel="noopener" style="color:var(--sand)">WhatsApp</a>`;
      } finally { busy = false; }
    };
    form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
    thread.addEventListener('submit', async e => {
      const rf = e.target.closest('.saka-request');
      if (!rf) return;
      e.preventDefault();
      const btn = rf.querySelector('button[type=submit]');
      const msg = rf.querySelector('.form-msg');
      const fd = Object.fromEntries(new FormData(rf).entries());
      btn.disabled = true; msg.className = 'form-msg';
      try {
        const r = await fetch(`${API}/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'sukna', name: fd.name, phone: fd.phone, website: fd.website, details: JSON.parse(rf.dataset.req), page: location.pathname, lang: ar ? 'ar' : 'en' }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || T.sendErr);
        rf.replaceWith(add('bot', esc(S.reqDone(fd.name.split(' ')[0]))));
      } catch (err) { msg.textContent = err.message || T.sendErr; msg.className = 'form-msg err'; btn.disabled = false; }
    });
    hero.addEventListener('click', e => {
      const c = e.target.closest('[data-q]');
      if (c) { ask(c.dataset.q); return; }
      const o = e.target.closest('[data-req-open]');
      if (o) {
        const nav = o.closest('.saka-more');
        const [rq, rf] = JSON.parse(nav.dataset.req || '["",{}]');
        nav.insertAdjacentHTML('afterend', requestForm(rq, rf));
        o.remove();
        nav.nextElementSibling.querySelector('input[name=name]').focus();
        return;
      }
      const r = e.target.closest('[data-room]');
      if (r) { openModal(r.dataset.title, JSON.parse(r.dataset.room), 'shared'); return; }
      const h = e.target.closest('[data-home]');
      if (h) openModal(h.dataset.title, JSON.parse(h.dataset.home), h.dataset.kind || 'stay');
    });
    // ?q= in the link starts a search straight away (handy for ads and WhatsApp links)
    const start = new URLSearchParams(location.search).get('q');
    if (start) ask(start);
  });
})();
