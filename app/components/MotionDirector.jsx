"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const clamp = (value) => Math.min(1, Math.max(0, value));

/** Progressive viewport motion. One passive scroll listener, one frame per paint. */
export default function MotionDirector() {
  const pathname = usePathname();
  const progress = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = [...document.querySelectorAll("[data-motion]")];
    const scenes = [...document.querySelectorAll("[data-scroll-scene]")];
    let frame = 0;
    let revealObserver;
    let sceneObserver;
    const activeScenes = new Set();

    const reveal = (element, animate = true) => {
      element.dataset.motionState = animate ? "visible" : "settled";
      revealObserver?.unobserve(element);
    };

    const init = () => {
      revealObserver?.disconnect();
      sceneObserver?.disconnect();
      activeScenes.clear();
      if (reduced.matches || !("IntersectionObserver" in window)) {
        elements.forEach((element) => reveal(element, false));
        scenes.forEach((scene) => {
          scene.dataset.sceneActive = "false";
          scene.style.setProperty("--scene-progress", "0");
          scene.style.setProperty("--hero-scroll", "0");
        });
        return;
      }

      revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) reveal(entry.target);
        }
      }, { rootMargin: "0px 0px -7% 0px", threshold: .12 });

      for (const element of elements) {
        const { top, bottom } = element.getBoundingClientRect();
        // Content passed on reload or anchor navigation should not disappear.
        if (bottom < 0 || element.dataset.motionState === "settled") reveal(element, false);
        else if (top < window.innerHeight * .93) reveal(element);
        else {
          element.dataset.motionState = "pending";
          revealObserver.observe(element);
        }
      }

      sceneObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const scene = entry.target;
          scene.dataset.sceneActive = String(entry.isIntersecting);
          if (entry.isIntersecting) activeScenes.add(scene);
          else activeScenes.delete(scene);
        }
        schedule();
      }, { rootMargin: "100px 0px", threshold: 0 });
      for (const scene of scenes) {
        // Seed first-paint positions before the observer's asynchronous callback.
        const bounds = scene.getBoundingClientRect();
        if (bounds.bottom > -100 && bounds.top < window.innerHeight + 100) activeScenes.add(scene);
        sceneObserver.observe(scene);
      }
    };

    const updateProgress = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const available = document.documentElement.scrollHeight - viewport;
      const ratio = available > 0 ? clamp(window.scrollY / available) : 0;
      progress.current?.style.setProperty("--reading-progress", String(ratio));

      if (reduced.matches) return;
      // Read visible geometry first, then write CSS variables; no repeated layout work.
      const values = [...activeScenes].map((scene) => {
        const { top, height } = scene.getBoundingClientRect();
        return [scene, clamp((viewport - top) / Math.max(1, viewport + height)), clamp(-top / Math.max(1, height))];
      });
      for (const [scene, sceneProgress, heroScroll] of values) {
        scene.style.setProperty("--scene-progress", sceneProgress.toFixed(4));
        scene.style.setProperty("--hero-scroll", heroScroll.toFixed(4));
      }
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    }
    const handleFocus = (event) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest("[data-motion]");
      if (target) reveal(target, false);
    };
    const handlePreference = () => {
      init();
      schedule();
    };

    init();
    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("focusin", handleFocus);
    reduced.addEventListener("change", handlePreference);

    return () => {
      revealObserver?.disconnect();
      sceneObserver?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      elements.forEach((element) => delete element.dataset.motionState);
      scenes.forEach((scene) => {
        delete scene.dataset.sceneActive;
        scene.style.removeProperty("--scene-progress");
        scene.style.removeProperty("--hero-scroll");
      });
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", handleFocus);
      reduced.removeEventListener("change", handlePreference);
    };
  }, [pathname]);

  return <div ref={progress} className="aegis-reading-progress" aria-hidden="true" />;
}
