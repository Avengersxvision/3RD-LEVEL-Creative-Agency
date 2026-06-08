/* 3RD LEVEL - CUSTOM GLOWING CURSOR WITH LERP SMOOTHING */

document.addEventListener('DOMContentLoaded', () => {
    const cursor = document.getElementById('custom-cursor');
    const dot = cursor.querySelector('.cursor-dot');
    const ring = cursor.querySelector('.cursor-ring');
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    
    // Lerp factors
    const dotLerp = 0.25;
    const ringLerp = 0.12;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Animation Loop
    function updateCursor() {
        // Smooth positioning via Linear Interpolation
        dotX += (mouseX - dotX) * dotLerp;
        dotY += (mouseY - dotY) * dotLerp;
        
        ringX += (mouseX - ringX) * ringLerp;
        ringY += (mouseY - ringY) * ringLerp;
        
        dot.style.left = `${dotX}px`;
        dot.style.top = `${dotY}px`;
        
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
        
        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Hover interactions
    const interactiveSelectors = 'a, button, input, textarea, .project-card, .skills-card, .island-anchor, .start-project-btn';
    
    function addHoverListeners() {
        const elements = document.querySelectorAll(interactiveSelectors);
        
        elements.forEach(elem => {
            // Avoid adding multiple listeners if re-called
            if (elem.dataset.cursorBound) return;
            elem.dataset.cursorBound = 'true';
            
            elem.addEventListener('mouseenter', (e) => {
                cursor.classList.add('hovering');
                
                // Color shifting logic
                let themeColor = 'var(--color-white)';
                let glowColor = 'rgba(255, 255, 255, 0.8)';
                
                // Find nearest color reference
                const target = e.currentTarget;
                if (target.closest('[data-color="parth"]') || target.classList.contains('parth-btn') || target.closest('#anchor-parth')) {
                    themeColor = 'var(--color-parth)';
                    glowColor = 'rgba(0, 212, 255, 0.8)';
                } else if (target.closest('[data-color="pranav"]') || target.classList.contains('pranav-btn') || target.closest('#anchor-pranav')) {
                    themeColor = 'var(--color-pranav)';
                    glowColor = 'rgba(155, 89, 245, 0.8)';
                } else if (target.closest('[data-color="bhumi"]') || target.classList.contains('bhumi-btn') || target.closest('#anchor-bhumi')) {
                    themeColor = 'var(--color-bhumi)';
                    glowColor = 'rgba(255, 107, 53, 0.8)';
                }
                
                dot.style.backgroundColor = themeColor;
                dot.style.boxShadow = `0 0 16px ${glowColor}`;
                ring.style.borderColor = themeColor;
            });
            
            elem.addEventListener('mouseleave', () => {
                cursor.classList.remove('hovering');
                
                // Reset to default
                dot.style.backgroundColor = 'var(--color-white)';
                dot.style.boxShadow = '0 0 12px rgba(255, 255, 255, 0.8)';
                ring.style.borderColor = 'var(--color-white)';
            });
        });
    }

    addHoverListeners();
    
    // Periodically update listeners for dynamically added nodes
    setInterval(addHoverListeners, 1500);

    // Click trigger animation
    window.addEventListener('mousedown', () => {
        cursor.classList.add('active');
        
        setTimeout(() => {
            cursor.classList.remove('active');
        }, 200);
    });
});
