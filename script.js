/* =====================================================================
   Lumivo — landing page logic (settings live in config.js)
   ===================================================================== */
/* ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const tierById = id => CONFIG.tiers.find(t => t.id === id) || CONFIG.tiers[0];
const waLink = msg => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

/* ---------- Meta Pixel ---------- */
(function initPixel() {
  if (!CONFIG.metaPixelId) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq("init", CONFIG.metaPixelId);
  fbq("track", "PageView");
})();
function track(event, data = {}) {
  if (window.fbq) fbq("track", event, data);
}

/* ---------- Lead capture ---------- */
function sendLead(payload) {
  const data = { ...payload, page: location.href, utm: location.search, ts: new Date().toISOString() };
  try { localStorage.setItem("ss_last_lead", JSON.stringify(data)); } catch (e) {}
  if (!CONFIG.leadWebhook) return;
  fetch(CONFIG.leadWebhook, { method: "POST", mode: "no-cors", keepalive: true,
    headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) }).catch(() => {});
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- Static bindings from CONFIG ---------- */
$$("[data-price]").forEach(el => el.textContent = tierById(el.dataset.price).price);
$$("[data-wa]").forEach(el => el.href = waLink(`Hi ${CONFIG.brand}! I'd like to know more about getting a website.`));
$$("[data-tel]").forEach(el => el.href = "tel:+91" + CONFIG.phone);
$$("[data-phone-text]").forEach(el => el.textContent = CONFIG.phone.replace(/(\d{5})(\d{5})/, "$1 $2"));
$("#year").textContent = new Date().getFullYear();
if ($("#signoff")) $("#signoff").textContent = "— " + (CONFIG.founderName ? `${CONFIG.founderName}, ${CONFIG.brand}` : `Team ${CONFIG.brand}`);
{
  const month = new Date().toLocaleString("en-IN", { month: "long" });
  $("#slotsText").textContent = `booking new projects for ${month}`;
}

/* ---------- Nav + sticky CTA ---------- */
const nav = $("#nav"), sticky = $("#stickyCta"), heroEl = $(".hero");
function onScroll() {
  nav.classList.toggle("scrolled", scrollY > 10);
  const pastHero = scrollY > heroEl.offsetHeight * 0.6;
  const modalOpen = !$("#bookingModal").hidden;
  sticky.classList.toggle("show", pastHero && !modalOpen);
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* ---------- Reveal + counters ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).forEach(countUp);
    if (e.target.matches("[data-count]")) countUp(e.target);
    io.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach(el => io.observe(el));
function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const end = +el.dataset.count, dur = 1400, t0 = performance.now();
  const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- Hero: interactive industry preview ---------- */
const INDUSTRIES = {
  cafe:   { url: "brewhouse.in",       brand: "Brew House",  emoji: "B", title: "Freshly roasted, every morning.",          sub: "Order online · Reserve a table · Open 8am–10pm", cta: "Order on WhatsApp", m1: "#C8553D", bg: "#FBF3EA", tx: "#2b1a10" },
  clinic: { url: "smilecare.clinic",   brand: "SmileCare",   emoji: "S", title: "Gentle dental care for the whole family.", sub: "Book in 30 sec · 4.9 on Google · EMI available",  cta: "Book appointment",  m1: "#2F6F6A", bg: "#EEF6F4", tx: "#10302d" },
  salon:  { url: "aurasalon.in",       brand: "Aura Salon",  emoji: "A", title: "Look good. Feel better.",                  sub: "Hair · Skin · Bridal · Book your slot online",    cta: "Book a slot",       m1: "#7A4E8C", bg: "#F6EEF7", tx: "#2a1730" },
  coach:  { url: "nehafit.com",        brand: "Coach Neha",  emoji: "N", title: "Get fit without giving up rotis.",         sub: "1:1 coaching · Home workouts · Diet plans",       cta: "Join the program",  m1: "#2D4A8A", bg: "#EFF2F9", tx: "#141f3a" },
  store:  { url: "kaverihandlooms.in", brand: "Kaveri",      emoji: "K", title: "Handwoven sarees, straight from the loom.", sub: "Free shipping · COD · Easy returns",             cta: "Shop now",          m1: "#9A3B1E", bg: "#FAF1E8", tx: "#2f1408" },
};
const mock = $("#mock");
let indTimer, indIndex = 0; const indKeys = Object.keys(INDUSTRIES);
function setIndustry(key, user) {
  const d = INDUSTRIES[key]; if (!d) return;
  $$("#industryTabs button").forEach(b => b.classList.toggle("active", b.dataset.ind === key));
  mock.style.setProperty("--m1", d.m1);
  mock.style.setProperty("--mbg", d.bg); mock.style.setProperty("--mtx", d.tx);
  $("#mockUrl").textContent = d.url; $("#mockBrand").textContent = d.brand; $("#mockEmoji").textContent = d.emoji;
  $("#mockTitle").textContent = d.title; $("#mockSub").textContent = d.sub; $("#mockCta").textContent = d.cta;
  mock.classList.remove("swap"); void mock.offsetWidth; mock.classList.add("swap");
  indIndex = indKeys.indexOf(key);
  if (user) { clearInterval(indTimer); track("ViewContent", { content_name: "industry_" + key }); }
}
$("#industryTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setIndustry(b.dataset.ind, true); });
indTimer = setInterval(() => setIndustry(indKeys[(indIndex + 1) % indKeys.length]), 3200);

/* ---------- Service card cursor glow + work tilt ---------- */
$$(".svc").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
}));
if (matchMedia("(hover:hover)").matches) {
  $$(".tilt").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
}

/* =====================================================================
   Quick quote — 4-step form with live estimate
   ===================================================================== */
const Q = { step: 1, type: null, base: 0, needs: [], pages: 5, timeline: "Within 2 weeks", mult: 1, name: "", phone: "", business: "" };
const form = $("#quoteForm"), steps = $$(".step", form), nextBtn = $("#nextBtn"), prevBtn = $("#prevBtn");

// Chips
$$(".chips", form).forEach(group => {
  group.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const single = group.hasAttribute("data-single"), name = group.dataset.name;
    if (single) { $$("button", group).forEach(x => x.classList.remove("on")); b.classList.add("on"); }
    else b.classList.toggle("on");
    if (name === "type") { Q.type = b.dataset.v; Q.base = +b.dataset.base; setTimeout(() => go(1), 260); }
    if (name === "needs") Q.needs = $$("button.on", group).map(x => ({ v: x.dataset.v, add: +x.dataset.add }));
    if (name === "timeline") { Q.timeline = b.dataset.v; Q.mult = +b.dataset.mult; }
    if (navigator.vibrate) navigator.vibrate(8);
    updateEstimate(); updateNext();
  });
});

// Pages slider
const pages = $("#pages");
function paintRange() { pages.style.setProperty("--fill", ((pages.value - 1) / 19) * 100 + "%"); $("#pagesOut").textContent = pages.value + (pages.value == 20 ? "+" : ""); }
pages.addEventListener("input", () => { Q.pages = +pages.value; paintRange(); updateEstimate(); });
paintRange();

function estimate() {
  if (!Q.type) return null;
  let total = Q.base + Q.needs.reduce((s, n) => s + n.add, 0);
  total += (Q.pages - 5) * (Q.pages > 5 ? 900 : 600);
  total = Math.max(total * Q.mult, 5000);
  const low = Math.round(total / 500) * 500;
  const high = Math.round((total * 1.45) / 500) * 500;
  return { low, high };
}
function updateEstimate() {
  const est = estimate(), priceEl = $("#estPrice"), list = $("#estList");
  if (!est) { priceEl.textContent = "₹—"; return; }
  priceEl.textContent = `${inr(est.low)} – ${inr(est.high)}`;
  priceEl.classList.remove("bump"); void priceEl.offsetWidth; priceEl.classList.add("bump");
  $("#estHint").textContent = Q.step < 4 ? "Updates as you choose" : "Final quote shared on your consult call";
  list.innerHTML = `<li><span>${Q.type}</span><span>base</span></li>` +
    Q.needs.map(n => `<li><span>${n.v}</span><span>${n.add ? "+" + inr(n.add) : "included"}</span></li>`).join("") +
    `<li><span>${Q.pages} page${Q.pages > 1 ? "s" : ""}</span><span>${Q.timeline}</span></li>`;
}

function stepValid(n) {
  if (n === 1) return !!Q.type;
  if (n === 2) return Q.needs.length > 0;
  if (n === 3) return true;
  if (n === 4) return $("#qName").value.trim().length > 1 && /^[6-9]\d{9}$/.test($("#qPhone").value);
  return true;
}
function updateNext() { nextBtn.disabled = Q.step !== 4 && !stepValid(Q.step); }

function go(delta) {
  const target = Q.step + delta;
  if (delta > 0 && !stepValid(Q.step)) return;
  if (target < 1 || target > 5) return;
  steps.forEach(s => s.classList.remove("active", "back"));
  const el = steps.find(s => +s.dataset.step === target);
  if (delta < 0) el.classList.add("back");
  el.classList.add("active");
  Q.step = target;
  $("#stepNow").textContent = Math.min(target, 4);
  $("#progressBar").style.width = Math.min(target, 4) * 25 + "%";
  prevBtn.style.visibility = target > 1 && target < 5 ? "visible" : "hidden";
  nextBtn.textContent = target === 4 ? "Show my estimate" : "Next →";
  $("#quoteNav").style.display = target === 5 ? "none" : "";
  if (target === 4) setTimeout(() => $("#qName").focus({ preventScroll: true }), 350);
  updateNext(); updateEstimate();
  if (innerWidth < 980) form.scrollIntoView({ behavior: "smooth", block: "start" });
}

nextBtn.addEventListener("click", () => {
  if (Q.step === 4) return submitQuote();
  go(1);
});
prevBtn.addEventListener("click", () => go(-1));

// Phone inputs: digits only
$$('input[type=tel]').forEach(i => i.addEventListener("input", () => { i.value = i.value.replace(/\D/g, "").slice(0, 10); i.closest(".field").classList.remove("invalid"); updateNext(); }));
$("#qName").addEventListener("input", e => { e.target.closest(".field").classList.remove("invalid"); });
form.addEventListener("submit", e => { e.preventDefault(); if (Q.step === 4) submitQuote(); else go(1); });
form.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); nextBtn.click(); } });

function submitQuote() {
  const nameOk = $("#qName").value.trim().length > 1, phoneOk = /^[6-9]\d{9}$/.test($("#qPhone").value);
  $("#qName").closest(".field").classList.toggle("invalid", !nameOk);
  $("#qPhone").closest(".field").classList.toggle("invalid", !phoneOk);
  if (!nameOk || !phoneOk) { toast(!nameOk ? "Please enter your name" : "Enter a valid 10-digit mobile number"); return; }
  Q.name = $("#qName").value.trim(); Q.phone = $("#qPhone").value; Q.business = $("#qBiz").value.trim();
  const est = estimate();
  sendLead({ kind: "quote", name: Q.name, phone: "+91" + Q.phone, business: Q.business, type: Q.type,
    needs: Q.needs.map(n => n.v).join(", "), pages: Q.pages, timeline: Q.timeline, estimate: `${est.low}-${est.high}` });
  track("Lead", { content_name: "quick_quote", value: est.low, currency: "INR" });

  $("#doneName").textContent = Q.name.split(" ")[0];
  $("#donePrice").textContent = `${inr(est.low)} – ${inr(est.high)}`;
  $("#doneWa").href = waLink(`Hi ${CONFIG.brand}! I'm ${Q.name}${Q.business ? " from " + Q.business : ""}.\n\n• Type: ${Q.type}\n• Need: ${Q.needs.map(n => n.v).join(", ")}\n• Pages: ${Q.pages}\n• Timeline: ${Q.timeline}\n• Estimate: ${inr(est.low)}–${inr(est.high)}\n\nI'd like to discuss my website.`);
  // Prefill booking form
  $("#bName").value = Q.name; $("#bPhone").value = Q.phone;
  go(1);
}


/* =====================================================================
   Pricing cards + booking modal
   ===================================================================== */
$("#pricingCards").innerHTML = CONFIG.tiers.map(t => `
  <div class="ticket ${t.featured ? "featured" : ""}">
    ${t.tag ? `<span class="stamp">${t.tag}</span>` : ""}
    <h3>${t.name}</h3><div class="dur">${t.dur}</div>
    <ul>${t.perks.map(p => `<li>${p}</li>`).join("")}</ul>
    <div class="perf"></div>
    <div class="t-price"><b>₹${t.price}</b><small>adjusted in your bill</small></div>
    <button class="btn ${t.featured ? "btn-gold" : "btn-ghost"} w100" data-open-booking="${t.id}">Book this call</button>
  </div>`).join("");

$("#tierList").innerHTML = CONFIG.tiers.map(t => `
  <button type="button" class="tier ${t.featured ? "on" : ""}" data-tier="${t.id}">
    ${t.tag ? `<span class="tag">${t.tag}</span>` : ""}
    <span class="radio"></span>
    <span><b>${t.name}</b><small>${t.dur}</small></span>
    <span class="tp">₹${t.price}</span>
  </button>`).join("");

const B = { step: 1, tier: (CONFIG.tiers.find(t => t.featured) || CONFIG.tiers[0]).id, date: null, time: null };
const modal = $("#bookingModal");

function openBooking(tierId) {
  if (tierId) selectTier(tierId);
  modal.hidden = false; document.body.style.overflow = "hidden";
  setMStep(1); onScroll();
  track("InitiateCheckout", { content_name: "consult_" + B.tier, value: tierById(B.tier).price, currency: "INR" });
}
function closeBooking() { modal.hidden = true; document.body.style.overflow = ""; onScroll(); }
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open-booking]");
  if (o) { e.preventDefault(); openBooking(o.dataset.openBooking || null); }
  if (e.target.closest("[data-close]")) closeBooking();
});
addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeBooking(); });

function selectTier(id) { B.tier = id; $$(".tier").forEach(t => t.classList.toggle("on", t.dataset.tier === id)); }
$("#tierList").addEventListener("click", e => { const t = e.target.closest(".tier"); if (t) selectTier(t.dataset.tier); });

// Days & times
function buildDays() {
  const wrap = $("#days"); wrap.innerHTML = "";
  const d = new Date(); let added = 0, guard = 0;
  while (added < CONFIG.daysAhead && guard++ < 21) {
    const day = new Date(d); day.setDate(d.getDate() + guard - 1);
    if (CONFIG.closedDays.includes(day.getDay())) continue;
    if (guard === 1 && availableTimes(day).length === 0) continue;
    const label = guard === 1 ? "Today" : guard === 2 ? "Tmrw" : day.toLocaleDateString("en-IN", { weekday: "short" });
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "day";
    btn.dataset.date = day.toDateString();
    btn.innerHTML = `<small>${label}</small><b>${day.getDate()}</b><small>${day.toLocaleDateString("en-IN", { month: "short" })}</small>`;
    wrap.appendChild(btn); added++;
  }
  const first = $(".day", wrap); if (first) pickDay(first);
}
function availableTimes(day) {
  const now = new Date(), isToday = day.toDateString() === now.toDateString();
  return CONFIG.hours.filter(h => !isToday || h > now.getHours() + 1);
}
function fmtHour(h) { return `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`; }
function pickDay(btn) {
  $$("#days .day").forEach(d => d.classList.toggle("on", d === btn));
  B.date = btn.dataset.date; B.time = null;
  $("#times").innerHTML = availableTimes(new Date(B.date)).map(h => `<button type="button" class="time" data-t="${fmtHour(h)}">${fmtHour(h)}</button>`).join("");
}
$("#days").addEventListener("click", e => { const d = e.target.closest(".day"); if (d) pickDay(d); });
$("#times").addEventListener("click", e => {
  const t = e.target.closest(".time"); if (!t) return;
  $$(".time").forEach(x => x.classList.toggle("on", x === t)); B.time = t.dataset.t;
});

function setMStep(n) {
  if (n === 2 && !$("#days").children.length) buildDays();
  if (n === 3) {
    if (!B.time) { toast("Pick a time slot first"); return; }
    const t = tierById(B.tier);
    $("#summary").innerHTML = `<div><span>Consult</span><b>${t.name}</b></div><div><span>When</span><b>${new Date(B.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}, ${B.time}</b></div><div><span>Amount</span><b>₹${t.price}</b></div>`;
    const hasPay = CONFIG.payment.links[t.id] || CONFIG.payment.upiId;
    $("#payBtn").textContent = hasPay ? `Pay ₹${t.price} & confirm` : "Confirm my slot on WhatsApp";
    $("#payNote").textContent = hasPay ? "UPI, cards or netbanking · Refund if the call isn't useful" : `Opens WhatsApp with your booking. We'll confirm the slot and share how to pay ₹${t.price}.`;
    setTimeout(() => (!$("#bName").value ? $("#bName") : !$("#bPhone").value ? $("#bPhone") : $("#payBtn")).focus({ preventScroll: true }), 300);
  }
  B.step = n;
  $$(".m-step").forEach(s => s.classList.toggle("active", +s.dataset.mstep === n));
  $$(".m-progress i").forEach((i, k) => i.classList.toggle("on", k < Math.min(n, 3)));
}
modal.addEventListener("click", e => {
  if (e.target.closest("[data-mnext]")) setMStep(B.step + 1);
  if (e.target.closest("[data-mprev]")) setMStep(B.step - 1);
});

// Pay
$("#payBtn").addEventListener("click", () => {
  const name = $("#bName").value.trim(), phone = $("#bPhone").value;
  const nameOk = name.length > 1, phoneOk = /^[6-9]\d{9}$/.test(phone);
  $("#bName").closest(".field").classList.toggle("invalid", !nameOk);
  $("#bPhone").closest(".field").classList.toggle("invalid", !phoneOk);
  if (!nameOk || !phoneOk) { toast(!nameOk ? "Please enter your name" : "Enter a valid 10-digit mobile number"); return; }

  const t = tierById(B.tier);
  const booking = { kind: "booking", name, phone: "+91" + phone, tier: t.name, amount: t.price, date: B.date, time: B.time,
    quote: Q.type ? `${Q.type} | ${Q.needs.map(n => n.v).join(", ")} | ${Q.pages}p | ${Q.timeline}` : "" };
  try { localStorage.setItem("ss_booking", JSON.stringify(booking)); } catch (e) {}
  sendLead({ ...booking, status: "payment_started" });
  track("AddPaymentInfo", { content_name: "consult_" + t.id, value: t.price, currency: "INR" });

  const link = CONFIG.payment.links[t.id];
  if (link) { location.href = link; return; }

  // No payment set up → confirm on WhatsApp, then thank-you page
  const when = `${new Date(B.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}, ${B.time}`;
  if (!CONFIG.payment.upiId) {
    const msg = `Hi ${CONFIG.brand}! I'd like to book the *${t.name}* (₹${t.price}).\n\n• Name: ${name}\n• Slot: ${when}${booking.quote ? "\n• About: " + booking.quote : ""}\n\nPlease confirm and share payment details.`;
    // Go to the thank-you page first; it opens WhatsApp in the same tab.
    // (New-tab popups are often blocked inside Facebook/Instagram's in-app browser.)
    try { localStorage.setItem("ss_wa_msg", msg); sessionStorage.setItem("ss_wa_sent", ""); } catch (e) {}
    location.href = "thank-you.html?via=wa";
    return;
  }

  // UPI
  const note = `${CONFIG.brand} ${t.name}`;
  $("#upiAmt").textContent = t.price; $("#upiId").textContent = CONFIG.payment.upiId;
  $("#upiOpen").href = `upi://pay?pa=${encodeURIComponent(CONFIG.payment.upiId)}&pn=${encodeURIComponent(CONFIG.payment.upiName)}&am=${t.price}&cu=INR&tn=${encodeURIComponent(note)}`;
  $("#upiOpen").style.display = /Android|iPhone|iPad/i.test(navigator.userAgent) ? "" : "none";
  $("#upiDone").href = waLink(`Hi ${CONFIG.brand}! I've paid ₹${t.price} for the *${t.name}*.\n\n• Name: ${name}\n• Slot: ${new Date(B.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}, ${B.time}\n\nSharing the payment screenshot below 👇`);
  setMStep(4);
});
$("#upiCopy").addEventListener("click", () => {
  navigator.clipboard?.writeText(CONFIG.payment.upiId).then(() => toast("UPI ID copied"), () => toast(CONFIG.payment.upiId));
});
$("#upiDone").addEventListener("click", () => {
  let b = {}; try { b = JSON.parse(localStorage.getItem("ss_booking") || "{}"); } catch (e) {}
  sendLead({ ...b, status: "upi_paid_claimed" });
  setTimeout(() => location.href = "thank-you.html?via=upi", 400);
});

/* =====================================================================
   Motion & extras (dark theme)
   ===================================================================== */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Hero headline: wrap each word so it can slide up on load
$$("[data-split]").forEach(root => {
  let i = 0;
  const walk = node => {
    const isGold = node !== root && node.classList && node.classList.contains("gold-text");
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
          if (isGold) inner.className = "gold-text";
          w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    // gradient text can't show through animated children, so it moves onto each word
    if (isGold) node.classList.remove("gold-text");
  };
  walk(root);
});

// Big statement: words light up as you scroll
const fillEl = $("[data-fill]");
let fillWords = [];
if (fillEl) {
  const gold = new Set(["honest", "price,", "proud"]);
  fillEl.innerHTML = fillEl.textContent.trim().split(/\s+/).map(w => `<span class="fw${gold.has(w) ? " g" : ""}">${w}</span>`).join(" ");
  fillWords = $$(".fw", fillEl);
}

// Scroll-driven: progress line, statement fill, timeline line
const scrollLine = $("#scrollLine"), timeline = $("#timeline");
let ticking = false;
function onScrollFx() {
  ticking = false;
  const h = document.documentElement.scrollHeight - innerHeight;
  scrollLine.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  if (fillEl) {
    const r = fillEl.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0), 1);
    const n = reduceMotion ? fillWords.length : Math.round(p * fillWords.length);
    fillWords.forEach((w, k) => w.classList.toggle("lit", k < n));
  }
  if (timeline) {
    const r = timeline.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.8 - r.top) / (r.width * 0.6), 0), 1);
    timeline.style.setProperty("--tl", p.toFixed(3));
  }
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); } }, { passive: true });
addEventListener("resize", onScrollFx); onScrollFx();

// Hero spotlight follows the pointer + magnetic main button (desktop only)
const hero = $("#hero");
if (matchMedia("(hover:hover)").matches && !reduceMotion) {
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--sx", e.clientX - r.left + "px");
    hero.style.setProperty("--sy", e.clientY - r.top + "px");
  });
  $$(".magnetic").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener("pointerleave", () => b.style.transform = "");
  });
}

/* ---------- Enquiry form → WhatsApp ---------- */
const enq = $("#enquiryForm");
if (enq) {
  $("#eNeed").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#eNeed button").forEach(x => x.classList.toggle("on", x === b));
  });
  $("#eName").addEventListener("input", e => e.target.closest(".field").classList.remove("invalid"));
  enq.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#eName").value.trim(), phone = $("#ePhone").value, msg = $("#eMsg").value.trim();
    const need = ($("#eNeed button.on") || {}).textContent || "A website";
    const nameOk = name.length > 1, phoneOk = /^[6-9]\d{9}$/.test(phone);
    $("#eName").closest(".field").classList.toggle("invalid", !nameOk);
    $("#ePhone").closest(".field").classList.toggle("invalid", !phoneOk);
    if (!nameOk || !phoneOk) { toast(!nameOk ? "Please enter your name" : "Enter a valid 10-digit mobile number"); return; }
    sendLead({ kind: "enquiry", name, phone: "+91" + phone, need, message: msg });
    track("Lead", { content_name: "enquiry_form" });
    const text = `Hi ${CONFIG.brand}! I'm ${name}.\n\n• Looking for: ${need}\n• WhatsApp: +91 ${phone}${msg ? "\n• About my business: " + msg : ""}\n\nPlease get in touch.`;
    location.href = waLink(text);
  });
}
