(function () {
  "use strict";

  function openFlyerModal(r) {
    let modal = document.getElementById("rmg-flyer-lightbox");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "rmg-flyer-lightbox";
      modal.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.9);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;gap:14px;";
      modal.innerHTML = `
        <button type="button" id="rmg-flyer-close" aria-label="Cerrar" style="position:absolute;top:16px;right:20px;background:#f5c518;color:#000;border:none;border-radius:50%;width:40px;height:40px;font-size:24px;font-weight:bold;cursor:pointer;">\u00D7</button>
        <img id="rmg-flyer-img" src="" alt="" style="max-width:92vw;max-height:76vh;object-fit:contain;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,0.8);">
        <div id="rmg-flyer-caption" style="color:#fff;text-align:center;max-width:600px;font-family:sans-serif;"></div>
        <a id="rmg-flyer-link" href="#" target="_blank" rel="noopener" style="display:none;background:#f5c518;color:#000;padding:10px 20px;border-radius:6px;font-weight:bold;text-decoration:none;">VER M\u00C1S \u2192</a>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", function (e) {
        if (e.target === modal || e.target.id === "rmg-flyer-close") modal.style.display = "none";
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") modal.style.display = "none";
      });
    }
    document.getElementById("rmg-flyer-img").src = r.image_url;
    const cap = document.getElementById("rmg-flyer-caption");
    cap.innerHTML = (r.title ? `<strong style="display:block;font-size:18px;margin-bottom:4px;">${r.title}</strong>` : "") + (r.description ? `<span style="font-size:14px;opacity:0.9;">${r.description}</span>` : "");
    const lnk = document.getElementById("rmg-flyer-link");
    if (r.link && r.link !== "#radio") {
      lnk.href = r.link;
      lnk.style.display = "inline-block";
    } else {
      lnk.style.display = "none";
    }
    modal.style.display = "flex";
  }

  async function loadPublicCarousel() {
    try {
      const sb = window.RMG_SUPABASE;
      const track = document.querySelector(".rm-carousel-track");
      const viewport = document.querySelector("#rm-carousel-viewport");
      const dots = document.querySelector(".rm-carousel-dots");
      const prev = document.querySelector(".rm-carousel-arrow.prev");
      const next = document.querySelector(".rm-carousel-arrow.next");

      if (!sb || !track || !viewport) return;

      const { data, error } = await sb
        .from("carousel_items")
        .select("slot,title,image_url,link,description,active")
        .eq("active", true)
        .order("slot", { ascending: true });

      if (error || !data) return;

      track.innerHTML = "";

      data.forEach(function (r) {
        if (!r.image_url) return;

        const card = document.createElement("a");
        card.className = "rm-flyer rm-flyer-dynamic";
        card.href = r.link || "#";
        card.setAttribute("aria-label", r.title || "Contenido destacado");
        card.addEventListener("click", function (e) {
          e.preventDefault();
          openFlyerModal(r);
        });

        const img = document.createElement("img");
        img.src = r.image_url;
        img.alt = r.title || "Rock & Music Goya";
        img.setAttribute("loading", "eager");
        img.setAttribute("decoding", "sync");

        card.appendChild(img);
        track.appendChild(card);
      });

      const cards = Array.from(track.querySelectorAll(".rm-flyer-dynamic"));
      if (!cards.length) return;

      let index = 0;
      let scrollTimer = null;

      if (dots) {
        dots.innerHTML = "";
        cards.forEach(function (_, i) {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute("aria-label", "Ir al flyer " + (i + 1));
          button.addEventListener("click", function () { go(i); });
          dots.appendChild(button);
        });
      }

      function step() {
        if (!cards[0]) return 0;
        const rect = cards[0].getBoundingClientRect();
        const styles = getComputedStyle(track);
        const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
        return rect.width + gap;
      }

      function updateDots(i) {
        index = Math.max(0, Math.min(cards.length - 1, i));
        if (dots) {
          Array.from(dots.children).forEach(function (button, j) {
            button.classList.toggle("active", j === index);
          });
        }
        if (prev) prev.style.visibility = index > 0 ? "visible" : "hidden";
        if (next) next.style.visibility = index < cards.length - 1 ? "visible" : "hidden";
      }

      function go(i) {
        updateDots(i);
        viewport.scrollTo({ left: index * step(), behavior: "smooth" });
      }

      viewport.addEventListener("scroll", function () {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function () {
          const s = step();
          if (!s) return;
          updateDots(Math.round(viewport.scrollLeft / s));
        }, 40);
      }, { passive: true });

      if (prev) prev.onclick = function () { go(index - 1); };
      if (next) next.onclick = function () { go(index + 1); };

      requestAnimationFrame(function () {
        updateDots(0);
        viewport.scrollLeft = 0;
      });
    } catch (e) {
      console.error("CARRUSEL ERROR:", e);
    }
  }

  function start() {
    if (window.RMG_SUPABASE) {
      loadPublicCarousel();
      return true;
    }
    return false;
  }

  if (!start()) {
    let tries = 0;
    const timer = setInterval(function () {
      tries++;
      if (start() || tries >= 100) clearInterval(timer);
    }, 100);
  }
})();
