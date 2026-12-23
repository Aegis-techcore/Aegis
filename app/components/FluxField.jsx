"use client";

import { useEffect, useRef } from "react";

/** Decorative procedural light field. No images, requests or external animation libraries. */
export default function FluxField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let compact = false;

    const paint = (time) => {
      if (!width || !height) return;
      const t = reduced.matches ? 0 : time * 0.00055;
      const cx = width * .51;
      const cy = height * .48;
      const unit = Math.min(width, height);
      context.clearRect(0, 0, width, height);

      // Layered curved tracks, with a bright moving crest rather than a static pattern.
      const gradient = context.createLinearGradient(0, height, width, 0);
      gradient.addColorStop(0, "rgba(116,155,255,0)");
      gradient.addColorStop(.28, "rgba(116,155,255,.25)");
      gradient.addColorStop(.57, "rgba(148,229,247,.58)");
      gradient.addColorStop(.82, "rgba(116,155,255,.2)");
      gradient.addColorStop(1, "rgba(148,229,247,0)");
      context.strokeStyle = gradient;
      const paths = compact ? 11 : 19;
      const points = compact ? 30 : 48;
      for (let lane = 0; lane < paths; lane++) {
        const offset = (lane / (paths - 1) - .5) * unit * .30;
        const phase = lane * .18;
        context.beginPath();
        context.lineWidth = lane % 5 === 0 ? 1.35 : .65;
        for (let point = 0; point <= points; point++) {
          const u = point / points;
          const x = width * (-.08 + u * 1.16);
          const envelope = Math.sin(Math.PI * u);
          const y = cy + unit * .31 * Math.cos(u * Math.PI * 1.14 + t * .45)
            + Math.sin(u * 6.5 + phase + t) * envelope * unit * .10 + offset * (.28 + envelope);
          if (point === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.stroke();
      }

      // Sparse moving particles follow separate elliptical trajectories.
      const particles = compact ? 22 : 38;
      for (let index = 0; index < particles; index++) {
        const angle = index * 2.399963 + t * (.30 + (index % 5) * .075);
        const radius = unit * (.24 + (index % 8) * .048);
        const x = cx + Math.cos(angle) * radius * 1.1;
        const y = cy + Math.sin(angle) * radius * .73;
        const pulse = .38 + .38 * (.5 + .5 * Math.sin(t * 2.5 + index));
        context.fillStyle = `rgba(182,238,255,${pulse})`;
        context.beginPath();
        context.arc(x, y, index % 7 === 0 ? 2 : 1, 0, Math.PI * 2);
        context.fill();
      }
    };

    const animate = (time) => {
      frame = 0;
      if (!visible || document.hidden || reduced.matches) return;
      if (time - last >= (compact ? 42 : 33)) {
        paint(time);
        last = time;
      }
      frame = requestAnimationFrame(animate);
    };
    const sync = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(animate);
      else if (reduced.matches) paint(0);
    };
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));
      compact = width < 400;
      const ratio = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint(performance.now());
    };

    resize();
    const resizer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizer?.observe(canvas);
    if (!resizer) window.addEventListener("resize", resize, { passive: true });

    const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { rootMargin: "20px" }) : null;
    observer?.observe(canvas);

    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      resizer?.disconnect();
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <canvas ref={ref} className="hero-flux-field" aria-hidden="true" />;
}
