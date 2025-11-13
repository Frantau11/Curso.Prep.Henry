import * as THREE from 'three';

class Presentation3D {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 6;
        this.isAnimating = false;
        this.slides = [];
        
        this.init();
        this.createSlides();
        this.setupEventListeners();
        this.animate();
        this.updateUI();
        
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 1000);
    }

    init() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0f172a, 10, 50);

        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 8;

        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x0f172a, 0);
        
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0x3b82f6, 1);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);

        const pointLight1 = new THREE.PointLight(0x60a5fa, 1, 20);
        pointLight1.position.set(-5, 3, 5);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0x1e3a8a, 0.8, 20);
        pointLight2.position.set(5, -3, 5);
        this.scene.add(pointLight2);

        this.createParticles();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    createParticles() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 200;
        const posArray = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 50;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.05,
            color: 0x3b82f6,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(this.particles);
    }

    createSlides() {
        const slideSpacing = 12;

        for (let i = 0; i < this.totalSlides; i++) {
            const slideGroup = new THREE.Group();

            const cardGeometry = new THREE.BoxGeometry(6, 4, 0.1);
            const cardMaterial = new THREE.MeshPhysicalMaterial({
                color: 0x1e3a8a,
                metalness: 0.3,
                roughness: 0.4,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide,
                clearcoat: 1.0,
                clearcoatRoughness: 0.1
            });

            const card = new THREE.Mesh(cardGeometry, cardMaterial);
            slideGroup.add(card);

            const edgesGeometry = new THREE.EdgesGeometry(cardGeometry);
            const edgesMaterial = new THREE.LineBasicMaterial({ 
                color: 0x3b82f6,
                linewidth: 2
            });
            const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
            slideGroup.add(edges);

            const glowGeometry = new THREE.PlaneGeometry(6.5, 4.5);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0x3b82f6,
                transparent: true,
                opacity: 0.1,
                side: THREE.DoubleSide
            });
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            glow.position.z = -0.06;
            slideGroup.add(glow);

            const decorGeometry = new THREE.TorusGeometry(0.3, 0.05, 16, 100);
            const decorMaterial = new THREE.MeshStandardMaterial({
                color: 0x60a5fa,
                emissive: 0x60a5fa,
                emissiveIntensity: 0.5
            });
            
            const decor1 = new THREE.Mesh(decorGeometry, decorMaterial);
            decor1.position.set(-2.5, 1.5, 0.1);
            slideGroup.add(decor1);

            const decor2 = new THREE.Mesh(decorGeometry, decorMaterial);
            decor2.position.set(2.5, 1.5, 0.1);
            slideGroup.add(decor2);

            slideGroup.position.x = i * slideSpacing;
            slideGroup.userData.index = i;
            slideGroup.userData.decorations = [decor1, decor2];

            this.slides.push(slideGroup);
            this.scene.add(slideGroup);
        }
    }

    setupEventListeners() {
        document.getElementById('prev-btn').addEventListener('click', () => this.previousSlide());
        document.getElementById('next-btn').addEventListener('click', () => this.nextSlide());

        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.previousSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });

        let touchStartX = 0;
        let touchEndX = 0;

        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            if (touchStartX - touchEndX > 50) this.nextSlide();
            if (touchEndX - touchStartX > 50) this.previousSlide();
        });

        document.addEventListener('wheel', (e) => {
            if (Math.abs(e.deltaY) > 30) {
                if (e.deltaY > 0) this.nextSlide();
                else this.previousSlide();
            }
        }, { passive: true });

        this.createIndicators();
    }

    createIndicators() {
        const container = document.getElementById('slide-indicators');
        for (let i = 0; i < this.totalSlides; i++) {
            const indicator = document.createElement('div');
            indicator.className = 'indicator';
            if (i === 0) indicator.classList.add('active');
            indicator.addEventListener('click', () => this.goToSlide(i));
            container.appendChild(indicator);
        }
    }

    updateUI() {
        document.getElementById('current-slide').textContent = this.currentSlide + 1;
        document.getElementById('total-slides').textContent = this.totalSlides;

        document.querySelectorAll('.slide-text').forEach((slide, index) => {
            slide.classList.toggle('active', index === this.currentSlide);
        });

        document.querySelectorAll('.indicator').forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });

        document.getElementById('prev-btn').disabled = this.currentSlide === 0;
        document.getElementById('next-btn').disabled = this.currentSlide === this.totalSlides - 1;
    }

    goToSlide(index) {
        if (index === this.currentSlide || this.isAnimating) return;
        if (index < 0 || index >= this.totalSlides) return;

        this.isAnimating = true;
        const targetX = -index * 12;
        
        this.animateCamera(targetX, () => {
            this.currentSlide = index;
            this.updateUI();
            this.isAnimating = false;
        });
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    previousSlide() {
        if (this.currentSlide > 0) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    animateCamera(targetX, callback) {
        const startX = this.camera.position.x;
        const distance = targetX - startX;
        const duration = 1500;
        const startTime = Date.now();

        const easeInOutCubic = (t) => {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        };

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeInOutCubic(progress);

            this.camera.position.x = startX + distance * eased;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                if (callback) callback();
            }
        };

        animate();
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        if (this.particles) {
            this.particles.rotation.y = time * 0.05;
            this.particles.rotation.x = time * 0.03;
        }

        this.slides.forEach((slide, index) => {
            slide.rotation.y = Math.sin(time + index) * 0.02;
            
            const decorations = slide.userData.decorations;
            if (decorations) {
                decorations.forEach((decor, i) => {
                    decor.rotation.z = time * (i === 0 ? 1 : -1);
                });
            }

            const distance = Math.abs(slide.position.x - this.camera.position.x);
            const scale = Math.max(0.8, 1 - distance * 0.02);
            slide.scale.set(scale, scale, scale);

            const opacity = Math.max(0.3, 1 - distance * 0.05);
            slide.children[0].material.opacity = opacity * 0.8;
        });

        this.renderer.render(this.scene, this.camera);
    }
}

new Presentation3D();
