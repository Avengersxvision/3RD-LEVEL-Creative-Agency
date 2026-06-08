/* 3RD LEVEL - THREE.JS ENGINE SETUP, PEDESTAL AND CAMERA CONTROL */

// Global scene variables
let scene, camera, renderer;
let centerThreeMesh;
let pedestalGroup; // Declared globally for scroll triggers access
let pointLights = {};
const islandsData = []; // Populated by islands.js

// Camera interpolation targets
const cameraState = {
    x: 0,
    y: 2,
    z: 18,
    lookAtX: 0,
    lookAtY: 0.5,
    lookAtZ: -2
};

const lookAtVector = new THREE.Vector3(0, 0.5, -2);

function initThree() {
    const container = document.getElementById('webgl-container');
    
    // 1. Setup Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000005, 0.015);

    // 2. Setup Camera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(cameraState.x, cameraState.y, cameraState.z);

    // 3. Setup Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 4. Lights (High Contrast for Low-Poly 3D Depth)
    // Reduce ambient light significantly from 0.95 to 0.28 to prevent washing out shadow facets
    const ambientLight = new THREE.AmbientLight(0x09091f, 0.28);
    scene.add(ambientLight);

    // Boost directional key light to cast deep shadows on the back facets of the rocks
    const dirLight = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight.position.set(12, 24, 12);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Individual island under-glow lights (PointLights)
    // Bhumi (Amber-Orange)
    pointLights.bhumi = new THREE.PointLight(0xFF6B35, 2.5, 75);
    pointLights.bhumi.position.set(0, -5.5, 2);
    scene.add(pointLights.bhumi);

    // Pranav (Electric Purple)
    pointLights.pranav = new THREE.PointLight(0x9B59F5, 2.0, 75);
    pointLights.pranav.position.set(7, 2.0, -4);
    scene.add(pointLights.pranav);

    // Parth (Neon Cyan)
    pointLights.parth = new THREE.PointLight(0x00D4FF, 2.0, 75);
    pointLights.parth.position.set(-7, 2.0, -4);
    scene.add(pointLights.parth);

    // 5. Giant Metallic "3" Numeral in Center
    createChromeThree();

    // 6. Pedestal Platform & Crystals
    createPedestal();

    // 7. Event Listeners
    window.addEventListener('resize', onWindowResize);
    
    // 8. Trigger Child WebGL Component Initializations (Prevents Script Race Conditions)
    if (typeof window.initAtmosphere === 'function') {
        window.initAtmosphere();
    }
    if (typeof window.buildIslands === 'function') {
        window.buildIslands();
    }
    if (typeof window.initScrollTriggers === 'function') {
        window.initScrollTriggers();
    }

    // Start Animation Loop
    animate();
}

function createChromeThree() {
    // Drawn blocky/technical stylized shape of "3"
    const shape = new THREE.Shape();
    
    // Drawing geometry coordinate markers
    shape.moveTo(-1.6, 3.2);
    shape.lineTo(1.6, 3.2);
    shape.lineTo(1.6, 0.6);
    shape.lineTo(0.2, 0.6);
    shape.lineTo(0.2, -0.6);
    shape.lineTo(1.6, -0.6);
    shape.lineTo(1.6, -3.2);
    shape.lineTo(-1.6, -3.2);
    shape.lineTo(-1.6, -2.0);
    shape.lineTo(0.4, -2.0);
    shape.lineTo(0.4, -0.9);
    shape.lineTo(-0.8, -0.9);
    shape.lineTo(-0.8, 0.9);
    shape.lineTo(0.4, 0.9);
    shape.lineTo(0.4, 2.0);
    shape.lineTo(-1.6, 2.0);
    shape.closePath();

    const extrudeSettings = {
        depth: 0.6,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.1,
        bevelThickness: 0.1
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center(); // Center the geometry

    // Shiny MeshPhongMaterial - reflect lights to look silver/metallic without envMap
    const material = new THREE.MeshPhongMaterial({
        color: 0xeeeeee,
        specular: 0xffffff,
        shininess: 120,
        flatShading: true
    });

    centerThreeMesh = new THREE.Mesh(geometry, material);
    
    // Scale down to 0.45 so it fits beautifully in the center without blocking islands
    centerThreeMesh.scale.set(0.45, 0.45, 0.45);
    centerThreeMesh.position.set(0, 0.4, -2);
    centerThreeMesh.castShadow = true;
    centerThreeMesh.receiveShadow = true;
    scene.add(centerThreeMesh);
}

function createPedestal() {
    pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.3, -2);

    // 1. Core platform (cylinder) - scaled down radius to 1.3/1.4
    const baseGeom = new THREE.CylinderGeometry(1.3, 1.4, 0.25, 12);
    const baseMat = new THREE.MeshPhongMaterial({
        color: 0x14141d,
        specular: 0x555566,
        shininess: 80,
        flatShading: true
    });
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    pedestalGroup.add(baseMesh);

    // 2. Glowing inner ring
    const ringGeom = new THREE.CylinderGeometry(1.15, 1.15, 0.05, 12);
    const ringMat = new THREE.MeshPhongMaterial({
        color: 0x9B59F5,
        emissive: 0x9B59F5,
        emissiveIntensity: 3.0,
        transparent: true,
        opacity: 0.9,
        flatShading: true
    });
    const ringMesh = new THREE.Mesh(ringGeom, ringMat);
    ringMesh.position.y = 0.14;
    pedestalGroup.add(ringMesh);

    // 3. Small crystal shards around the base
    const crystalColors = [0x00D4FF, 0x9B59F5, 0xFF6B35];
    const crystalCount = 6;
    for (let i = 0; i < crystalCount; i++) {
        const radius = Math.random() * 0.1 + 0.06;
        const height = Math.random() * 0.4 + 0.2;
        const geom = new THREE.ConeGeometry(radius, height, 4);
        
        const color = crystalColors[i % crystalColors.length];
        const mat = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 2.2,
            specular: 0xffffff,
            shininess: 100,
            transparent: true,
            opacity: 0.95,
            flatShading: true
        });

        const crystal = new THREE.Mesh(geom, mat);
        
        // Position in circle around pedestal edge
        const angle = (i / crystalCount) * Math.PI * 2;
        const dist = 1.25;
        crystal.position.set(Math.cos(angle) * dist, 0.05, Math.sin(angle) * dist);
        
        // Tilt crystals outward
        crystal.rotation.x = Math.sin(angle) * 0.4;
        crystal.rotation.z = -Math.cos(angle) * 0.4;
        crystal.rotation.y = angle;

        pedestalGroup.add(crystal);
    }

    scene.add(pedestalGroup);
}

// Coordinate projection helper
const tempV = new THREE.Vector3();
function updateHTMLOverlays() {
    islandsData.forEach(island => {
        if (!island.mesh) return;
        
        // Copy 3D position vector
        tempV.copy(island.mesh.position);
        
        // Adjust vertically based on target label positioning
        tempV.y += 1.3;
        
        // Project onto camera clip plane
        tempV.project(camera);
        
        // Map to screen percentages (pixels)
        const x = (tempV.x * 0.5 + 0.5) * window.innerWidth;
        const y = (tempV.y * -0.5 + 0.5) * window.innerHeight;
        
        const anchor = document.getElementById(`anchor-${island.id}`);
        if (anchor) {
            // Hide if behind the camera or if island scale is 0 (disappeared in contact)
            if (tempV.z > 1 || island.mesh.scale.x === 0) {
                anchor.style.display = 'none';
            } else {
                anchor.style.display = 'block';
                anchor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
            }
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Render loop
function animate() {
    requestAnimationFrame(animate);
    
    // Slow rotational float for center numeral "3"
    if (centerThreeMesh) {
        centerThreeMesh.rotation.y += 0.005;
        if (centerThreeMesh.scale.x > 0) {
            centerThreeMesh.position.y = 0.4 + Math.sin(Date.now() * 0.001) * 0.1;
        }
    }

    // Synchronize lookAt vector smoothly
    lookAtVector.x += (cameraState.lookAtX - lookAtVector.x) * 0.1;
    lookAtVector.y += (cameraState.lookAtY - lookAtVector.y) * 0.1;
    lookAtVector.z += (cameraState.lookAtZ - lookAtVector.z) * 0.1;

    // Apply camera values
    camera.position.set(cameraState.x, cameraState.y, cameraState.z);
    camera.lookAt(lookAtVector);
    
    // Sync DOM Overlays
    updateHTMLOverlays();
    
    renderer.render(scene, camera);
}

// Launch Three.js when page is ready
document.addEventListener('DOMContentLoaded', () => {
    initThree();
});
