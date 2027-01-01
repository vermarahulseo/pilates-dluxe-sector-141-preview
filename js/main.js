{
  const $ = (s) => document.querySelector(s);
  const all = (s) => document.querySelectorAll(s);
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

  // Studio videos: only the poster loads, the clip starts on tap
  $("#films").hidden = !SITE.films.length;
  for (const film of SITE.films) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const poster = new Image();
    const title = document.createElement("span");
    button.type = "button";
    button.setAttribute("aria-label", `Play video: ${film.title}`);
    poster.src = film.poster;
    poster.alt = "";
    poster.loading = "lazy";
    title.textContent = film.title;
    button.append(poster, title);
    button.addEventListener("click", () => {
      for (const other of all("#film-list video")) other.pause();
      const video = document.createElement("video");
      Object.assign(video, { src: film.src, poster: film.poster, controls: true, playsInline: true, muted: true });
      video.setAttribute("aria-label", film.title);
      video.addEventListener("play", () => { for (const v of all("#film-list video")) if (v !== video) v.pause(); });
      button.replaceWith(video);
      video.focus();
      video.play().catch(() => {});
    });
    item.append(button);
    $("#film-list").append(item);
  }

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

  // Booking: prepares a message on the visitor's device, nothing is stored or sent by the site
  const dialog = $("#book");
  const form = $("#book-form");
  const done = $("#book-done");
  const showForm = (yes) => { form.hidden = !yes; done.hidden = yes; };
  for (const b of all("[data-book]")) {
    b.addEventListener("click", () => { showForm(true); setMenu(false); dialog.showModal(); });
  }
  // The skip link keeps the chosen day and time
  const askLink = () => {
    const d = new FormData(form);
    $(".skip-form").href = waLink(`Hello, I would like to try a trial session at Sector 141. Best time: ${d.get("day")}, ${d.get("time").toLowerCase()}. Please tell me the trial fee and the next free slot.`);
  };
  form.addEventListener("change", askLink);

  // Time board: opens the same form with the day and time already chosen
  for (const b of all(".shift button")) {
    b.addEventListener("click", () => {
      $("#b-day").value = b.dataset.day;
      form.querySelector(`[name=time][value=${b.dataset.time}]`).checked = true;
      askLink();
      showForm(true);
      dialog.showModal();
    });
  }
  $(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const time = d.get("time");
    $("#b-msg").value = [
      "Hello, I would like to book a trial session at Pilates d'Luxe, Sector 141.",
      `Name: ${d.get("name").trim()}`,
      `Done Pilates before: ${d.get("level")}`,
      `Best time: ${d.get("day")}, ${time.toLowerCase()}`,
      "Please tell me the trial fee and the next free slot."
    ].join("\n");
    $("#b-send").href = waLink($("#b-msg").value);
    showForm(false);
    done.querySelector("h2").focus();
  });
  $("#b-back").addEventListener("click", () => showForm(true));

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

  // Open or closed right now, in Noida time. Only shown once the exact shift times are in config.js
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  if (SITE.shifts.length) {
    const now = `${parts.hour}:${parts.minute}`;
    const clock = (t) => { const [h, min] = t.split(":").map(Number); return `${h % 12 || 12}${min ? `:${String(min).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`; };
    const current = SITE.shifts.find(([from, to]) => now >= from && now < to);
    const next = SITE.shifts.find(([from]) => now < from);
    const status = current ? "Open now" : "Closed now";
    const detail = current ? `Until ${clock(current[1])}` : next ? `Opens ${clock(next[0])} today` : `Opens ${clock(SITE.shifts[0][0])} tomorrow`;
    $("[data-open]").textContent = status;
    $("[data-open-sub]").textContent = detail;
    $("[data-status]").textContent = `${status}. ${detail}.`;
    $("[data-hours]").textContent = `Monday to Sunday, ${SITE.shifts.map(([from, to]) => `${clock(from)} to ${clock(to)}`).join(" and ")}`;
    for (const dot of all("[data-dot]")) dot.classList.toggle("open", !!current);
  } else {
    for (const dot of all("[data-dot]")) dot.classList.add("calm");
  }

  const today = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.weekday);
  $(".week").children[today].classList.add("now");
  for (const s of all(".shift div")) s.children[today].classList.add("now");

  // Copy the address, handy for cab and delivery apps
  $("#copy").addEventListener("click", async () => {
    const text = "Pilates d'Luxe, Basement, R Square, SH-53, opposite Blossom County, Sector 141, Noida, Uttar Pradesh 201304";
    // The older method also works inside apps that block the newer one, so try it first
    const box = document.createElement("textarea");
    box.value = text;
    box.readOnly = true;
    box.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(box);
    box.select();
    let copied = document.execCommand("copy");
    box.remove();
    $("#copy").focus({ preventScroll: true });
    if (!copied) copied = await navigator.clipboard?.writeText(text).then(() => true, () => false);
    toast(copied ? "Address copied" : "Could not copy. Press and hold the address instead.");
  });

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

  // Reformer carriage: glides by itself, can be dragged, and the springs pull it back
  const REACH = 92;
  let x = 0, speed = 0, phase = 0, last = 0, frame = 0, seen = false;
  let mode = "idle"; // idle, held, back
  let grab = null;
  const place = () => {
    $("#m-ride").setAttribute("transform", `translate(${x})`);
    $("#m-springs").setAttribute("transform", `scale(${1 + x / 176} 1)`);
    $("#m-rope").setAttribute("d", `M826 176L${580 + x} 218`);
  };
  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.032);
    last = now;
    if (mode === "back") {
      speed += (-42 * x - 6 * speed) * dt;
      x += speed * dt;
      if (x < 0) { x = 0; speed *= -0.25; }
      if (x < 0.4 && Math.abs(speed) < 4) { mode = "idle"; x = phase = speed = 0; }
    } else if (mode === "idle" && !calm) {
      phase += dt * Math.PI / 4;
      x = 40 * (1 - Math.cos(phase));
    }
    place();
    frame = seen && !(calm && mode === "idle") ? requestAnimationFrame(tick) : 0;
  };
  const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); }).observe(machine);
  $("#m-ride").addEventListener("pointerdown", (e) => {
    if (e.button) return;
    // Unwind the resistance curve so the carriage does not jump when grabbed
    grab = { from: e.clientX, pull: -REACH * Math.log(1 - Math.min(x, REACH - 1) / REACH), unit: 1000 / machine.getBoundingClientRect().width };
    mode = "held";
    machine.setPointerCapture(e.pointerId);
    machine.classList.add("held");
    run();
  });
  machine.addEventListener("pointermove", (e) => {
    if (!grab) return;
    const pull = Math.max(0, grab.pull + (e.clientX - grab.from) * grab.unit);
    x = REACH * (1 - Math.exp(-pull / REACH));
  });
  const release = () => {
    if (!grab) return;
    grab = null;
    mode = "back";
    speed = 0;
    if (calm) x = 0;
    machine.classList.remove("held");
    run();
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) machine.addEventListener(type, release);

  if (!calm) {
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

  // Glass pill in the menu glides to the section being read, or the link under the pointer
  const pill = document.createElement("i");
  pill.className = "pill";
  nav.prepend(pill);
  const slide = (link = nav.querySelector("[aria-current]")) => {
    pill.classList.toggle("on", !!link);
    if (!link) return;
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
  };
  for (const a of nav.querySelectorAll("a")) a.addEventListener("pointerenter", () => slide(a));
  nav.addEventListener("pointerleave", () => slide());
  addEventListener("resize", () => slide());

  // Highlight the section being read
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const link = $(`#nav a[href="#${e.target.id}"]`);
      if (link) e.isIntersecting ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
    }
    if (!nav.matches(":hover")) slide();
  }, { rootMargin: "-45% 0px -54% 0px" });
  for (const s of all("main section[id]")) spy.observe(s);
}
