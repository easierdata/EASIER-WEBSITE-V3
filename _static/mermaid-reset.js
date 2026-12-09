document.addEventListener("DOMContentLoaded", () => {
    function addResetButtons() {
        document.querySelectorAll(".mermaid-container, .mermaid-container-fullscreen").forEach((container) => {
            if (!container.querySelector(".mermaid svg") || container.querySelector(".mermaid-reset-zoom")) {
                return;
            }

            const button = document.createElement("button");
            button.type = "button";
            button.className = "mermaid-reset-zoom";
            button.title = "Reset zoom";
            button.setAttribute("aria-label", "Reset zoom");
            button.textContent = "⌂";
            button.addEventListener("click", () => {
                const svg = container.querySelector(".mermaid svg");
                if (!svg) {
                    return;
                }

                const reset = d3.zoom().on("zoom", (event) => {
                    d3.select(svg).selectAll("g.wrapper").attr("transform", event.transform);
                });
                d3.select(svg).call(reset.transform, d3.zoomIdentity);
            });
            container.appendChild(button);
        });
    }

    const observer = new MutationObserver(addResetButtons);
    observer.observe(document.body, { childList: true, subtree: true });
    addResetButtons();
});
