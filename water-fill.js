/* ---------------------------------------------------------------------------
 * Water Fill — vanilla JS booking-form effect (no React, no dependencies)
 *
 * As you fill in booking details, water rises inside the submit button.
 * On submit it fills completely, plays a processing pulse, then settles
 * into a checkmark state. Works on every page that has a .booking-form.
 * ------------------------------------------------------------------------- */

(function () {
  function initWaterFill(form) {
    if (!form) return;
    const btn = form.querySelector('button[type="submit"]');
    if (!btn) return;

    // Give the button a water-fill layer
    btn.classList.add("water-fill-btn");
    if (!btn.querySelector(".water-layer")) {
      const layer = document.createElement("span");
      layer.className = "water-layer";
      btn.insertAdjacentElement("afterbegin", layer);
      // Wrap existing button text so it stays on top
      const text = document.createElement("span");
      text.className = "water-label";
      while (btn.childNodes.length > 1) {
        text.appendChild(btn.childNodes[1]);
      }
      btn.appendChild(text);
    }

    const layer = btn.querySelector(".water-layer");
    const label = btn.querySelector(".water-label");
    let level = 0;

    function fieldValue(field) {
      if (!field) return "";
      if (field.type === "checkbox" || field.type === "radio") return field.checked ? field.value : "";
      return field.value.trim();
    }

    function computeLevel() {
      const fields = Array.from(form.querySelectorAll("input, select, textarea"));
      let required = 0;
      let filled = 0;
      fields.forEach((field) => {
        // skip hidden fields and submit buttons
        if (field.type === "hidden" || field.type === "submit") return;
        if (!field.hasAttribute("required")) return;
        required++;
        if (fieldValue(field)) filled++;
      });
      if (required === 0) return 0;
      return Math.min(1, filled / required);
    }

    function update() {
      const next = computeLevel();
      if (next !== level) {
        level = next;
        btn.style.setProperty("--water-fill", level);
        layer.style.transform = `translateY(calc(100% - ${(level * 100).toFixed(2)}%))`;
      }
    }

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("blur", update);
    update();

    // On submit: fill to 100% then processing
    form.addEventListener("submit", (event) => {
      if (!form.checkValidity()) return;
      level = 1;
      btn.style.setProperty("--water-fill", "1");
      layer.style.transform = "translateY(0)";
      btn.classList.add("water-processing");
      if (label) label.textContent = "Processing";
    });

    // Reset when form resets / success hidden
    form.addEventListener("reset", () => {
      level = 0;
      btn.style.setProperty("--water-fill", "0");
      layer.style.transform = `translateY(100%)`;
      btn.classList.remove("water-processing", "water-success");
      if (label) label.textContent = label.dataset.label || "Book";
      update();
    });
  }

  function initAll() {
    document.querySelectorAll(".booking-form").forEach((form) => {
      if (!form.dataset.waterFillInit) {
        form.dataset.waterFillInit = "1";
        initWaterFill(form);

        // Remember original button text
        const btn = form.querySelector('button[type="submit"]');
        const label = btn?.querySelector(".water-label");
        if (label && !label.dataset.label) {
          label.dataset.label = label.textContent || "Book";
        }

        // Hook into existing success state: if page shows .booking-success, mark button success
        const success = form.querySelector(".booking-success") || document.getElementById("booking-success") || document.getElementById("booking-modal-success");
        if (success) {
          const observer = new MutationObserver(() => {
            if (!success.hidden) {
              const b = form.querySelector('button[type="submit"]');
              const l = b?.querySelector(".water-label");
              b?.classList.add("water-success");
              b?.classList.remove("water-processing");
              if (l) l.textContent = "Paid ✓";
            }
          });
          observer.observe(success, { attributes: true, childList: true });
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
