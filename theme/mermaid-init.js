(function () {
  async function loadMermaid() {
    if (window.mermaid) {
      return window.mermaid;
    }
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js";
      script.onload = function () {
        resolve(window.mermaid);
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var blocks = Array.from(document.querySelectorAll("pre code.language-mermaid"));
    if (!blocks.length) {
      return;
    }

    var mermaid = await loadMermaid();
    mermaid.initialize({
      startOnLoad: false,
      theme: "neutral",
      securityLevel: "loose",
    });

    blocks.forEach(function (code, index) {
      var pre = code.parentElement;
      var div = document.createElement("div");
      div.className = "mermaid";
      div.id = "mermaid-" + index;
      div.textContent = code.textContent;
      pre.replaceWith(div);
    });

    await mermaid.run({
      querySelector: ".mermaid",
    });
  });
})();

