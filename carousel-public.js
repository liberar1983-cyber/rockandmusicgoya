(function () {
  "use strict";

  async function loadPublicCarousel() {
    try {
      const sb = window.RMG_SUPABASE;
      const track = document.querySelector(".rm-carousel-track");
      const viewport = document.querySelector("#rm-carousel-viewport");
      const dots = document.querySelector(".rm-carousel-dots");
      const prev = document.querySelector(".rm-carousel-arrow.prev");
      const next = document.querySelector(".rm-carousel-arrow.next");

      if (!sb || !track || !viewport) {
        console.warn("CARRUSEL: elementos no disponibles");
        return;
      }

      const { data, error } = await sb
        .from("carousel_items")
        .select("slot,title,image_url,link,description,active")
        .eq("active", true)
        .order("slot", { ascending: true });

      if (error) {
        console.error("CARRUSEL SUPABASE:", error);
        return;
      }

      track.innerHTML = "";

      data.forEach(function (r) {
        if (!r.image_url) return;

        const card = document.createElement("a");
        card.className = "rm-flyer rm-flyer-dynamic";
        card.href = r.link || "#radio";
        card.setAttribute("aria-label", r.title || "Contenido destacado");

        const img = document.createElement("img");
        img.src = r.image_url;
        img.alt = r.title || "Rock & Music Goya";
        img.setAttribute("loading", "eager");
        img.setAttribute("decoding", "sync");

        card.appendChild(img);
        track.appendChild(card);
      });

      const cards = Array.from(
        track.querySelectorAll(".rm-flyer-dynamic")
      );

      if (!cards.length) {
        console.warn("CARRUSEL: no hay imágenes");
        return;
      }

      let index = 0;
      let scrollTimer = null;

      if (dots) {
        dots.innerHTML = "";

        cards.forEach(function (_, i) {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute(
            "aria-label",
            "Ir al flyer " + (i + 1)
          );

          button.addEventListener("click", function () {
            go(i);
          });

          dots.appendChild(button);
        });
      }

      function step() {
        if (!cards[0]) return 0;

        const rect = cards[0].getBoundingClientRect();
        const styles = getComputedStyle(track);
        const gap =
          parseFloat(styles.columnGap || styles.gap || "0") || 0;

        return rect.width + gap;
      }

      function updateDots(i) {
        index = Math.max(0, Math.min(cards.length - 1, i));

        if (dots) {
          Array.from(dots.children).forEach(function (button, j) {
            button.classList.toggle("active", j === index);
          });
        }

        if (prev) {
          prev.style.visibility =
            index > 0 ? "visible" : "hidden";
        }

        if (next) {
          next.style.visibility =
            index < cards.length - 1 ? "visible" : "hidden";
        }
      }

      function go(i) {
        updateDots(i);

        viewport.scrollTo({
          left: index * step(),
          behavior: "smooth"
        });
      }

      /*
       * IMPORTANTE:
       * Detecta cuando el usuario desliza manualmente
       * el carrusel con el dedo y actualiza el punto.
       */
      viewport.addEventListener(
        "scroll",
        function () {
          clearTimeout(scrollTimer);

          scrollTimer = setTimeout(function () {
            const s = step();

            if (!s) return;

            const newIndex = Math.round(
              viewport.scrollLeft / s
            );

            updateDots(newIndex);
          }, 40);
        },
        { passive: true }
      );

      if (prev) {
        prev.onclick = function () {
          go(index - 1);
        };
      }

      if (next) {
        next.onclick = function () {
          go(index + 1);
        };
      }

      cards.forEach(function (card, i) {
        const img = card.querySelector("img");

        if (img) {
          img.addEventListener("load", function () {
            console.log(
              "CARRUSEL IMG OK:",
              i + 1,
              img.naturalWidth,
              "x",
              img.naturalHeight
            );
          });

          img.addEventListener("error", function () {
            console.error(
              "CARRUSEL IMG ERROR:",
              img.src
            );
          });
        }
      });

      requestAnimationFrame(function () {
        updateDots(0);
        viewport.scrollLeft = 0;
      });

      console.log(
        "CARRUSEL OK - CARDS:",
        cards.length
      );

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

      if (start() || tries >= 100) {
        clearInterval(timer);
      }
    }, 100);
  }
})();
