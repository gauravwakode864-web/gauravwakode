document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("preloader");

    const hidePreloader = () => {
        if (preloader && !preloader.classList.contains("hidden")) {
            preloader.classList.add("hidden");
        }
    };

    window.addEventListener("load", hidePreloader);
    setTimeout(hidePreloader, 1800);

    // ---------------------------------------------------------
    // 1. Subtle Click Audio
    // ---------------------------------------------------------
    let audioCtx = null;
    const playClickSound = () => {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            if (!audioCtx) audioCtx = new AudioContextClass();
            if (audioCtx.state === "suspended") audioCtx.resume();

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(620, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(280, audioCtx.currentTime + 0.045);

            gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.055);
        } catch {
            // Audio playback blocked or unavailable
        }
    };

    // ---------------------------------------------------------
    // 2. Custom Cursor (Desktop Fine Pointer)
    // ---------------------------------------------------------
    const cursorDot = document.querySelector(".cursor-dot");
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (cursorDot && isFinePointer) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let dotX = mouseX;
        let dotY = mouseY;

        document.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        const animateCursor = () => {
            dotX += (mouseX - dotX) * 0.25;
            dotY += (mouseY - dotY) * 0.25;
            cursorDot.style.left = `${dotX}px`;
            cursorDot.style.top = `${dotY}px`;
            requestAnimationFrame(animateCursor);
        };
        requestAnimationFrame(animateCursor);

        const hoverTargets = document.querySelectorAll(
            "a, button, .social-icon, .skill-card, .cta-button, .submit-button, .project-banner"
        );
        hoverTargets.forEach((el) => {
            el.addEventListener("mouseenter", () => cursorDot.classList.add("cursor-hover"));
            el.addEventListener("mouseleave", () => cursorDot.classList.remove("cursor-hover"));
        });
    }

    // ---------------------------------------------------------
    // 3. Gold-Dust Particle Canvas in Hero
    // ---------------------------------------------------------
    const canvas = document.getElementById("particleCanvas");
    const heroSection = document.getElementById("hero");

    if (canvas && heroSection && window.innerWidth > 768) {
        const ctx = canvas.getContext("2d");
        let particles = [];
        let animationFrameId = null;
        let isCanvasActive = true;
        const mouse = { x: null, y: null };

        const resizeCanvas = () => {
            canvas.width = heroSection.offsetWidth;
            canvas.height = heroSection.offsetHeight;
        };

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        heroSection.addEventListener("mousemove", (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });

        heroSection.addEventListener("mouseleave", () => {
            mouse.x = null;
            mouse.y = null;
        });

        class GoldParticle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.45;
                this.vy = (Math.random() - 0.5) * 0.45;
                this.size = Math.random() * 2 + 1;
                this.alpha = Math.random() * 0.5 + 0.25;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 0 && dist < 150) {
                        const force = (150 - dist) / 150;
                        this.x += (dx / dist) * force * 0.65;
                        this.y += (dy / dist) * force * 0.65;
                    }
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 175, 55, ${this.alpha})`;
                ctx.fill();
            }
        }

        const initParticles = () => {
            particles = [];
            for (let i = 0; i < 50; i++) {
                particles.push(new GoldParticle());
            }
        };

        const renderParticles = () => {
            if (!isCanvasActive) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < particles.length; i++) {
                const p1 = particles[i];
                p1.update();
                p1.draw();

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                    if (dist < 100) {
                        const lineAlpha = (1 - dist / 100) * 0.22;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(212, 175, 55, ${lineAlpha})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }
            }

            animationFrameId = requestAnimationFrame(renderParticles);
        };

        initParticles();
        renderParticles();

        const heroObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    isCanvasActive = entry.isIntersecting;
                    if (isCanvasActive && !animationFrameId) {
                        renderParticles();
                    } else if (!isCanvasActive && animationFrameId) {
                        cancelAnimationFrame(animationFrameId);
                        animationFrameId = null;
                    }
                });
            },
            { threshold: 0.05 }
        );
        heroObserver.observe(heroSection);
    }

    // ---------------------------------------------------------
    // 4. Typewriter Effect
    // ---------------------------------------------------------
    const typewriterEl = document.getElementById("typewriterText");
    if (typewriterEl) {
        const phrases = [
            "Aspiring Software Engineer.",
            "Building Full-Stack & AI Systems.",
            "Python · C++ · React · PostgreSQL · AWS."
        ];
        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;

        const typeTick = () => {
            const current = phrases[phraseIdx];
            if (isDeleting) {
                charIdx--;
                typewriterEl.textContent = current.slice(0, charIdx);
            } else {
                charIdx++;
                typewriterEl.textContent = current.slice(0, charIdx);
            }

            let delay = isDeleting ? 40 : 75;
            if (!isDeleting && charIdx === current.length) {
                delay = 1800;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                delay = 350;
            }
            setTimeout(typeTick, delay);
        };

        typeTick();
    }

    // ---------------------------------------------------------
    // 5. Mobile Navbar Toggle & Active Section Observer
    // ---------------------------------------------------------
    const navToggle = document.getElementById("navToggle");
    const navLinks = document.getElementById("navLinks");
    const navItems = document.querySelectorAll(".nav-links a");

    if (navToggle && navLinks) {
        navToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navItems.forEach((link) => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("open");
                navToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    const sections = document.querySelectorAll("section[id]");
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    navItems.forEach((link) => {
                        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
                    });
                }
            });
        },
        { rootMargin: "-40% 0px -45% 0px" }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));

    // ---------------------------------------------------------
    // 6. Magnetic Elements & Button Ripple + Click Sound
    // ---------------------------------------------------------
    if (isFinePointer) {
        const magneticEls = document.querySelectorAll(".cta-button, .social-icon, .nav-links a");
        magneticEls.forEach((el) => {
            el.addEventListener("mousemove", (e) => {
                const rect = el.getBoundingClientRect();
                const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.12;
                const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.12;
                el.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            });

            el.addEventListener("mouseleave", () => {
                el.style.transform = "";
            });
        });
    }

    const actionButtons = document.querySelectorAll(".cta-button, .submit-button");
    actionButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            playClickSound();
            const rect = btn.getBoundingClientRect();
            const ripple = document.createElement("span");
            const size = Math.max(rect.width, rect.height);
            ripple.className = "ripple-effect";
            ripple.style.width = `${size}px`;
            ripple.style.height = `${size}px`;
            ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
            ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
            btn.appendChild(ripple);
            setTimeout(() => ripple.remove(), 650);
        });
    });

    // ---------------------------------------------------------
    // 7. Project Card Staggered Tags on Hover
    // ---------------------------------------------------------
    document.querySelectorAll(".project-card").forEach((card) => {
        const tags = card.querySelectorAll(".tag");
        card.addEventListener("mouseenter", () => {
            tags.forEach((tag, idx) => {
                tag.style.animationDelay = `${idx * 40}ms`;
                tag.classList.remove("tag-stagger");
                void tag.offsetWidth;
                tag.classList.add("tag-stagger");
            });
        });
    });

    // ---------------------------------------------------------
    // 8. VanillaTilt 3D Skill Cards
    // ---------------------------------------------------------
    if (typeof VanillaTilt !== "undefined" && isFinePointer) {
        VanillaTilt.init(document.querySelectorAll(".skill-card"), {
            max: 25,
            speed: 400,
            glare: true,
            "max-glare": 0.2,
            scale: 1.05
        });
    }

    // ---------------------------------------------------------
    // 9. GSAP Animations & Smooth Scroll
    // ---------------------------------------------------------
    if (typeof gsap !== "undefined") {
        if (typeof ScrollTrigger !== "undefined" && typeof ScrollToPlugin !== "undefined") {
            gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
        } else if (typeof ScrollTrigger !== "undefined") {
            gsap.registerPlugin(ScrollTrigger);
        }

        // Smooth inertia anchor scrolling
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener("click", (e) => {
                const targetId = anchor.getAttribute("href");
                if (!targetId || targetId === "#") return;
                const targetEl = document.querySelector(targetId);
                if (!targetEl) return;

                if (typeof ScrollToPlugin !== "undefined") {
                    e.preventDefault();
                    gsap.to(window, {
                        duration: 1,
                        scrollTo: { y: targetEl, offsetY: 20 },
                        ease: "power3.inOut"
                    });
                }
            });
        });

        // Hero fade-out on scroll
        if (typeof ScrollTrigger !== "undefined") {
            gsap.to(".hero-content", {
                opacity: 0.3,
                y: -100,
                ease: "none",
                scrollTrigger: {
                    trigger: "#hero",
                    start: "top top",
                    end: "bottom top",
                    scrub: true
                }
            });

            // Scroll reveal for cards & sections
            const revealGroups = [
                ".about-grid",
                ".skill-card",
                ".project-card",
                ".timeline-item",
                ".achievement-card",
                ".contact-card"
            ];

            revealGroups.forEach((selector) => {
                gsap.utils.toArray(selector).forEach((el, index) => {
                    gsap.from(el, {
                        opacity: 0,
                        y: 36,
                        duration: 0.75,
                        delay: (index % 3) * 0.08,
                        ease: "power2.out",
                        clearProps: "transform,opacity",
                        scrollTrigger: {
                            trigger: el,
                            start: "top 88%",
                            once: true
                        }
                    });
                });
            });
        }
    }

    // ---------------------------------------------------------
    // 10. Contact Form Validation & Mailto Submission
    // ---------------------------------------------------------
    const contactForm = document.getElementById("contactForm");
    const formSuccess = document.getElementById("formSuccess");

    if (contactForm && formSuccess) {
        const nameInput = document.getElementById("contactName");
        const emailInput = document.getElementById("contactEmail");
        const messageInput = document.getElementById("contactMessage");

        const setError = (input) => {
            const group = input.closest(".form-group");
            if (!group) return;
            group.classList.add("has-error", "shake-error");
            setTimeout(() => group.classList.remove("shake-error"), 450);
        };

        const clearError = (input) => {
            const group = input.closest(".form-group");
            if (group) group.classList.remove("has-error");
        };

        [nameInput, emailInput, messageInput].forEach((input) => {
            input.addEventListener("input", () => clearError(input));
        });

        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            playClickSound();

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const message = messageInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            let valid = true;
            if (name.length < 2) {
                setError(nameInput);
                valid = false;
            }
            if (!emailRegex.test(email)) {
                setError(emailInput);
                valid = false;
            }
            if (message.length < 10) {
                setError(messageInput);
                valid = false;
            }

            if (!valid) return;

            const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
            const mailtoUrl = `mailto:gauravwakode864@gmail.com?subject=${subject}&body=${body}`;

            try {
                const iframe = document.createElement("iframe");
                iframe.style.display = "none";
                iframe.src = mailtoUrl;
                document.body.appendChild(iframe);
                setTimeout(() => iframe.remove(), 1000);
            } catch {
                window.location.href = mailtoUrl;
            }

            contactForm.style.display = "none";
            formSuccess.classList.add("visible");

            setTimeout(() => {
                contactForm.reset();
                formSuccess.classList.remove("visible");
                contactForm.style.display = "block";
            }, 4000);
        });
    }
});
