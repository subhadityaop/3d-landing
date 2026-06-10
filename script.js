// ============================================
// IIT BOMBAY TECHFEST - 3D INTERACTIVE WEBSITE
// ============================================

// Configuration
const CONFIG = {
    colors: {
        primary: 0x00d4ff,
        secondary: 0x7c3aed,
        accent: 0xff006e,
    },
    performance: {
        targetFPS: 60,
        particleCount: 100,
    }
};

// Global State
let state = {
    isLoading: true,
    isScrolling: false,
    currentSection: 'hero',
    deviceType: 'desktop',
};

// ============================================
// INITIALIZATION & SETUP
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    detectDevice();
    initLoadingScreen();
    initNavigation();
    initHeroScene();
    initAnimations();
    initFormHandling();
    initPerformanceMonitoring();
});

// Detect device type for responsive behavior
function detectDevice() {
    const width = window.innerWidth;
    if (width < 768) {
        state.deviceType = 'mobile';
    } else if (width < 1024) {
        state.deviceType = 'tablet';
    } else {
        state.deviceType = 'desktop';
    }
}

// ============================================
// LOADING SCREEN
// ============================================

function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    
    // Simulate loading time
    setTimeout(() => {
        gsap.to(loadingScreen, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: () => {
                loadingScreen.style.display = 'none';
                state.isLoading = false;
                triggerPageLoadAnimation();
            }
        });
    }, 2800);
}

function triggerPageLoadAnimation() {
    // Hero content animations
    gsap.from('.hero-title', {
        duration: 1,
        y: 50,
        opacity: 0,
        ease: 'power3.out',
        stagger: 0.1
    });

    gsap.from('.hero-subtitle', {
        duration: 1,
        y: 30,
        opacity: 0,
        ease: 'power3.out',
        delay: 0.1
    });

    gsap.from('.hero-description', {
        duration: 1,
        y: 30,
        opacity: 0,
        ease: 'power3.out',
        delay: 0.2
    });

    gsap.from('.hero-buttons', {
        duration: 1,
        y: 30,
        opacity: 0,
        ease: 'power3.out',
        delay: 0.3
    });
}

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Hamburger menu toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Active link update on scroll
    window.addEventListener('scroll', updateActiveLink);
}

function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ============================================
// 3D HERO SCENE - USING THREE.JS
// ============================================

let heroScene, heroCamera, heroRenderer, heroMesh;

function initHeroScene() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    // Scene setup
    heroScene = new THREE.Scene();
    heroCamera = new THREE.PerspectiveCamera(
        75,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        1000
    );
    heroRenderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        precision: 'lowp'
    });

    heroCamera.position.z = 3;
    heroRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
    heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    heroRenderer.setClearColor(0x000000, 0);

    // Create 3D geometry
    const geometry = new THREE.IcosahedronGeometry(1, 5);
    const material = new THREE.MeshPhongMaterial({
        color: CONFIG.colors.primary,
        wireframe: false,
        emissive: CONFIG.colors.secondary,
        emissiveIntensity: 0.5,
        shininess: 100
    });

    heroMesh = new THREE.Mesh(geometry, material);
    heroScene.add(heroMesh);

    // Lighting
    const light1 = new THREE.PointLight(CONFIG.colors.primary, 1.5, 100);
    light1.position.set(5, 5, 5);
    heroScene.add(light1);

    const light2 = new THREE.PointLight(CONFIG.colors.secondary, 1, 100);
    light2.position.set(-5, -5, 5);
    heroScene.add(light2);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    heroScene.add(ambientLight);

    // Handle window resize
    window.addEventListener('resize', () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        heroCamera.aspect = width / height;
        heroCamera.updateProjectionMatrix();
        heroRenderer.setSize(width, height);
    });

    // Animation loop
    function animateHero() {
        requestAnimationFrame(animateHero);

        // Rotation animation
        heroMesh.rotation.x += 0.003;
        heroMesh.rotation.y += 0.005;

        // Responsive size adjustment
        if (state.deviceType === 'mobile') {
            heroMesh.scale.set(0.8, 0.8, 0.8);
        } else if (state.deviceType === 'tablet') {
            heroMesh.scale.set(0.9, 0.9, 0.9);
        }

        heroRenderer.render(heroScene, heroCamera);
    }

    animateHero();

    // Mouse interaction
    let mouseX = 0, mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

        gsap.to(heroMesh.rotation, {
            x: mouseY * 0.5,
            y: mouseX * 0.5,
            duration: 0.5,
            overwrite: false
        });
    });
}

// ============================================
// PARTICLE EFFECTS
// ============================================

function createParticles() {
    const particlesContainer = document.querySelector('.hero-particles');
    if (!particlesContainer) return;

    // Create particle elements
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 4 + 2 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = `hsl(${Math.random() * 60 + 180}, 100%, 50%)`;
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.boxShadow = '0 0 ' + Math.random() * 20 + 10 + 'px currentColor';
        particle.style.animation = `float ${Math.random() * 3 + 3}s ease-in-out infinite`;
        particle.style.opacity = Math.random() * 0.5 + 0.3;

        particlesContainer.appendChild(particle);

        // Animate particles with GSAP
        gsap.to(particle, {
            x: (Math.random() - 0.5) * 200,
            y: (Math.random() - 0.5) * 200,
            opacity: 0,
            duration: Math.random() * 3 + 3,
            repeat: -1,
            repeatDelay: Math.random() * 1,
            ease: 'sine.inOut'
        });
    }
}

// ============================================
// GSAP ANIMATIONS & SCROLL TRIGGERS
// ============================================

function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Event cards animation
    animateEventCards();

    // Timeline animations
    animateTimeline();

    // Statistics counter animation
    animateStatistics();

    // Sponsors fade-in
    animateSponsors();

    // Section header stagger
    animateSectionHeaders();

    // Particle effects
    createParticles();
}

function animateEventCards() {
    gsap.utils.toArray('.event-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            duration: 0.8,
            y: 50,
            opacity: 0,
            ease: 'back.out',
            delay: index * 0.1
        });
    });
}

function animateTimeline() {
    gsap.utils.toArray('.timeline-item').forEach((item, index) => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 75%',
                toggleActions: 'play none none reverse'
            },
            duration: 0.8,
            x: index % 2 === 0 ? -50 : 50,
            opacity: 0,
            ease: 'power3.out'
        });
    });
}

function animateStatistics() {
    gsap.utils.toArray('.stat-number').forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));

        ScrollTrigger.create({
            trigger: stat,
            start: 'top 80%',
            onEnter: () => {
                gsap.from(stat, {
                    textContent: 0,
                    duration: 2,
                    ease: 'power2.out',
                    snap: { textContent: 1 },
                    onUpdate: function() {
                        stat.textContent = Math.ceil(this.progress() * target);
                    }
                });
            },
            once: true
        });
    });
}

function animateSponsors() {
    gsap.from('.sponsor-card', {
        scrollTrigger: {
            trigger: '.sponsors',
            start: 'top 80%'
        },
        duration: 0.8,
        y: 30,
        opacity: 0,
        ease: 'power2.out',
        stagger: 0.1
    });
}

function animateSectionHeaders() {
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header.querySelector('h2'), {
            scrollTrigger: {
                trigger: header,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            duration: 1,
            y: 30,
            opacity: 0,
            ease: 'power3.out'
        });

        gsap.from(header.querySelector('p'), {
            scrollTrigger: {
                trigger: header,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            duration: 1,
            y: 20,
            opacity: 0,
            ease: 'power3.out',
            delay: 0.1
        });
    });
}

// ============================================
// FORM HANDLING
// ============================================

function initFormHandling() {
    const form = document.getElementById('registrationForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validate form
        if (!validateForm(data)) {
            showNotification('Please fill all fields correctly', 'error');
            return;
        }

        // Show success message
        showNotification('Registration successful! Welcome to Techfest 2024 🎉', 'success');

        // Reset form
        form.reset();

        // Animate form submission
        gsap.to(form, {
            scale: 1.05,
            duration: 0.3,
            yoyo: true,
            repeat: 1,
            ease: 'back.out'
        });
    });
}

function validateForm(data) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;

    if (!data.name || data.name.trim() === '') return false;
    if (!emailRegex.test(data.email)) return false;
    if (!phoneRegex.test(data.phone?.replace(/\D/g, ''))) return false;

    return true;
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00d4ff' : '#ff006e'};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        z-index: 10000;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        font-weight: 600;
    `;

    document.body.appendChild(notification);

    gsap.to(notification, {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: 'back.out'
    });

    setTimeout(() => {
        gsap.to(notification, {
            opacity: 0,
            y: -20,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => notification.remove()
        });
    }, 3000);
}

// ============================================
// PERFORMANCE MONITORING
// ============================================

function initPerformanceMonitoring() {
    let frameCount = 0;
    let lastTime = performance.now();

    function checkFPS() {
        const currentTime = performance.now();
        const elapsed = currentTime - lastTime;

        if (elapsed >= 1000) {
            const fps = Math.round((frameCount * 1000) / elapsed);
            frameCount = 0;
            lastTime = currentTime;

            // Log FPS in development
            if (process.env.NODE_ENV !== 'production') {
                console.log(`FPS: ${fps}`);
            }
        }

        frameCount++;
        requestAnimationFrame(checkFPS);
    }

    // Start monitoring
    requestAnimationFrame(checkFPS);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Smooth scroll to element
function smoothScrollTo(element) {
    element.scrollIntoView({ behavior: 'smooth' });
}

// Debounce function for resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Handle window resize
const handleResize = debounce(() => {
    detectDevice();
    if (heroCamera && heroRenderer) {
        const canvas = document.getElementById('heroCanvas');
        if (canvas) {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            heroCamera.aspect = width / height;
            heroCamera.updateProjectionMatrix();
            heroRenderer.setSize(width, height);
        }
    }
}, 250);

window.addEventListener('resize', handleResize);

// ============================================
// SCROLL PERFORMANCE OPTIMIZATION
// ============================================

let scrollTimeout;
document.addEventListener('scroll', throttle(() => {
    state.isScrolling = true;

    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        state.isScrolling = false;
    }, 150);
}, 100), { passive: true });

// ============================================
// ACCESSIBILITY ENHANCEMENTS
// ============================================

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // Close mobile menu if open
        const hamburger = document.getElementById('hamburger');
        if (hamburger && hamburger.classList.contains('active')) {
            hamburger.classList.remove('active');
            document.getElementById('navMenu').classList.remove('active');
        }
    }
});

// Focus management
const focusableElements = document.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        const focused = document.activeElement;
        const focusedIndex = Array.from(focusableElements).indexOf(focused);

        if (e.shiftKey) {
            if (focusedIndex > 0) {
                e.preventDefault();
                focusableElements[focusedIndex - 1].focus();
            }
        } else {
            if (focusedIndex < focusableElements.length - 1) {
                e.preventDefault();
                focusableElements[focusedIndex + 1].focus();
            }
        }
    }
});

// ============================================
// LAZY LOADING OPTIMIZATION
// ============================================

const observerOptions = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.event-card, .stat-card, .sponsor-card').forEach(element => {
    observer.observe(element);
});

// ============================================
// SMOOTH PAGE TRANSITIONS
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            gsap.to(window, {
                duration: 0.8,
                scrollTo: {
                    y: target,
                    autoKill: false
                },
                ease: 'power3.inOut'
            });
        }
    });
});

// ============================================
// ADVANCED SCROLL-DRIVEN ANIMATIONS
// ============================================

// Parallax effect for hero section
gsap.registerEffect({
    name: 'parallax',
    effect: (targets, config) => {
        return gsap.to(targets, {
            y: () => window.innerHeight * config.amount,
            ease: 'none'
        });
    },
    defaults: { amount: 0.5 }
});

// Background color transition on scroll
ScrollTrigger.create({
    trigger: '.events',
    start: 'top center',
    onEnter: () => {
        gsap.to('body', { backgroundColor: '#1a1f3a', duration: 0.5 });
    },
    onLeaveBack: () => {
        gsap.to('body', { backgroundColor: '#0a0e27', duration: 0.5 });
    }
});

// ============================================
// ENVIRONMENT DETECTION & FALLBACKS
// ============================================

// Check for WebGL support
function checkWebGLSupport() {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
}

if (!checkWebGLSupport()) {
    console.warn('WebGL not supported, some 3D features may not work');
    // Fallback: hide or replace 3D elements
    const heroCanvas = document.getElementById('heroCanvas');
    if (heroCanvas) {
        heroCanvas.style.opacity = '0.5';
    }
}

// ============================================
// SERVICE WORKER REGISTRATION (Optional)
// ============================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('sw.js');
    });
}

// ============================================
// CUSTOM EVENTS & ANALYTICS READY
// ============================================

// Page loaded event
window.dispatchEvent(new CustomEvent('pageLoaded', {
    detail: { timestamp: new Date(), deviceType: state.deviceType }
}));

// Scroll event tracking
let scrollDepth = 0;
document.addEventListener('scroll', () => {
    const depth = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    if (depth > scrollDepth) {
        scrollDepth = depth;
        window.dispatchEvent(new CustomEvent('scrollDepthChange', {
            detail: { depth: Math.round(scrollDepth) }
        }));
    }
});

// ============================================
// EXPORT FOR TESTING (if using modules)
// ============================================

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initNavigation,
        initHeroScene,
        initAnimations,
        initFormHandling,
        validateForm,
        detectDevice
    };
}
