/* ============================================
   SCRIPT.JS - Rúbia Andrade Landing Page
   Three.js Neural Network + GSAP + Interactions
   ============================================ */

(function () {
    'use strict';

    // ===================== PRELOADER =====================
    window.addEventListener('load', () => {
        setTimeout(() => {
            document.getElementById('preloader').classList.add('hidden');
        }, 1800);
    });

    // ===================== CUSTOM CURSOR =====================
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    let mouseX = 0, mouseY = 0, posX = 0, posY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (cursor) {
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        }
    });

    function animateCursor() {
        posX += (mouseX - posX) * 0.1;
        posY += (mouseY - posY) * 0.1;
        if (follower) {
            follower.style.left = posX + 'px';
            follower.style.top = posY + 'px';
        }
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .service-card, .btn, .contact-method');
    hoverTargets.forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (cursor) cursor.classList.add('hover');
            if (follower) follower.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            if (cursor) cursor.classList.remove('hover');
            if (follower) follower.classList.remove('hover');
        });
    });

    // ===================== THREE.JS NEURAL NETWORK =====================
    function initNeuralNetwork() {
        const canvas = document.getElementById('heroCanvas');
        if (!canvas) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Particles
        const particleCount = window.innerWidth < 768 ? 60 : 120;
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        const colors = new Float32Array(particleCount * 3);

        const palette = [
            [0.494, 0.341, 0.761], // purple
            [0.925, 0.286, 0.596], // pink
            [0.024, 0.714, 0.831], // teal
            [0.702, 0.616, 0.859], // light purple
        ];

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
            velocities.push({
                x: (Math.random() - 0.5) * 0.008,
                y: (Math.random() - 0.5) * 0.008,
                z: (Math.random() - 0.5) * 0.005
            });
            const c = palette[Math.floor(Math.random() * palette.length)];
            colors[i * 3] = c[0];
            colors[i * 3 + 1] = c[1];
            colors[i * 3 + 2] = c[2];
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.06,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true,
        });

        const particles = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particles);

        // Lines between nearby particles
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x7E57C2,
            transparent: true,
            opacity: 0.06,
            blending: THREE.AdditiveBlending,
        });

        let linesMesh = null;
        const maxDist = 3.5;

        function updateLines() {
            if (linesMesh) scene.remove(linesMesh);
            const linePositions = [];
            const pos = particleGeometry.attributes.position.array;

            for (let i = 0; i < particleCount; i++) {
                for (let j = i + 1; j < particleCount; j++) {
                    const dx = pos[i * 3] - pos[j * 3];
                    const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
                    const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                    if (dist < maxDist) {
                        linePositions.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
                        linePositions.push(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
                    }
                }
            }

            if (linePositions.length > 0) {
                const lGeom = new THREE.BufferGeometry();
                lGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
                linesMesh = new THREE.LineSegments(lGeom, lineMaterial);
                scene.add(linesMesh);
            }
        }

        camera.position.z = 8;

        let mouseNorm = { x: 0, y: 0 };
        document.addEventListener('mousemove', (e) => {
            mouseNorm.x = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseNorm.y = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        let frameCount = 0;
        function animate() {
            requestAnimationFrame(animate);
            const pos = particleGeometry.attributes.position.array;

            for (let i = 0; i < particleCount; i++) {
                pos[i * 3] += velocities[i].x;
                pos[i * 3 + 1] += velocities[i].y;
                pos[i * 3 + 2] += velocities[i].z;

                // Bounds
                if (Math.abs(pos[i * 3]) > 10) velocities[i].x *= -1;
                if (Math.abs(pos[i * 3 + 1]) > 7) velocities[i].y *= -1;
                if (Math.abs(pos[i * 3 + 2]) > 5) velocities[i].z *= -1;
            }

            particleGeometry.attributes.position.needsUpdate = true;

            // Update lines every 3 frames for performance
            frameCount++;
            if (frameCount % 3 === 0) updateLines();

            // Camera follows mouse slightly
            camera.position.x += (mouseNorm.x * 0.5 - camera.position.x) * 0.02;
            camera.position.y += (-mouseNorm.y * 0.3 - camera.position.y) * 0.02;
            camera.lookAt(0, 0, 0);

            particles.rotation.y += 0.0003;

            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initNeuralNetwork();

    // ===================== HEADER SCROLL =====================
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ===================== MOBILE MENU =====================
    const navToggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });
    }

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // ===================== SCROLL REVEAL =====================
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));

    // ===================== COUNTER ANIMATION =====================
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                const duration = 2000;
                const step = Math.ceil(target / (duration / 16));
                let current = 0;

                function updateCounter() {
                    current += step;
                    if (current >= target) {
                        el.textContent = target >= 1000 ? (target / 1000).toFixed(0) + 'k+' : target + '+';
                    } else {
                        el.textContent = current >= 1000 ? (current / 1000).toFixed(0) + 'k' : current;
                        requestAnimationFrame(updateCounter);
                    }
                }
                updateCounter();
                counterObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => counterObserver.observe(el));

    // ===================== TESTIMONIAL SLIDER =====================
    const track = document.getElementById('testimonialTrack');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    const dots = document.querySelectorAll('#sliderDots .dot');
    let currentSlide = 0;
    const totalSlides = 3;

    function goToSlide(n) {
        currentSlide = ((n % totalSlides) + totalSlides) % totalSlides;
        if (track) track.style.transform = `translateX(-${currentSlide * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => goToSlide(i)));

    // Auto-slide
    setInterval(() => goToSlide(currentSlide + 1), 6000);

    // ===================== SMOOTH SCROLL =====================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ===================== 3D TILT on ABOUT PHOTO =====================
    const tiltPhoto = document.getElementById('aboutPhotoTilt');
    if (tiltPhoto) {
        tiltPhoto.addEventListener('mousemove', (e) => {
            const rect = tiltPhoto.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            tiltPhoto.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
        });
        tiltPhoto.addEventListener('mouseleave', () => {
            tiltPhoto.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
        });
    }

    // ===================== GSAP SCROLL ANIMATIONS =====================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Parallax blobs
        gsap.to('.blob-1', {
            y: -100,
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });
        gsap.to('.blob-2', {
            y: -60,
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });

        // TCC diagram rotation
        gsap.to('.tcc-center', {
            rotation: 360,
            scrollTrigger: { trigger: '.approach', start: 'top bottom', end: 'bottom top', scrub: 2 }
        });

        // Podcast cover parallax
        gsap.to('.podcast-cover-wrapper', {
            rotation: 10,
            y: -40,
            scrollTrigger: { trigger: '.podcast', start: 'top bottom', end: 'bottom top', scrub: 1 }
        });

        // Photo rings parallax
        gsap.to('.photo-ring-1', {
            rotation: 180,
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
        });

        // Hero content parallax
        gsap.to('.hero-text', {
            y: 50,
            opacity: 0.5,
            scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: 1 }
        });
    }

    // ===================== WHATSAPP FLOAT VISIBILITY =====================
    const waFloat = document.getElementById('whatsappFloat');
    if (waFloat) {
        waFloat.style.opacity = '0';
        waFloat.style.transform = 'scale(0)';
        waFloat.style.transition = 'opacity 0.5s, transform 0.5s';

        window.addEventListener('scroll', () => {
            if (window.scrollY > 600) {
                waFloat.style.opacity = '1';
                waFloat.style.transform = 'scale(1)';
            } else {
                waFloat.style.opacity = '0';
                waFloat.style.transform = 'scale(0)';
            }
        });
    }

    // ===================== TOUCH SWIPE for Testimonials =====================
    let touchStartX = 0;
    const slider = document.getElementById('testimonialsSlider');
    if (slider) {
        slider.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });
        slider.addEventListener('touchend', (e) => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) goToSlide(currentSlide + 1);
                else goToSlide(currentSlide - 1);
            }
        }, { passive: true });
    }

})();
