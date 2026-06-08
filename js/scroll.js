/* 3RD LEVEL - GSAP SCROLLTRIGGER CAMERA SCENE ALIGNMENT CONTROLLER */

window.initScrollTriggers = function() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.error("GSAP or ScrollTrigger CDNs failed to load.");
        return;
    }

    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    // Stage configurations matching initial scene.js targets
    const stages = [
        // Stage 0: Hero (Initial triangle format view)
        { x: 0, y: 2, z: 18, lookX: 0, lookY: 0.5, lookZ: -2 },
        // Stage 1: Parth Detail (Cyan, Top Left)
        { x: -5, y: 5.5, z: 2.5, lookX: -7, lookY: 3.5, lookZ: -4 },
        // Stage 2: Pranav Detail (Purple, Top Right)
        { x: 5, y: 5.5, z: 2.5, lookX: 7, lookY: 3.5, lookZ: -4 },
        // Stage 3: Bhumi Detail (Orange, Bottom Center)
        { x: 0, y: -2.5, z: 7.5, lookX: 0, lookY: -4, lookZ: 2 },
        // Stage 4: Contact & Full Pullback (Show all 3 islands connected)
        { x: 0, y: 4, z: 20, lookX: 0, lookY: 0.5, lookZ: -2 }
    ];

    // Ensure active class resets on load
    gsap.set('.content-wrapper', { opacity: 0, filter: 'blur(10px)', pointerEvents: 'none' });

    // --- PHASE 1: PARTH DETAIL TRIGGER (SCROLL PHASE 1) ---
    gsap.timeline({
        scrollTrigger: {
            trigger: '#parth',
            start: 'top bottom',
            end: 'top top',
            scrub: 1.2,
            onEnter: () => {
                // Stagger slide-in of Parth skill elements
                gsap.fromTo('#parth .skill-item', 
                    { x: -40, opacity: 0 },
                    { x: 0, opacity: 1, stagger: 0.1, duration: 0.8, delay: 0.2, ease: "power2.out" }
                );
                // Rise-up of Parth project cards
                gsap.fromTo('#parth .project-card', 
                    { y: 60, opacity: 0 },
                    { y: 0, opacity: 1, stagger: 0.15, duration: 0.8, delay: 0.3, ease: "power2.out" }
                );
                // Rotate Parth island Y-axis during approach
                rotateIsland('parth', 360);
            }
        }
    })
    .to(cameraState, {
        x: stages[1].x,
        y: stages[1].y,
        z: stages[1].z,
        lookAtX: stages[1].lookX,
        lookAtY: stages[1].lookY,
        lookAtZ: stages[1].lookZ,
        ease: 'power2.inOut'
    })
    .to('#parth .content-wrapper', {
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: 0.3
    }, "-=0.2");

    // --- PHASE 2: PRANAV DETAIL TRIGGER (SCROLL PHASE 2) ---
    gsap.timeline({
        scrollTrigger: {
            trigger: '#pranav',
            start: 'top bottom',
            end: 'top top',
            scrub: 1.2,
            onEnter: () => {
                // Fade out previous content
                gsap.to('#parth .content-wrapper', { opacity: 0, filter: 'blur(10px)', pointerEvents: 'none', duration: 0.2 });
                
                // Stagger reveal Pranav skills
                gsap.fromTo('#pranav .skill-item', 
                    { x: -40, opacity: 0 },
                    { x: 0, opacity: 1, stagger: 0.1, duration: 0.8, delay: 0.2, ease: "power2.out" }
                );
                // Stagger reveal Pranav projects
                gsap.fromTo('#pranav .project-card', 
                    { y: 60, opacity: 0 },
                    { y: 0, opacity: 1, stagger: 0.15, duration: 0.8, delay: 0.3, ease: "power2.out" }
                );
                // Rotate Pranav island
                rotateIsland('pranav', 360);
            },
            onLeaveBack: () => {
                gsap.to('#pranav .content-wrapper', { opacity: 0, filter: 'blur(10px)', pointerEvents: 'none', duration: 0.2 });
                gsap.to('#parth .content-wrapper', { opacity: 1, filter: 'blur(0px)', pointerEvents: 'auto', duration: 0.3 });
            }
        }
    })
    .to(cameraState, {
        x: stages[2].x,
        y: stages[2].y,
        z: stages[2].z,
        lookAtX: stages[2].lookX,
        lookAtY: stages[2].lookY,
        lookAtZ: stages[2].lookZ,
        ease: 'power2.inOut'
    })
    .to('#pranav .content-wrapper', {
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: 0.3
    }, "-=0.2");

    // --- PHASE 3: BHUMI DETAIL TRIGGER (SCROLL PHASE 3) ---
    gsap.timeline({
        scrollTrigger: {
            trigger: '#bhumi',
            start: 'top bottom',
            end: 'top top',
            scrub: 1.2,
            onEnter: () => {
                // Fade out previous
                gsap.to('#pranav .content-wrapper', { opacity: 0, filter: 'blur(10px)', pointerEvents: 'none', duration: 0.2 });
                
                // Bhumi skill staggers
                gsap.fromTo('#bhumi .skill-item', 
                    { x: -40, opacity: 0 },
                    { x: 0, opacity: 1, stagger: 0.1, duration: 0.8, delay: 0.2, ease: "power2.out" }
                );
                // Bhumi projects
                gsap.fromTo('#bhumi .project-card', 
                    { y: 60, opacity: 0 },
                    { y: 0, opacity: 1, stagger: 0.15, duration: 0.8, delay: 0.3, ease: "power2.out" }
                );
                // Rotate Bhumi island
                rotateIsland('bhumi', 360);
            },
            onLeaveBack: () => {
                gsap.to('#bhumi .content-wrapper', { opacity: 0, filter: 'blur(10px)', pointerEvents: 'none', duration: 0.2 });
                gsap.to('#pranav .content-wrapper', { opacity: 1, filter: 'blur(0px)', pointerEvents: 'auto', duration: 0.3 });
            }
        }
    })
    .to(cameraState, {
        x: stages[3].x,
        y: stages[3].y,
        z: stages[3].z,
        lookAtX: stages[3].lookX,
        lookAtY: stages[3].lookY,
        lookAtZ: stages[3].lookZ,
        ease: 'power2.inOut'
    })
    .to('#bhumi .content-wrapper', {
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: 0.3
    }, "-=0.2");

    // --- PHASE 4: CONTACT & PULLBACK TRIGGER (SCROLL PHASE 4) ---
    const contactArc = document.getElementById('svg-dashed-arc-layer');
    
    gsap.timeline({
        scrollTrigger: {
            trigger: '#contact',
            start: 'top bottom',
            end: 'top top',
            scrub: 1.2,
            onEnter: () => {
                // Fade out Bhumi content
                gsap.to('#bhumi .content-wrapper', { opacity: 0, filter: 'blur(10px)', pointerEvents: 'none', duration: 0.2 });
                
                // --- DISAPPEAR ISLANDS, NUMERAL 3, AND PEDESTAL ---
                islandsData.forEach(island => {
                    if (island.mesh) {
                        gsap.to(island.mesh.scale, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.inOut" });
                    }
                });
                if (centerThreeMesh) {
                    gsap.to(centerThreeMesh.scale, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.inOut" });
                }
                if (pedestalGroup) {
                    gsap.to(pedestalGroup.scale, { x: 0, y: 0, z: 0, duration: 0.8, ease: "power2.inOut" });
                }
                // Fade out HTML labels projected overlays
                gsap.to('.island-label', { opacity: 0, duration: 0.3 });
                
                // Show connecting arc (if visible, but since islands are gone, keep arc hidden or fade out)
                gsap.to(contactArc, { opacity: 0, duration: 0.3 });

                // Contact card reveals
                gsap.fromTo('.contact-card', 
                    { y: 80, opacity: 0, filter: 'blur(10px)' },
                    { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.8, delay: 0.3 }
                );
            },
            onLeaveBack: () => {
                // --- RESTORE ISLANDS, NUMERAL 3, AND PEDESTAL ---
                islandsData.forEach(island => {
                    if (island.mesh) {
                        gsap.to(island.mesh.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: "power2.inOut" });
                    }
                });
                if (centerThreeMesh) {
                    gsap.to(centerThreeMesh.scale, { x: 0.45, y: 0.45, z: 0.45, duration: 0.8, ease: "power2.inOut" });
                }
                if (pedestalGroup) {
                    gsap.to(pedestalGroup.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: "power2.inOut" });
                }
                // Restore labels
                gsap.to('.island-label', { opacity: 0.8, duration: 0.5 });
                gsap.to(contactArc, { opacity: 0, duration: 0.4 });
                
                gsap.to('.contact-card', { opacity: 0, y: 80, filter: 'blur(10px)', duration: 0.4 });
                gsap.to('#bhumi .content-wrapper', { opacity: 1, filter: 'blur(0px)', pointerEvents: 'auto', duration: 0.3 });
            }
        }
    })
    .to(cameraState, {
        x: stages[4].x,
        y: stages[4].y,
        z: stages[4].z,
        lookAtX: stages[4].lookX,
        lookAtY: stages[4].lookY,
        lookAtZ: stages[4].lookZ,
        ease: 'power2.inOut'
    });

    // Connecting dashed arc color gradients and offset cycle
    gsap.to('#connecting-dashed-arc', {
        strokeDashoffset: -50,
        duration: 4,
        repeat: -1,
        ease: "none"
    });

    // Cycle gradient stop colors dynamically
    const gradientStops = {
        c1: '#00D4FF',
        c2: '#9B59F5',
        c3: '#FF6B35'
    };

    gsap.to(gradientStops, {
        c1: '#FF6B35',
        c2: '#00D4FF',
        c3: '#9B59F5',
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        onUpdate: () => {
            const stop1 = document.querySelector('#arc-gradient stop:nth-child(1)');
            const stop2 = document.querySelector('#arc-gradient stop:nth-child(2)');
            const stop3 = document.querySelector('#arc-gradient stop:nth-child(3)');
            if (stop1) stop1.setAttribute('stop-color', gradientStops.c1);
            if (stop2) stop2.setAttribute('stop-color', gradientStops.c2);
            if (stop3) stop3.setAttribute('stop-color', gradientStops.c3);
        }
    });
};

// Helper to rotate Three.js islands Y-axis on Approach
function rotateIsland(id, deg) {
    const data = islandsData.find(d => d.id === id);
    if (data && data.mesh) {
        gsap.to(data.mesh.rotation, {
            y: `+=${THREE.MathUtils.degToRad(deg)}`,
            duration: 1.8,
            ease: "power2.out"
        });
    }
}

// Synchronously fire scroll trigger immediately if Three.js has already initialized the scene
document.addEventListener('DOMContentLoaded', () => {
    if (typeof scene !== 'undefined' && scene) {
        window.initScrollTriggers();
    }
});
