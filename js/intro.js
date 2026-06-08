/* 3RD LEVEL - LOADING SCREEN SEQUENCE CONTROLLER */

document.addEventListener('DOMContentLoaded', () => {
    const introScreen = document.getElementById('intro-screen');
    const countdownNum = document.getElementById('countdown-number');
    const logoContainer = document.getElementById('logo-reveal-container');
    const particleEmitter = document.getElementById('particle-burst-emitter');

    // Run Countdown Timeline
    const timeline = gsap.timeline({
        onComplete: transitionOutIntro
    });

    // Phase 1: Countdown (3 -> 2 -> 1)
    const countSequence = [3, 2, 1];
    countSequence.forEach((num, index) => {
        timeline.add(() => {
            countdownNum.textContent = num;
            countdownNum.classList.add('active');
            
            // Subtle sound trigger reminder if audio is already unlocked
            // (Standard browsers require user gesture, so this will only play if pre-clicked)
        }, index * 1.0);
        
        timeline.add(() => {
            countdownNum.classList.remove('active');
        }, (index * 1.0) + 0.85);
    });

    // Phase 2: Logo Reveal
    timeline.add(() => {
        logoContainer.classList.add('active');
        
        // GSAP fromTo x offsets to slam in logo
        gsap.fromTo('#intro-logo',
            { scale: 3, opacity: 0, letterSpacing: "1em" },
            { scale: 1, opacity: 1, letterSpacing: "0.2em", duration: 1.0, ease: "power4.out" }
        );
        
        gsap.fromTo('#intro-tagline',
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.8, delay: 0.4, ease: "power2.out" }
        );

        // Particle Light Burst
        emitBurstParticles();
    }, 3.0);

    // Keep Logo Visible briefly before dissolving
    timeline.add(() => {}, 4.5);

    // Phase 3: Transition Out
    function transitionOutIntro() {
        introScreen.classList.add('exited');
        
        // Fade in main site contents
        gsap.fromTo('#nav-header',
            { y: -60, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.0, delay: 0.4, ease: "power3.out" }
        );
        
        gsap.fromTo('.hero-overlay',
            { opacity: 0, scale: 0.9 },
            { opacity: 1, scale: 1, duration: 1.2, delay: 0.6, ease: "power2.out" }
        );

        // Remove intro from DOM after animation completes to free resources
        setTimeout(() => {
            introScreen.remove();
        }, 1200);
    }

    // Custom SVG Particle Burst Emitter
    function emitBurstParticles() {
        const particleCount = 40;
        const fragment = document.createDocumentFragment();
        
        for (let i = 0; i < particleCount; i++) {
            const p = document.createElement('div');
            p.className = 'intro-burst-particle';
            
            // Random direction angle
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 180 + 80;
            const destX = Math.cos(angle) * distance;
            const destY = Math.sin(angle) * distance;
            
            // Apply unique styles
            p.style.left = '0';
            p.style.top = '0';
            
            // Stagger sizes
            const size = Math.random() * 6 + 2;
            p.style.width = `${size}px`;
            p.style.height = `${size}px`;
            p.style.backgroundColor = i % 3 === 0 ? 'var(--color-parth)' : i % 3 === 1 ? 'var(--color-pranav)' : 'var(--color-white)';
            
            gsap.to(p, {
                x: destX,
                y: destY,
                opacity: 0,
                scale: 0.2,
                duration: 1.2,
                ease: "power3.out"
            });
            
            fragment.appendChild(p);
        }
        
        particleEmitter.appendChild(fragment);
    }
});
