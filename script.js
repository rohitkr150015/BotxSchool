/* ============================================
   BlackOrangeTalent × School — JavaScript
   Neural Network Animation + Interactions
   ============================================ */

(function () {
    'use strict';

    // ---- Configuration ----
    const CONFIG = {
        particleCount: 80,
        connectionDistance: 150,
        particleSpeed: 0.4,
        mouseInfluence: 80,
        colors: {
            particle: '#FF6A00',
            particleDim: 'rgba(255, 106, 0, 0.3)',
            connection: 'rgba(255, 106, 0, 0.08)',
            connectionActive: 'rgba(255, 106, 0, 0.2)',
        }
    };

    // ---- Neural Network Canvas ----
    const canvas = document.getElementById('neuralCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: -1000, y: -1000 };
    let animationFrame;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight * 3; // Cover more scroll area
    }

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * CONFIG.particleSpeed;
            this.vy = (Math.random() - 0.5) * CONFIG.particleSpeed;
            this.radius = Math.random() * 2 + 0.5;
            this.opacity = Math.random() * 0.5 + 0.2;
            this.pulseOffset = Math.random() * Math.PI * 2;
        }

        update() {
            // Mouse influence
            const dx = mouse.x - this.x;
            const dy = mouse.y + window.scrollY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < CONFIG.mouseInfluence) {
                const force = (CONFIG.mouseInfluence - dist) / CONFIG.mouseInfluence;
                this.vx += (dx / dist) * force * 0.02;
                this.vy += (dy / dist) * force * 0.02;
            }

            // Damping
            this.vx *= 0.99;
            this.vy *= 0.99;

            this.x += this.vx;
            this.y += this.vy;

            // Wrap around
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }

        draw(time) {
            const pulse = Math.sin(time * 0.002 + this.pulseOffset) * 0.3 + 0.7;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * pulse, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 106, 0, ${this.opacity * pulse})`;
            ctx.fill();

            // Glow
            if (this.radius > 1.2) {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 106, 0, ${this.opacity * 0.1 * pulse})`;
                ctx.fill();
            }
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < CONFIG.particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CONFIG.connectionDistance) {
                    const opacity = (1 - dist / CONFIG.connectionDistance) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255, 106, 0, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate(time) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw a subtle radial gradient overlay
        const scrollY = window.scrollY;
        const gradient = ctx.createRadialGradient(
            canvas.width / 2, scrollY + window.innerHeight / 2, 0,
            canvas.width / 2, scrollY + window.innerHeight / 2, canvas.width * 0.6
        );
        gradient.addColorStop(0, 'rgba(255, 106, 0, 0.02)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawConnections();

        particles.forEach(p => {
            p.update();
            p.draw(time);
        });

        animationFrame = requestAnimationFrame(animate);
    }

    // ---- Mouse Tracking ----
    document.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    // ---- School Name Logic ----
    const schoolDisplay = document.getElementById('schoolNameDisplay');
    const ctaSchoolName = document.getElementById('ctaSchoolName');
    const demoSchoolName = document.getElementById('demoSchoolName');
    const overlay = document.getElementById('schoolOverlay');
    const schoolInput = document.getElementById('schoolInput');
    const schoolSubmit = document.getElementById('schoolSubmit');
    const ctaButton = document.getElementById('ctaButton');

    function setSchoolName(name) {
        // Typing effect
        const display = schoolDisplay;
        const ctaName = ctaSchoolName;
        if (demoSchoolName) demoSchoolName.textContent = name;
        display.textContent = '';
        ctaName.textContent = name;

        let i = 0;
        const typeSpeed = 60;
        function typeChar() {
            if (i < name.length) {
                display.textContent += name.charAt(i);
                i++;
                setTimeout(typeChar, typeSpeed);
            } else {
                // Add blinking cursor effect
                display.style.borderRight = '3px solid #FF6A00';
                setTimeout(() => {
                    display.style.borderRight = 'none';
                }, 1500);
            }
        }
        typeChar();
    }

    function hideOverlay() {
        overlay.classList.add('hidden');
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 800);
    }

    // Check URL params
    const urlParams = new URLSearchParams(window.location.search);
    const schoolParam = urlParams.get('school');

    if (schoolParam && schoolParam.trim()) {
        // School name provided via URL
        overlay.style.display = 'none';
        overlay.classList.add('hidden');
        setSchoolName(decodeURIComponent(schoolParam.trim()));
    } else {
        // Show overlay for manual input
        overlay.style.display = 'flex';

        schoolSubmit.addEventListener('click', submitSchool);
        schoolInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') submitSchool();
        });

        function submitSchool() {
            const name = schoolInput.value.trim();
            if (name) {
                // Update URL without reload
                const newUrl = window.location.pathname + '?school=' + encodeURIComponent(name);
                window.history.pushState({}, '', newUrl);

                hideOverlay();
                setTimeout(() => setSchoolName(name), 400);
            } else {
                schoolInput.style.borderColor = '#FF6A00';
                schoolInput.focus();
                setTimeout(() => {
                    schoolInput.style.borderColor = '';
                }, 1000);
            }
        }
    }

    // ---- CTA Button ----
    ctaButton.addEventListener('click', () => {
        const impactSection = document.getElementById('impact');
        if (impactSection) {
            impactSection.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // ---- Scroll Reveal ----
    function initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Stagger the reveal
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, index * 100);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        document.querySelectorAll('.reveal').forEach(el => {
            observer.observe(el);
        });
    }

    // ---- Counter Animation ----
    function animateCounters() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.dataset.target);
                    const duration = 2000;
                    const startTime = performance.now();

                    function updateCounter(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);

                        // Ease out cubic
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const current = Math.floor(eased * target);

                        counter.textContent = current;

                        if (progress < 1) {
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.textContent = target;
                        }
                    }

                    requestAnimationFrame(updateCounter);
                    observer.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });

        document.querySelectorAll('.stat-number').forEach(el => {
            observer.observe(el);
        });
    }

    // ---- Scroll Indicator Click ----
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const impact = document.getElementById('impact');
            if (impact) impact.scrollIntoView({ behavior: 'smooth' });
        });
        scrollIndicator.style.cursor = 'pointer';
    }

    // ---- Parallax-like canvas height adjustment ----
    function adjustCanvasHeight() {
        const docHeight = Math.max(
            document.body.scrollHeight,
            document.documentElement.scrollHeight
        );
        if (canvas.height < docHeight) {
            canvas.height = docHeight;
            // Reinitialize particles for new height
            particles.forEach(p => {
                if (p.y > canvas.height) p.y = Math.random() * canvas.height;
            });
        }
    }

    // ---- Lottie Animations ----
    function initLottieAnimations() {
        if (typeof lottie === 'undefined') {
            // Retry after a short delay if lottie hasn't loaded yet
            setTimeout(initLottieAnimations, 200);
            return;
        }

        const animations = [
            { container: 'lottie-coding', path: 'Assests/lottie/codingPerson.json' },
            { container: 'lottie-building', path: 'Assests/lottie/build.json' },
            { container: 'lottie-learning', path: 'Assests/lottie/landingPerson.json' }
        ];

        animations.forEach(anim => {
            const container = document.getElementById(anim.container);
            if (container) {
                lottie.loadAnimation({
                    container: container,
                    renderer: 'svg',
                    loop: true,
                    autoplay: true,
                    path: anim.path
                });
            }
        });
    }

    // ---- Initialize ----
    function init() {
        resizeCanvas();
        initParticles();
        animate(0);
        initScrollReveal();
        animateCounters();
        initLottieAnimations();

        // Adjust canvas after load
        setTimeout(adjustCanvasHeight, 500);

        window.addEventListener('resize', () => {
            resizeCanvas();
            adjustCanvasHeight();
        });
    }

    // Start when DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
