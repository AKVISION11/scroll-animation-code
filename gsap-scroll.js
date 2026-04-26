<style>
  .airco-canvas-wrapper {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }
  .airco-canvas-wrapper canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
  .airco-loading {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    color: #999;
    font-family: -apple-system, sans-serif;
    font-size: 14px;
    transition: opacity 0.4s ease;
    pointer-events: none;
  }
  .airco-loading.hidden {
    opacity: 0;
  }
</style>
<div class="airco-canvas-wrapper">
  <canvas id="aircoCanvas"></canvas>
  <div class="airco-loading" id="aircoLoading">Loading...</div>
</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script>
(function() {
  const FRAME_COUNT = 121;
  const FRAME_URL = (i) => `https://statuesque-gaufre-ec3853.netlify.app/frame_${String(i + 1).padStart(4, "0")}_resultaat.webp`;

  function init() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(init, 100);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const canvas = document.getElementById("aircoCanvas");
    const loading = document.getElementById("aircoLoading");
    const wrapper = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const images = [];
    let loadedCount = 0;
    const frameState = { current: 0 };

    function resizeCanvas() {
      const rect = wrapper.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render(frameState.current);
    }

    // CONTAIN: afbeelding volledig zichtbaar, niet afgesneden
    function render(index) {
      const img = images[Math.round(index)];
      if (!img || !img.complete) return;
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      ctx.clearRect(0, 0, cw, ch);
      const imgRatio = img.width / img.height;
      const canvasRatio = cw / ch;
      let dw, dh, dx, dy;
      if (imgRatio > canvasRatio) {
        dw = cw;
        dh = cw / imgRatio;
        dx = 0;
        dy = (ch - dh) / 2;
      } else {
        dh = ch;
        dw = ch * imgRatio;
        dx = (cw - dw) / 2;
        dy = 0;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function preloadFrames() {
      return new Promise((resolve) => {
        for (let i = 0; i < FRAME_COUNT; i++) {
          const img = new Image();
          img.onload = img.onerror = () => {
            loadedCount++;
            if (i === 0) {
              resizeCanvas();
              render(0);
            }
            if (loadedCount === FRAME_COUNT) resolve();
          };
          img.src = FRAME_URL(i);
          images[i] = img;
        }
      });
    }

    function setupScroll() {
      gsap.to(frameState, {
        current: FRAME_COUNT - 1,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.3,
          onUpdate: () => render(frameState.current),
        },
      });
      ScrollTrigger.refresh();
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    preloadFrames().then(() => {
      loading.classList.add("hidden");
      setupScroll();
      setTimeout(() => loading.remove(), 500);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
</script>
