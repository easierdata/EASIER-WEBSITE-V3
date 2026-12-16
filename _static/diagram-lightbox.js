// Opens figure.post-diagram images in an expanded overlay instead of a new tab.
document.addEventListener("DOMContentLoaded", () => {
    let lastFocus = null;

    function close(overlay) {
        overlay.remove();
        document.body.classList.remove("diagram-lightbox-open");
        document.removeEventListener("keydown", onKey);
        if (lastFocus) {
            lastFocus.focus();
        }
    }

    function onKey(event) {
        const overlay = document.querySelector(".diagram-lightbox");
        if (overlay && event.key === "Escape") {
            close(overlay);
        }
    }

    function open(img) {
        lastFocus = document.activeElement;
        const overlay = document.createElement("div");
        overlay.className = "diagram-lightbox";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Expanded diagram");

        const big = document.createElement("img");
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "diagram-lightbox-close";
        button.setAttribute("aria-label", "Close expanded diagram");
        button.textContent = "×";

        overlay.append(big, button);
        overlay.addEventListener("click", () => close(overlay));
        document.body.appendChild(overlay);
        document.body.classList.add("diagram-lightbox-open");
        document.addEventListener("keydown", onKey);
        requestAnimationFrame(() => overlay.classList.add("is-open"));
        button.focus();
    }

    document.querySelectorAll("figure.post-diagram a").forEach((link) => {
        const img = link.querySelector("img");
        if (!img) {
            return;
        }
        link.addEventListener("click", (event) => {
            event.preventDefault();
            open(img);
        });
    });
});
