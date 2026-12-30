{
  const $ = (s) => document.querySelector(s);
  const all = (s) => document.querySelectorAll(s);
  const INSTAGRAM = "https://www.instagram.com/pilates_dluxe_noida141";
  const waLink = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

  $("#year").textContent = new Date().getFullYear();

  // Real photos and map replace their placeholders once set in config.js
  for (const slot of all("[data-photo]")) {
    const src = SITE.photos[slot.dataset.photo];
    if (!src) continue;
    const img = new Image();
    img.alt = slot.dataset.alt;
    if (slot.dataset.photo !== "hero") img.loading = "lazy";
    img.src = src;
    slot.replaceChildren(img);
  }
  if (SITE.mapEmbed) {
    const map = document.createElement("iframe");
    map.src = SITE.mapEmbed;
    map.loading = "lazy";
    map.title = "Map to Pilates d'Luxe, Sector 141, Noida";
    $("#map").replaceChildren(map);
  }

  $("#photos").hidden = ![1, 2, 3, 4].some((n) => SITE.photos["gallery" + n]);

  // Mobile menu
  const menu = $(".menu");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("on", open);
    menu.setAttribute("aria-expanded", open);
  };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("on")));
  nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // Toast
  let timer;
  const toast = (text) => {
    const t = $(".toast");
    // An open dialog covers the page, so show the notice inside it
    (dialog.open ? dialog : document.body).append(t);
    t.textContent = text;
    t.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove("on"), 4500);
  };

  // WhatsApp uses the number in config.js, and shows a notice if it is empty
  for (const b of all("[data-wa]")) {
    b.addEventListener("click", () => {
      if (SITE.whatsapp) window.open(waLink("Hello, I would like to know more about Pilates sessions at Sector 141."), "_blank", "noopener");
      else toast("[CONFIRM WHATSAPP NUMBER] This button goes live once the client confirms it.");
    });
  }

  // Booking: prepares a message on the visitor's device, nothing is stored or sent by the site
  const dialog = $("#book");
  const form = $("#book-form");
  const done = $("#book-done");
  const showForm = (yes) => { form.hidden = !yes; done.hidden = yes; };
  for (const b of all("[data-book]")) {
    b.addEventListener("click", () => { showForm(true); setMenu(false); dialog.showModal(); });
  }
  $(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  if (SITE.whatsapp) $("#b-send").textContent = "Send on WhatsApp";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const time = d.get("time");
    $("#b-msg").value = [
      "Hello, I would like to book a trial session at Pilates d'Luxe, Sector 141.",
      `Name: ${d.get("name").trim()}`,
      `Done Pilates before: ${d.get("level")}`,
      `Best time: ${time}`
    ].join("\n");
    showForm(false);
    done.querySelector("h2").focus();
  });
  $("#b-back").addEventListener("click", () => showForm(true));
  $("#b-send").addEventListener("click", () => {
    const box = $("#b-msg");
    if (SITE.whatsapp) {
      window.open(waLink(box.value), "_blank", "noopener");
      return;
    }
    // Start the copy first, then open Instagram in the same tap so phones do not block it
    box.select();
    const copied = document.execCommand("copy");
    window.open(INSTAGRAM, "_blank", "noopener");
    toast(copied ? "Message copied. Paste it into a direct message." : "Please copy the message, then paste it into a direct message.");
  });

  // Breath pacer: three rounds of 4 seconds in, 6 seconds out
  const orb = $(".orb");
  const breathe = $("#breathe");
  let steps = [];
  const say = (text) => { orb.querySelector("b").textContent = text; $("#breath-live").textContent = text; };
  const stop = (text) => {
    steps.forEach(clearTimeout);
    steps = [];
    orb.classList.remove("on");
    breathe.textContent = "Start breathing";
    say(text);
  };
  breathe.addEventListener("click", () => {
    if (steps.length) return stop("Breathe");
    orb.classList.add("on");
    breathe.textContent = "Stop";
    for (let i = 0; i < 3; i++) {
      steps.push(setTimeout(say, i * 10000, "Breathe in"), setTimeout(say, i * 10000 + 4000, "Breathe out"));
    }
    steps.push(setTimeout(stop, 30000, "Lovely"));
  });

  // Open or closed right now, in Noida time. Google listing: Monday to Saturday, 7 AM to 9 PM
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour);
  const sunday = parts.weekday === "Sun";
  const open = !sunday && hour >= 7 && hour < 21;
  const next = !sunday && hour < 7 ? "today" : parts.weekday === "Sat" && hour >= 21 ? "on Monday" : "tomorrow";
  const status = open ? "Open now" : "Closed now";
  const detail = open ? "Until 9 PM today" : `Opens 7 AM ${next}`;
  $("[data-open]").textContent = status;
  $("[data-open-sub]").textContent = detail;
  $("[data-status]").textContent = `${status}. ${detail}.`;
  for (const dot of all("[data-dot]")) dot.classList.toggle("open", open);

  // Reformer: pick a part from the buttons or the drawing
  const machine = $(".machine");
  const pick = (part) => {
    for (const p of all("[data-part]")) p.classList.toggle("on", p.dataset.part === part);
    for (const b of all("[data-pick]")) {
      const on = b.dataset.pick === part;
      b.setAttribute("aria-pressed", on);
      if (on) $("#part-text").textContent = b.dataset.text;
    }
  };
  for (const b of all("[data-pick]")) b.addEventListener("click", () => pick(b.dataset.pick));
  machine.addEventListener("click", (e) => {
    const part = e.target.closest("[data-part]");
    if (part) pick(part.dataset.part);
  });
  pick("carriage");

  // Motion. Everything stays visible without JavaScript or with reduced motion
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  machine.pauseAnimations();
  if (!calm) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? machine.unpauseAnimations() : machine.pauseAnimations())).observe(machine);

    const show = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        show.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    for (const el of all("main section:not(.hero) h2, .night, .card, .tile, .who figure, .who li, .score, blockquote, .sheet, details, .map, .info")) {
      el.classList.add("rise");
      show.observe(el);
    }

    // Statement: words darken as you scroll
    const say = $(".words");
    say.innerHTML = say.textContent.split(" ").map((w) => `<span>${w}</span>`).join(" ");
    const words = [...say.children];
    let due = false;
    const paint = () => {
      due = false;
      const r = say.getBoundingClientRect();
      const done = (innerHeight * 0.88 - r.top) / (innerHeight * 0.5);
      words.forEach((w, n) => w.classList.toggle("lit", n / words.length < done));
    };
    addEventListener("scroll", () => { if (!due) { due = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  // Soft light follows the pointer across glass tiles
  if (matchMedia("(hover: hover)").matches && !calm) {
    for (const t of all(".tile")) {
      t.addEventListener("pointermove", (e) => {
        const r = t.getBoundingClientRect();
        t.style.setProperty("--x", `${e.clientX - r.left}px`);
        t.style.setProperty("--y", `${e.clientY - r.top}px`);
      });
    }
  }

  // Highlight the section being read
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const link = $(`#nav a[href="#${e.target.id}"]`);
      if (link) e.isIntersecting ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-45% 0px -54% 0px" });
  for (const s of all("main section[id]")) spy.observe(s);
}
