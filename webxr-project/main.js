import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { InteractionManager } from './interaction.js';
import { AccessibilityManager } from './accessibility.js';
import { PerformanceManager } from './performance.js';

// --- Global Variables ---
let camera, scene, renderer;
let interactionManager, accessibilityManager, performanceManager;
let clock;

init();
animate();

function init() {
    // 1. Scene Setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x202020);

    // 2. Camera Setup
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
    scene.add(camera); // Add camera to scene for HUD/UI attachment if needed

    // 3. Renderer Setup
    renderer = new THREE.WebGLRenderer({ antialias: true }); // Antialias enabled for quality, can be disabled for performance
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true; // Enable WebXR
    document.body.appendChild(renderer.domElement);

    // 4. VR Button
    document.body.appendChild(VRButton.createButton(renderer));

    // 5. Lighting (will be managed/modified by InteractionManager)
    const ambientLight = new THREE.AmbientLight(0x404040, 1.0); // Soft white light
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    // 6. Clock for animations
    clock = new THREE.Clock();

    // 7. Initialize Modules
    performanceManager = new PerformanceManager();

    accessibilityManager = new AccessibilityManager(scene, renderer);

    // Pass accessibilityManager to InteractionManager
    interactionManager = new InteractionManager(scene, camera, renderer, accessibilityManager);

    // 8. Event Listeners
    window.addEventListener('resize', onWindowResize);

    // Initialize interaction environment (Demo Objects)
    interactionManager.setupEnvironment();
    accessibilityManager.createMenu();

    // Add Menu Buttons to Interactive List
    // We need to extract the buttons from the group to add them to the raycaster target list
    accessibilityManager.menuGroup.traverse((child) => {
        if (child.isMesh && child.name.startsWith("Btn_")) {
            interactionManager.uiObjects.push(child);
        }
    });

}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    renderer.setAnimationLoop(render);
}

function render() {
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // Update Modules
    if (interactionManager) interactionManager.update(delta, time);
    // Accessibility manager might not need per-frame updates unless animating UI

    // Render Scene
    renderer.render(scene, camera);

    // Update Performance Stats
    if (performanceManager) performanceManager.update();
}
