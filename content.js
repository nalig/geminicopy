// --- Copy to clipboard ---
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => showFeedback("Copied!"))
        .catch(() => showFeedback("Copy failed", true));
}

// --- Small feedback popup ---
function showFeedback(msg, error = false) {
    const el = document.createElement("div");
    el.className = "gemini-copy-feedback";
    el.textContent = msg;
    if (error) el.style.background = "#e74c3c";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1500);
}

// --- Extract TeX from any math wrapper ---
function extractLatex(el) {
    const wrap = el.closest("[data-math]");
    if (wrap?.dataset.math) return wrap.dataset.math.trim();

    const ann = el.querySelector('annotation[encoding="application/x-tex"]');
    if (ann) return ann.textContent.trim();

    const script = el.querySelector('script[type="math/tex"]');
    if (script) return script.textContent.trim();

    const katexAnn = el.querySelector('.katex-mathml annotation[encoding="application/x-tex"]');
    if (katexAnn) return katexAnn.textContent.trim();

    for (const n of el.childNodes) {
        if (n.nodeType === 8 && n.textContent.trim().startsWith("\\")) {
            return n.textContent.trim();
        }
    }

    return "";
}

// --- Bind click to math wrapper ONLY ---
function setup(el) {
    if (el.classList.contains("gemini-latex-ready")) return;
    el.classList.add("gemini-latex-ready");

    el.addEventListener("click", e => {
        e.preventDefault();
        const tex = extractLatex(el);
        tex ? copyToClipboard(tex) : showFeedback("No LaTeX", true);
    });
}

// --- Watch for dynamic math ---
const obs = new MutationObserver(muts => {
    muts.forEach(m => {
        m.addedNodes.forEach(n => {
            if (n.nodeType !== 1) return;

            if (n.matches?.(".math-inline, .math-block")) setup(n);

            n.querySelectorAll?.(".math-inline, .math-block")
                .forEach(setup);
        });
    });
});

obs.observe(document.body, { childList: true, subtree: true });

// Initial scan
document.querySelectorAll(".math-inline, .math-block").forEach(setup);

console.log("LaTeX Copy Loaded");
