import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import VanillaTilt from "vanilla-tilt";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const CONFIG = {
    birthdayName: "Sneha",
    fromName: "Narendra",
    avatarUrl:
      "https://images.unsplash.com/photo-1511367461989-f85a21fda167?q=80&w=800&auto=format&fit=crop",
    heroUrl:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1400&auto=format&fit=crop",
    galleryImages: [
      { url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1200&auto=format&fit=crop", caption: "Beautiful Memories ✨" },
      { url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1200&auto=format&fit=crop", caption: "Happy Times Together 😊" },
      { url: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=1200&auto=format&fit=crop", caption: "Celebration Mode ON! 🎉" },
      { url: "https://images.unsplash.com/photo-1492684223066-e9423ee5ff30?q=80&w=1200&auto=format&fit=crop", caption: "Cake & Candles 🎂" },
      { url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=1200&auto=format&fit=crop", caption: "Party Time! 🥳" },
      { url: "https://images.unsplash.com/photo-1531058020387-3be344556be6?q=80&w=1200&auto=format&fit=crop", caption: "Special Moments 💖" }
    ],
    message: `You bring happiness wherever you go. Happy Birthday!\n\nWishing you a day filled with love and laughter.\n\nWith love,\nNarendra`
  };

  /* ---------- state & refs ---------- */
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [celebrationCount, setCelebrationCount] = useState(0);
  const [currentTab, setCurrentTab] = useState("message");
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState("");
  const [typewriterText, setTypewriterText] = useState("");

  const audioRef = useRef(null);
  const fireworksCanvasRef = useRef(null);
  const loadingFallbackRef = useRef(null);
  const heroPolaroidRef = useRef(null);
  const galleryRef = useRef(null);

  /* ---------- boot & loading ---------- */
  useEffect(() => {
    let progress = 0;
    const id = setInterval(() => {
      progress += Math.random() * 25;
      if (progress >= 100) {
        clearInterval(id);
        setTimeout(() => {
          setIsLoaded(true);
          setCelebrationCount((c) => c + 1);
        }, 350);
      }
    }, 120);

    loadingFallbackRef.current = setTimeout(() => {
      if (!isLoaded) setIsLoaded(true);
    }, 8000);

    return () => {
      clearInterval(id);
      clearTimeout(loadingFallbackRef.current);
    };
  }, []);

  /* ========== GSAP intro & scroll animations ========== */
  useEffect(() => {
    if (!isLoaded) return;

    const intro = gsap.timeline();
    intro.from(".card", { y: 30, opacity: 0, duration: 0.8, ease: "power3.out" });
    intro.from(".avatar-polaroid", { rotation: -6, y: -8, duration: 0.8 }, "-=0.5");
    intro.from(".hero-polaroid", { scale: 0.98, rotation: 4, duration: 0.9, ease: "elastic.out(1,0.6)" }, "-=0.6");

    // Gallery stagger on scroll
    if (galleryRef.current) {
      gsap.from(".thumb-polaroid", {
        scrollTrigger: {
          trigger: galleryRef.current,
          start: "top 85%",
        },
        y: 20,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: "power2.out",
      });
    }

    // subtle floating animation for balloons & sparkles
    gsap.utils.toArray(".balloon").forEach((el, i) => {
      gsap.to(el, {
        y: -120 - Math.random() * 220,
        x: `${(Math.random() - 0.5) * 40}px`,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        duration: 14 + Math.random() * 8,
        delay: i * 0.5,
      });
    });

    return () => {
      // cleanup ScrollTrigger instances created by gsap
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [isLoaded]);

  /* ========== VanillaTilt for polaroids (3D tilt) ========== */
  useEffect(() => {
    // main hero tilt
    if (heroPolaroidRef.current) {
      VanillaTilt.init(heroPolaroidRef.current, {
        max: 10,
        speed: 500,
        glare: true,
        "max-glare": 0.12,
      });
    }

    // apply to gallery when available
    const nodes = document.querySelectorAll(".thumb-polaroid");
    if (nodes.length) {
      VanillaTilt.init(nodes, { max: 8, speed: 450, glare: false });
    }

    return () => {
      // destroy tilt instances (VanillaTilt exposes init but not a public destroy collection; we remove manually)
      document.querySelectorAll(".thumb-polaroid").forEach((n) => n.vanillaTilt && n.vanillaTilt.destroy && n.vanillaTilt.destroy());
      if (heroPolaroidRef.current && heroPolaroidRef.current.vanillaTilt && heroPolaroidRef.current.vanillaTilt.destroy) {
        heroPolaroidRef.current.vanillaTilt.destroy();
      }
    };
  }, [isLoaded]);

  /* ========== mouse parallax for hero using GSAP for smoothing ========== */
  useEffect(() => {
    const el = heroPolaroidRef.current;
    if (!el) return;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      gsap.to(el, { rotationY: -x * 10, rotationX: y * 8, duration: 0.4, ease: "power3.out", transformPerspective: 1000, transformOrigin: "center" });
    };
    const onLeave = () => gsap.to(el, { rotationY: 0, rotationX: 0, duration: 0.6, ease: "power3.out" });

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [isLoaded]);

  /* ---------- typewriter ---------- */
  const runTypewriter = (text, speed = 34) => {
    setTypewriterText("");
    let i = 0;
    const tick = () => {
      if (i <= text.length) {
        setTypewriterText(text.slice(0, i));
        i++;
        setTimeout(tick, speed);
      }
    };
    tick();
  };

  /* ---------- audio ---------- */
  const toggleMusic = async () => {
    if (!audioRef.current) return;
    try {
      if (isPlayingMusic) audioRef.current.pause();
      else await audioRef.current.play();
      setIsPlayingMusic((p) => !p);
    } catch (e) {
      console.warn("audio error", e);
    }
  };

  /* ---------- toast ---------- */
  const showToast = (msg) => {
    const el = document.createElement("div");
    el.textContent = msg;
    el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;right:1rem;bottom:1rem;background:rgba(17,24,39,0.85);color:white;padding:10px 14px;border-radius:8px;z-index:2000";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  };

  /* ---------- confetti (uses GSAP to stagger) ---------- */
  const runConfetti = (count = 100) => {
    // create container
    const root = document.createElement("div");
    root.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:1400";
    document.body.appendChild(root);
    const colors = ["#ff7ac4", "#ffd86f", "#7b5cff", "#3be8b0", "#fff"];
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      const w = 6 + Math.random() * 18;
      el.style.width = `${w}px`;
      el.style.height = `${w * 1.2}px`;
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.position = "absolute";
      el.style.left = `${Math.random() * 100}%`;
      el.style.top = "-6vh";
      el.style.borderRadius = Math.random() > 0.5 ? "50%" : "4px";
      el.style.opacity = "0.95";
      el.style.transform = `rotate(${Math.random() * 360}deg)`;
      el.style.boxShadow = "0 4px 8px rgba(0,0,0,0.12)";
      root.appendChild(el);
      nodes.push(el);
    }

    // animate with GSAP stagger (smoother)
    gsap.to(nodes, {
      duration: () => 2 + Math.random() * 1.6,
      top: () => `${110 + Math.random() * 40}vh`,
      x: () => (Math.random() * 220 - 110),
      rotation: () => Math.random() * 1440,
      ease: "power3.out",
      stagger: 0.01,
      onComplete: () => root.remove(),
    });

    setCelebrationCount((c) => c + 1);
    showToast("Confetti!");
  };

  /* ---------- fireworks canvas (same approach, create function on ref) ---------- */
  useEffect(() => {
    const canvas = fireworksCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let particles = [];
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    let raf;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);   // FULL CLEAR

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= p.friction;
        p.vy *= p.friction;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life > 0) {
          ctx.globalAlpha = p.life;

          // main particle
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          // glow (reduced)
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.4, 0, Math.PI * 2);
          ctx.globalAlpha = p.life * 0.25;
          ctx.fillStyle = p.color;
          ctx.fill();
        } else {
          particles.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    };

    loop();

    const createFirework = (x, y, color = null) => {
      const colors = color ? [color] : ["#ff7ac4", "#ffd86f", "#7b5cff", "#3be8b0", "#ff6b6b"];
      const explosionColor = colors[Math.floor(Math.random() * colors.length)];
      const particleCount = 50 + Math.floor(Math.random() * 60);
      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 10;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const life = 1;
        const decay = 0.015 + Math.random() * 0.02;
        const size = 2 + Math.random() * 4;
        particles.push({ x, y, vx, vy, color: explosionColor, life, decay, size, gravity: 0.05, friction: 0.97 });
      }
      setCelebrationCount((c) => c + 1);
      showToast("Fireworks!");
    };

    // attach helper onto canvas DOM node
    canvas.createFirework = createFirework;

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /* ---------- actions ---------- */
  const openSurprise = () => {
    if (!isLoaded) return;
    runTypewriter(CONFIG.message);
    // use GSAP to orchestrate confetti & fireworks for punch
    gsap.delayedCall(0.8, () => runConfetti(140));
    gsap.delayedCall(1.15, () => {
      const canvas = fireworksCanvasRef.current;
      if (canvas && typeof canvas.createFirework === "function") {
        // multiple bursts, staggered
        canvas.createFirework(window.innerWidth * 0.3, window.innerHeight * 0.35);
        canvas.createFirework(window.innerWidth * 0.5, window.innerHeight * 0.3);
        canvas.createFirework(window.innerWidth * 0.65, window.innerHeight * 0.4);
      }
    });
    gsap.delayedCall(1.6, () => showToast("Surprise opened!"));
  };

  const openLightbox = (src) => {
    setLightboxSrc(src);
    setIsLightboxOpen(true);
    document.body.style.overflow = "hidden";
  };
  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setLightboxSrc("");
    document.body.style.overflow = "";
  };

  // keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "v" || e.key === "V") {
        const video = document.getElementById("bgVideoReact");
        if (!video) return;
        if (video.paused) { video.play().catch(() => { }); showToast("Video playing"); }
        else { video.pause(); showToast("Video paused"); }
      }
      if (e.key === "o" || e.key === "O") openSurprise();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isLoaded]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e2a] to-[#05081c] text-white relative overflow-hidden">
      {/* Video background */}
      <div className="fixed inset-0 -z-10 opacity-30">
        <video id="bgVideoReact" className="w-full h-full object-cover" autoPlay muted loop playsInline>
          <source src="https://assets.mixkit.co/videos/preview/mixkit-colorful-confetti-falling-down-on-a-dark-background-39714-large.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/20 -z-10" />
      </div>

      {/* fireworks canvas */}
      <canvas ref={fireworksCanvasRef} className="fixed inset-0 pointer-events-none z-40" />

      {/* Loading overlay */}
      {!isLoaded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0e2a]" role="status" aria-live="polite">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-t-pink-400 border-white/10" />
          <div className="ml-4 text-gray-300">LOADING BIRTHDAY SURPRISE...</div>
        </div>
      )}

      <div className={`container mx-auto px-6 py-12 transition-all duration-500 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
        <div className="card max-w-6xl mx-auto bg-white/6 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/5">
          <div className="flex items-start gap-6 flex-wrap">
            <div className="w-28 shrink-0">
              <div className="avatar-polaroid bg-white rounded-lg p-3 transform -rotate-6 shadow-lg">
                <img src={CONFIG.avatarUrl} alt="avatar" className="w-36 h-36 object-cover rounded-md" />
                <div className="text-center text-sm font-bold text-slate-800 mt-2">The Birthday Star ✨</div>
              </div>
            </div>

            <div className="flex-1 min-w-[220px]">
              <h1 style={{ fontFamily: "'Roboto Slab', serif" }} className="text-3xl leading-tight">
                Happy Birthday,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-yellow-300">
                  {CONFIG.birthdayName}
                </span>
                ! 🎉
              </h1>
              <p className="text-slate-300 mt-2">An interactive polaroid celebration with video backdrop — open the surprise for messages & fireworks.</p>

              <div className="flex gap-3 mt-4">
                <div className="bg-white/6 px-3 py-2 rounded-md text-center">
                  <div className="font-bold text-xl">{CONFIG.galleryImages.length}</div>
                  <div className="text-xs text-slate-300">Photos</div>
                </div>
                <div className="bg-white/6 px-3 py-2 rounded-md text-center">
                  <div className="font-bold text-xl">{CONFIG.galleryImages.length + 2}</div>
                  <div className="text-xs text-slate-300">Memories</div>
                </div>
                <div className="bg-white/6 px-3 py-2 rounded-md text-center">
                  <div className="font-bold text-xl">{celebrationCount}</div>
                  <div className="text-xs text-slate-300">Celebrations</div>
                </div>
              </div>
            </div>

            <div className="ml-auto flex gap-3">
              <button onClick={openSurprise} className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-400 to-violet-500 shadow-md">Open Surprise</button>
              <button onClick={toggleMusic} className="px-4 py-2 rounded-full bg-white/6">{isPlayingMusic ? "Pause Music" : "Play Music"}</button>
            </div>
          </div>

          {/* Content grid */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="flex items-center justify-center">
              <div ref={heroPolaroidRef} className="hero-polaroid bg-white p-4 rounded-lg shadow-2xl transform rotate-3">
                <img src={CONFIG.heroUrl} alt="hero" className="w-[360px] h-[320px] object-cover rounded-md" />
                <div className="text-center font-bold text-slate-800 mt-3">Make a Wish & Blow the Candles! 🕯️</div>
              </div>
            </div>

            <div>
              <div className="flex gap-2 bg-white/5 p-1 rounded-md">
                <button className={`flex-1 py-2 rounded-md ${currentTab === "message" ? "bg-white/10" : ""}`} onClick={() => setCurrentTab("message")}>Personal Message</button>
                <button className={`flex-1 py-2 rounded-md ${currentTab === "gallery" ? "bg-white/10" : ""}`} onClick={() => setCurrentTab("gallery")}>Photo Gallery</button>
                <button className={`flex-1 py-2 rounded-md ${currentTab === "wishes" ? "bg-white/10" : ""}`} onClick={() => setCurrentTab("wishes")}>Birthday Wishes</button>
              </div>

              <div className="mt-4">
                {currentTab === "message" && (
                  <div>
                    <div className="bg-white/4 p-4 rounded-md min-h-[180px]">
                      <div className="text-white/90" dangerouslySetInnerHTML={{ __html: typewriterText.replace(/\n/g, "<br/>") }} />
                      <div className="mt-3 flex gap-2">
                        <button className="px-3 py-2 rounded-md bg-pink-400 text-white" onClick={() => runConfetti(80)}>Confetti</button>
                        <button className="px-3 py-2 rounded-md bg-yellow-300 text-black" onClick={() => { const c = fireworksCanvasRef.current; if (c && typeof c.createFirework === "function") c.createFirework(window.innerWidth / 2, window.innerHeight / 3); }}>Fireworks</button>
                        <button className="px-3 py-2 rounded-md bg-white/10" onClick={() => { showToast("Love sent!"); setCelebrationCount((c) => c + 1); }}>Send Love</button>
                      </div>
                    </div>
                  </div>
                )}

                {currentTab === "gallery" && (
                  <div ref={galleryRef} className="grid grid-cols-3 gap-3 mt-2">
                    {CONFIG.galleryImages.map((g, idx) => (
                      <div key={idx} className="thumb-polaroid bg-white rounded-md overflow-hidden cursor-pointer" onClick={() => openLightbox(g.url)}>
                        <img src={g.url} alt={g.caption} className="w-full h-24 object-cover" />
                        <div className="p-2 text-sm font-bold text-slate-800">{g.caption}</div>
                      </div>
                    ))}
                  </div>
                )}

                {currentTab === "wishes" && (
                  <div className="bg-white/4 p-4 rounded-md">
                    <h3 className="text-yellow-300 font-bold">Birthday Wishes for You!</h3>
                    <ul className="mt-2 list-disc list-inside text-slate-200">
                      <li>May your day be filled with joy and laughter!</li>
                      <li>Wishing you success in all your endeavors!</li>
                      <li>May all your dreams and wishes come true!</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {isLightboxOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={closeLightbox}>
          <img src={lightboxSrc} alt="lightbox" className="max-h-[80vh] max-w-[90vw] rounded-md shadow-2xl" />
        </div>
      )}

      <audio
        ref={audioRef}
        src="./assets/birthday-music.mp3"
        loop
        preload="auto"
      />

    </div>
  );
}
