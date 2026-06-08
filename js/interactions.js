/* 3RD LEVEL - PARALLAX, SCROLL INTERACTION, AND FORM HANDLER */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation scroll blur activator
    const header = document.getElementById('nav-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Mouse parallax on stars, nebula, and Three.js camera pivot
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;
    
    window.addEventListener('mousemove', (e) => {
        // Compute coordinate deviation from viewport center (-0.5 to 0.5)
        const normX = (e.clientX / window.innerWidth) - 0.5;
        const normY = (e.clientY / window.innerHeight) - 0.5;
        
        targetParallaxX = normX;
        targetParallaxY = normY;
    });

    function updateParallax() {
        // Lerp interpolation
        currentParallaxX += (targetParallaxX - currentParallaxX) * 0.08;
        currentParallaxY += (targetParallaxY - currentParallaxY) * 0.08;
        
        // Parallax stars (Deep background, subtle movement)
        const stars = document.getElementById('stars-container');
        if (stars) {
            stars.style.transform = `translate3d(${currentParallaxX * -15}px, ${currentParallaxY * -15}px, 0)`;
        }

        // Parallax nebula (Mid background)
        const nebula1 = document.getElementById('blob-1');
        const nebula2 = document.getElementById('blob-2');
        const nebula3 = document.getElementById('blob-3');
        if (nebula1) nebula1.style.transform = `translate3d(${currentParallaxX * -30}px, ${currentParallaxY * -30}px, 0)`;
        if (nebula2) nebula2.style.transform = `translate3d(${currentParallaxX * 25}px, ${currentParallaxY * 25}px, 0)`;
        if (nebula3) nebula3.style.transform = `translate3d(${currentParallaxX * -40}px, ${currentParallaxY * -40}px, 0)`;

        // Parallax on Three.js camera look-at targets (updates camera state in scene.js)
        if (typeof cameraState !== 'undefined') {
            // Adjust camera lookAt offset slightly based on mouse
            cameraState.lookAtX = (cameraState.lookAtX * 0.95) + (currentParallaxX * 1.5 * 0.05);
            cameraState.lookAtY = (cameraState.lookAtY * 0.95) + (currentParallaxY * -1.5 * 0.05);
        }
        
        requestAnimationFrame(updateParallax);
    }
    updateParallax();

    // 3. Floating Contact Form submit handler
    const contactForm = document.getElementById('portfolio-contact-form');
    const submitBtn = document.getElementById('submit-message-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent standard page reload
            
            // Temporary loading phase
            btnText.textContent = 'SENDING...';
            submitBtn.style.pointerEvents = 'none';

            // Simulate server network request delay
            setTimeout(() => {
                // Success state transition
                submitBtn.classList.add('success');
                btnText.textContent = 'MESSAGE SENT';
                
                // Morph icon to Checkmark SVG (using custom inline elements)
                btnIcon.innerHTML = `
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                `;

                // Reset form fields
                contactForm.reset();

                // Revert to original state after 4 seconds
                setTimeout(() => {
                    submitBtn.classList.remove('success');
                    btnText.textContent = 'SEND MESSAGE';
                    btnIcon.innerHTML = `
                        <svg class="send-svg-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    `;
                    submitBtn.style.pointerEvents = 'auto';
                }, 4000);

            }, 1500);
        });
    }

    // 4. Smooth Anchor scrolling overrides for nav center links
    const navLinks = document.querySelectorAll('.nav-link, .start-project-btn');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetHref = link.getAttribute('href');
            if (targetHref && targetHref.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetHref);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
});
