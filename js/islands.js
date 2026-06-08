/* 3RD LEVEL - HIGH-FIDELITY 4K 3D LOW-POLY ISLANDS GENERATOR */

window.buildIslands = function() {
    if (!scene) return;

    // Visual specifications for each member's island
    const config = [
        {
            id: 'bhumi',
            color: 0xFF6B35,
            basePos: { x: 0, y: -4, z: 2 },
            radius: 2.8,
            height: 2.0,
            floatDelay: 0
        },
        {
            id: 'pranav',
            color: 0x9B59F5,
            basePos: { x: 7, y: 3.5, z: -4 },
            radius: 2.4,
            height: 1.8,
            floatDelay: 4
        },
        {
            id: 'parth',
            color: 0x00D4FF,
            basePos: { x: -7, y: 3.5, z: -4 },
            radius: 2.4,
            height: 1.8,
            floatDelay: 2
        }
    ];

    config.forEach(cfg => {
        const islandGroup = new THREE.Group();
        islandGroup.position.set(cfg.basePos.x, cfg.basePos.y, cfg.basePos.z);

        // 1. Core Faceted base cylinder (low poly, 7 segments)
        const radialSegments = 7;
        const heightSegments = 3;
        const rockGeom = new THREE.CylinderGeometry(
            cfg.radius,
            cfg.radius * 0.15, // Tapered cone
            cfg.height,
            radialSegments,
            heightSegments
        );

        // Displace rock geometry base vertices systematically to look faceted and organic
        const position = rockGeom.attributes.position;
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const y = position.getY(i);
            const z = position.getZ(i);
            const isTop = y > (cfg.height / 2 - 0.05);
            
            // Only deform the bottom and middle edges to keep the top cap clean
            if (!isTop) {
                const angle = Math.atan2(z, x);
                const jagFactor = 1.0 + (Math.sin(angle * 3) * 0.15 + Math.cos(angle * 5) * 0.08);
                position.setX(i, x * jagFactor);
                position.setZ(i, z * jagFactor);
                position.setY(i, y + (Math.random() - 0.5) * 0.08 * cfg.height);
            }
        }
        rockGeom.computeVertexNormals();

        const rockMat = new THREE.MeshPhongMaterial({
            color: 0x24242d,
            specular: 0x555566,
            shininess: 40,
            flatShading: true
        });
        const mainRockMesh = new THREE.Mesh(rockGeom, rockMat);
        mainRockMesh.castShadow = true;
        mainRockMesh.receiveShadow = true;
        islandGroup.add(mainRockMesh);

        // 2. Moss Turf Cap with River Channel
        const turfGroup = new THREE.Group();
        turfGroup.position.y = cfg.height / 2;
        
        const capMat = new THREE.MeshPhongMaterial({
            color: 0x2d5016, // Mossy Green
            specular: 0x112205,
            shininess: 10,
            flatShading: true
        });

        // Left grass bank
        const leftBankGeom = new THREE.BoxGeometry(cfg.radius * 0.8, 0.12, cfg.radius * 1.8);
        const leftBank = new THREE.Mesh(leftBankGeom, capMat);
        leftBank.position.set(-cfg.radius * 0.55, 0.06, 0);
        turfGroup.add(leftBank);

        // Right grass bank
        const rightBankGeom = new THREE.BoxGeometry(cfg.radius * 0.8, 0.12, cfg.radius * 1.8);
        const rightBank = new THREE.Mesh(rightBankGeom, capMat);
        rightBank.position.set(cfg.radius * 0.55, 0.06, 0);
        turfGroup.add(rightBank);

        // Blue river channel running through center
        const riverGeom = new THREE.BoxGeometry(cfg.radius * 0.35, 0.06, cfg.radius * 2.0);
        const riverMat = new THREE.MeshPhongMaterial({
            color: 0x0099ff,
            emissive: cfg.color,
            emissiveIntensity: 1.5,
            specular: 0xffffff,
            shininess: 120,
            transparent: true,
            opacity: 0.85
        });
        const river = new THREE.Mesh(riverGeom, riverMat);
        river.position.set(0, 0.04, 0);
        turfGroup.add(river);

        islandGroup.add(turfGroup);

        // 3. 3D Glowing Waterfalls cascading from river ends
        createWebGLWaterfalls(islandGroup, cfg.radius, cfg.height, cfg.color);

        // 4. Detailed 3D Studio Office Workspaces (Rendered exactly like the solo reference model)
        create3DStudioWorkspace(islandGroup, cfg.id, cfg.color, cfg.height / 2 + 0.12);

        // Add to scene
        scene.add(islandGroup);

        // Register global reference for overlays coordinate tracker
        islandsData.push({
            id: cfg.id,
            mesh: islandGroup,
            baseY: cfg.basePos.y,
            color: cfg.color
        });

        // GSAP float loop
        gsap.to(islandGroup.position, {
            y: cfg.basePos.y + 0.5,
            duration: 5.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: cfg.floatDelay
        });

        // Bind interactions
        setupHoverInteractions(cfg.id, islandGroup, cfg.basePos.y);
    });
};

function createWebGLWaterfalls(group, radius, height, color) {
    const wfPositions = [
        { z: radius * 0.95, x: 0, rotY: 0 },
        { z: -radius * 0.95, x: 0, rotY: Math.PI }
    ];

    const waterfallGlowMaterial = new THREE.MeshPhongMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 2.2,
        specular: 0xffffff,
        shininess: 120,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide
    });

    wfPositions.forEach(pos => {
        const wfWidth = 0.6;
        const wfHeight = height * 2.8;
        const wfGeom = new THREE.PlaneGeometry(wfWidth, wfHeight);
        const wfMesh = new THREE.Mesh(wfGeom, waterfallGlowMaterial);
        
        wfMesh.position.set(pos.x, -wfHeight / 2 + height / 2 + 0.05, pos.z);
        wfMesh.rotation.y = pos.rotY;
        group.add(wfMesh);

        // Flow ripple oscillation
        gsap.ticker.add(() => {
            wfMesh.position.y += Math.sin(Date.now() * 0.05) * 0.002;
        });
    });
}

// Reusable detailed studio workspace generator matching the solo reference model
function create3DStudioWorkspace(group, id, color, yOffset) {
    const studio = new THREE.Group();
    studio.position.y = yOffset;
    studio.scale.set(1.0, 1.0, 1.0);

    // Common wood and metal materials
    const darkWoodMat = new THREE.MeshPhongMaterial({ color: 0x473322, specular: 0x111111, shininess: 20, flatShading: true });
    const lightWoodMat = new THREE.MeshPhongMaterial({ color: 0x82654d, specular: 0x111111, shininess: 20, flatShading: true });
    const metalMat = new THREE.MeshPhongMaterial({ color: 0x1c1c24, specular: 0x777788, shininess: 100 });
    const screenEmissiveMat = new THREE.MeshPhongMaterial({ color: color, emissive: color, emissiveIntensity: 3.5, specular: 0xffffff, shininess: 120 });
    const plasticMat = new THREE.MeshPhongMaterial({ color: 0x0a0a0f, specular: 0x222233, shininess: 50 });
    
    // Glass Walls (Translucent panels)
    const glassMat = new THREE.MeshPhongMaterial({
        color: 0x00ffff,
        emissive: color,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.32,
        flatShading: true
    });

    // --- GROUND FLOOR ---
    // Floor board
    const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 1.2), lightWoodMat);
    groundFloor.position.y = 0.025;
    studio.add(groundFloor);

    // Columns / Timber columns (4 vertical beams)
    const pillarGeom = new THREE.BoxGeometry(0.06, 0.8, 0.06);
    const pillars = [
        { x: -0.75, z: -0.55 }, { x: 0.75, z: -0.55 },
        { x: -0.75, z: 0.55 }, { x: 0.75, z: 0.55 }
    ];
    pillars.forEach(p => {
        const pillar = new THREE.Mesh(pillarGeom, darkWoodMat);
        pillar.position.set(p.x, 0.4, p.z);
        studio.add(pillar);
    });

    // Ground Floor Workspace Desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.45), metalMat);
    desk.position.set(0.1, 0.28, -0.2);
    studio.add(desk);

    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.03), plasticMat);
    monitor.position.set(0.1, 0.44, -0.28);
    const display = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.24, 0.01), screenEmissiveMat);
    display.position.set(0.1, 0.44, -0.26);
    studio.add(monitor, display);

    // Diagonal Stairs leading up to first floor
    const stepsGroup = new THREE.Group();
    const stepGeom = new THREE.BoxGeometry(0.3, 0.03, 0.1);
    for (let s = 0; s < 6; s++) {
        const step = new THREE.Mesh(stepGeom, darkWoodMat);
        step.position.set(-0.9, 0.12 + s * 0.13, 0.38 - s * 0.14);
        stepsGroup.add(step);
    }
    studio.add(stepsGroup);

    // --- FIRST FLOOR ---
    // First Floor Board
    const firstFloor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 1.0), lightWoodMat);
    firstFloor.position.set(0.2, 0.8, 0);
    studio.add(firstFloor);

    // Glass Walls around first floor
    const g1 = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.58, 0.015), glassMat); g1.position.set(0.2, 1.09, -0.48);
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.58, 0.015), glassMat); g2.position.set(0.2, 1.09, 0.48);
    const g3 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.58, 0.96), glassMat); g3.position.set(0.78, 1.09, 0);
    studio.add(g1, g2, g3);

    // First Floor Drawing Table (tilted box)
    const drawTable = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.45), darkWoodMat);
    drawTable.position.set(0.2, 1.02, 0);
    drawTable.rotation.x = 0.25;
    studio.add(drawTable);

    // Slanted Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.04, 1.15), darkWoodMat);
    roof.position.set(0.1, 1.4, 0);
    roof.rotation.z = 0.15;
    studio.add(roof);

    // Seated Developer Silhouette on first floor
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), plasticMat);
    head.position.set(0.2, 1.2, 0.25);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.14), plasticMat);
    body.position.set(0.2, 1.05, 0.25);
    studio.add(head, body);

    // --- PROPS DETAILED FROM SOLO REFERENCE PAGE ---
    // 1. Camera on a Tripod (standing on grass cap)
    const tripod = new THREE.Group();
    tripod.position.set(-1.1, 0.05, 0.65);
    // 3 thin legs
    const legG = new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4);
    const l1 = new THREE.Mesh(legG, metalMat); l1.position.set(-0.06, 0.16, 0.03); l1.rotation.z = 0.25;
    const l2 = new THREE.Mesh(legG, metalMat); l2.position.set(0.06, 0.16, 0.03); l2.rotation.z = -0.25;
    const l3 = new THREE.Mesh(legG, metalMat); l3.position.set(0, 0.16, -0.06); l3.rotation.x = -0.25;
    // Camera body
    const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.08), plasticMat);
    camBox.position.y = 0.38;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 6), metalMat);
    lens.position.set(0, 0.38, 0.06);
    lens.rotation.x = Math.PI / 2;
    tripod.add(l1, l2, l3, camBox, lens);
    studio.add(tripod);

    // 2. Stand Drawing/Theory Boards (placed on ground floor cap)
    const boardGroup = new THREE.Group();
    boardGroup.position.set(1.0, 0.05, 0.4);
    boardGroup.rotation.y = -0.5;
    // Stand legs
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), darkWoodMat);
    bLeg.position.set(-0.25, 0.2, 0);
    const bLeg2 = bLeg.clone();
    bLeg2.position.x = 0.25;
    // Board panel
    const bPanel = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.04), plasticMat);
    bPanel.position.y = 0.45;
    // Glowing schematic face
    const bFace = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.01), screenEmissiveMat);
    bFace.position.set(0, 0.45, 0.02);
    boardGroup.add(bLeg, bLeg2, bPanel, bFace);
    studio.add(boardGroup);

    // 3. Hovering Low-Poly Clouds with themed custom symbols (drifting asynchronously)
    if (id === 'bhumi') {
        createFloatingCloudWithIcon(studio, -1.3, 1.4, 0, color, 'design');
        createFloatingCloudWithIcon(studio, 1.3, 1.6, -0.3, color, 'cart');
    } else if (id === 'pranav') {
        createFloatingCloudWithIcon(studio, -1.2, 1.4, -0.1, color, 'cloud');
        createFloatingCloudWithIcon(studio, 1.2, 1.6, 0.3, color, 'shield');
    } else {
        createFloatingCloudWithIcon(studio, -0.9, 1.4, -0.2, color, 'code');
        createFloatingCloudWithIcon(studio, 1.1, 1.6, 0.2, color, 'db');
    }

    group.add(studio);
}

// Low-poly cloud procedural generator
function createFloatingCloudWithIcon(parent, cx, cy, cz, glowColor, type) {
    const cloudGroup = new THREE.Group();
    cloudGroup.position.set(cx, cy, cz);

    const cloudMaterial = new THREE.MeshPhongMaterial({ color: 0xf5f5fa, specular: 0xffffff, shininess: 30, flatShading: true });
    
    // Composite cloud using 4 spheres
    const s1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), cloudMaterial);
    
    const s2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), cloudMaterial);
    s2.position.set(0.22, -0.04, 0.05);
    
    const s3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), cloudMaterial);
    s3.position.set(-0.22, -0.06, -0.05);
    
    const s4 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), cloudMaterial);
    s4.position.set(0.08, 0.14, -0.04);
    
    cloudGroup.add(s1, s2, s3, s4);

    // Glowing billboard icon in front
    const iconMat = new THREE.MeshPhongMaterial({
        color: glowColor,
        emissive: glowColor,
        emissiveIntensity: 2.2,
        specular: 0xffffff,
        shininess: 100,
        transparent: true,
        opacity: 0.95
    });

    let iconGeom;
    if (type === 'design') {
        iconGeom = new THREE.ConeGeometry(0.1, 0.25, 4);
    } else if (type === 'cart') {
        iconGeom = new THREE.TorusGeometry(0.08, 0.03, 5, 8);
    } else if (type === 'cloud') {
        iconGeom = new THREE.DodecahedronGeometry(0.09, 0);
    } else if (type === 'shield') {
        iconGeom = new THREE.ConeGeometry(0.09, 0.18, 3);
    } else if (type === 'code') {
        iconGeom = new THREE.OctahedronGeometry(0.09, 0);
    } else {
        iconGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.15, 6);
    }

    const iconMesh = new THREE.Mesh(iconGeom, iconMat);
    iconMesh.position.set(0, 0.04, 0.35);
    iconMesh.rotation.x = 0.25;
    cloudGroup.add(iconMesh);

    // Drifting float via GSAP
    gsap.to(cloudGroup.position, {
        y: cy + 0.12,
        duration: 3.5 + Math.random() * 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: Math.random() * -3
    });

    parent.add(cloudGroup);
}

function setupHoverInteractions(id, group, baseY) {
    const anchor = document.getElementById(`anchor-${id}`);
    if (!anchor) return;

    anchor.addEventListener('mouseenter', () => {
        // Island lifts Y position
        gsap.killTweensOf(group.position);
        gsap.to(group.position, {
            y: baseY + 0.8,
            duration: 0.5,
            ease: "power2.out"
        });

        // Glow intensity doubles
        if (pointLights[id]) {
            gsap.to(pointLights[id], {
                intensity: 4.5,
                duration: 0.5,
                ease: "power2.out"
            });
        }
    });

    anchor.addEventListener('mouseleave', () => {
        gsap.killTweensOf(group.position);
        
        // Pick up current float trajectory position
        gsap.to(group.position, {
            y: baseY,
            duration: 1.0,
            ease: "power2.inOut",
            onComplete: () => {
                // Resume float loop
                gsap.to(group.position, {
                    y: baseY + 0.5,
                    duration: 5.5,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut"
                });
            }
        });

        // Restore normal pointlights intensity
        if (pointLights[id]) {
            gsap.to(pointLights[id], {
                intensity: id === 'bhumi' ? 2.5 : 2.0,
                duration: 0.8,
                ease: "power2.inOut"
            });
        }
    });

    // Click transition
    anchor.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        const targetSection = document.getElementById(id);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Synchronously fire island building immediately if Three.js has already initialized the scene
document.addEventListener('DOMContentLoaded', () => {
    if (typeof scene !== 'undefined' && scene) {
        window.buildIslands();
    }
});
