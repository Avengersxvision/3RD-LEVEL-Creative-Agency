/* 3RD LEVEL - GPU OPTIMIZED STARS AND WEBGL ASTEROIDS */

window.initAtmosphere = function() {
    if (!scene) return;

    const isMobile = window.innerWidth <= 768;
    const totalStars = isMobile ? 800 : 3000;
    const totalAsteroids = isMobile ? 6 : 20;

    // 1. Generate Twinkling Stars in WebGL (GPU-accelerated)
    const starGroupsCount = 3;
    const starsPerGroup = Math.floor(totalStars / starGroupsCount);
    
    for (let g = 0; g < starGroupsCount; g++) {
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starsPerGroup * 3);
        
        for (let i = 0; i < starsPerGroup; i++) {
            const radius = Math.random() * 150 + 50;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);
            
            starPositions[i * 3] = x;
            starPositions[i * 3 + 1] = y;
            starPositions[i * 3 + 2] = z;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: Math.random() * 0.35 + 0.15,
            transparent: true,
            opacity: 0.65 + (Math.random() * 0.35),
            sizeAttenuation: true
        });
        
        const starPoints = new THREE.Points(starGeometry, starMaterial);
        scene.add(starPoints);
        
        // Twinkle loop via GSAP
        gsap.to(starMaterial, {
            opacity: 0.15,
            duration: 2 + g * 1.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: g * 0.8
        });
    }

    // 2. Generate Jagged low-poly Asteroids in WebGL
    const colors = [0x00D4FF, 0x9B59F5, 0xFF6B35, 0x33333f];
    
    for (let i = 0; i < totalAsteroids; i++) {
        const radius = Math.random() * 0.5 + 0.15;
        const geom = new THREE.DodecahedronGeometry(radius, 0);
        
        // Displace shard vertices
        const position = geom.attributes.position;
        const count = position.count;
        for (let v = 0; v < count; v++) {
            const vx = position.getX(v);
            const vy = position.getY(v);
            const vz = position.getZ(v);
            
            position.setX(v, vx + (Math.random() - 0.5) * 0.12 * radius);
            position.setY(v, vy + (Math.random() - 0.5) * 0.12 * radius);
            position.setZ(v, vz + (Math.random() - 0.5) * 0.12 * radius);
        }
        geom.computeVertexNormals();

        const themeColor = colors[i % colors.length];
        const mat = new THREE.MeshPhongMaterial({
            color: 0x101017,
            emissive: themeColor,
            emissiveIntensity: themeColor === 0x33333f ? 0.05 : 0.45,
            specular: 0x555566,
            shininess: 30,
            flatShading: true
        });
        
        const asteroidMesh = new THREE.Mesh(geom, mat);
        
        // Random distribution around scene margins
        const x = (Math.random() - 0.5) * 60;
        const y = (Math.random() - 0.5) * 45;
        const z = (Math.random() - 0.5) * 45 - 8;
        
        asteroidMesh.position.set(x, y, z);
        scene.add(asteroidMesh);
        
        // Animate rotation
        const rotateSpeedX = (Math.random() - 0.5) * 0.015;
        const rotateSpeedY = (Math.random() - 0.5) * 0.015;
        const rotateSpeedZ = (Math.random() - 0.5) * 0.015;
        
        gsap.ticker.add(() => {
            asteroidMesh.rotation.x += rotateSpeedX;
            asteroidMesh.rotation.y += rotateSpeedY;
            asteroidMesh.rotation.z += rotateSpeedZ;
        });
    }

    // 3. Animate HTML Nebula Blobs slowly using GSAP
    const blobs = document.querySelectorAll('.nebula-blob');
    blobs.forEach((blob, index) => {
        const driftX = (Math.random() - 0.5) * 120;
        const driftY = (Math.random() - 0.5) * 120;
        const duration = 22 + index * 4;
        
        gsap.to(blob, {
            x: `+=${driftX}`,
            y: `+=${driftY}`,
            scale: 1.1,
            duration: duration,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
    });
};

// Synchronously fire atmosphere generation immediately if Three.js has already initialized the scene
document.addEventListener('DOMContentLoaded', () => {
    if (typeof scene !== 'undefined' && scene) {
        window.initAtmosphere();
    }
});
