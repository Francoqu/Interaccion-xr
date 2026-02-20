import * as THREE from 'three';

export class InteractionManager {
    constructor(scene, camera, renderer, accessibilityManager) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.accessibilityManager = accessibilityManager; // Integrated Accessibility

        this.raycaster = new THREE.Raycaster();
        this.workingMatrix = new THREE.Matrix4();

        this.interactiveObjects = []; // Scene objects
        this.uiObjects = []; // Menu buttons

        this.intersected = null;

        // Gaze Timer Variables
        this.gazeStartTime = 0;
        this.isGazing = false;
        this.gazeDuration = 10;
        this.eventTriggered = false;

        // UI Panel for feedback
        this.infoPanel = null;

        // Controller/Input source tracking
        this.controllers = [];
        this.setupControllers();
    }

    setupControllers() {
        // Standard WebXR controller setup
        const controller1 = this.renderer.xr.getController(0);
        this.scene.add(controller1);
        this.controllers.push(controller1);

        const controller2 = this.renderer.xr.getController(1);
        this.scene.add(controller2);
        this.controllers.push(controller2);

        // Add visual rays for debugging/user feedback
        const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
        const line = new THREE.Line(geometry);
        line.name = 'line';
        line.scale.z = 5;

        controller1.add(line.clone());
        controller2.add(line.clone());
    }

    setupEnvironment() {
        // Create the "Interactive Zone" - A Recycling Station Placeholder
        const geometry = new THREE.BoxGeometry(1, 2, 1);
        const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
        const recyclingStation = new THREE.Mesh(geometry, material);

        recyclingStation.position.set(0, 1, -3); // 3 meters in front
        recyclingStation.name = "RecyclingStation";

        this.scene.add(recyclingStation);
        this.interactiveObjects.push(recyclingStation);

        // Add a simple floor
        const floorGeo = new THREE.PlaneGeometry(20, 20);
        const floorMat = new THREE.MeshStandardMaterial({ color: 0x808080, roughness: 0.8 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        this.scene.add(floor);

        // Create the Info Panel (Hidden initially)
        this.createInfoPanel();
    }

    createInfoPanel() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const context = canvas.getContext('2d');

        // Background
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillRect(0, 0, 512, 256);

        // Border
        context.strokeStyle = '#00ffcc';
        context.lineWidth = 10;
        context.strokeRect(5, 5, 502, 246);

        // Text
        context.font = '40px Arial';
        context.fillStyle = 'white';
        context.textAlign = 'center';
        context.fillText('Eco-Station Active', 256, 100);
        context.font = '30px Arial';
        context.fillText('Thank you for observing!', 256, 160);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0 });

        const geometry = new THREE.PlaneGeometry(2, 1);
        this.infoPanel = new THREE.Mesh(geometry, material);
        this.infoPanel.position.set(0, 2.5, -3); // Above the station
        this.infoPanel.visible = false;

        this.scene.add(this.infoPanel);
    }

    update(delta, time) {
        this.handleRaycasting(time);
        this.updateGazeLogic(time);
    }

    handleRaycasting(time) {
        this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);

        // Interact with Scene Objects and UI Objects
        const intersects = this.raycaster.intersectObjects([...this.interactiveObjects, ...this.uiObjects]);

        if (intersects.length > 0) {
            const object = intersects[0].object;

            if (this.intersected !== object) {
                // New intersection
                this.intersected = object;
                this.onGazeStart(time, object);
            }
        } else {
            if (this.intersected) {
                // Lost intersection
                this.onGazeEnd();
                this.intersected = null;
            }
        }
    }

    onGazeStart(time, object) {
        this.isGazing = true;
        this.gazeStartTime = time;

        if (object.name === "RecyclingStation") {
            object.material.emissive.setHex(0x333333); // Visual cue: slight glow
            this.gazeDuration = 10; // Default gaze duration for interactive objects
        } else if (object.name.startsWith("Btn_")) {
            // Button Interaction (Immediate or short dwell?)
            // For menu, immediate click is often better with controller, but for gaze, a short dwell or click is needed.
            // Let's assume dwell for now for consistency, but shorter.
            object.material.color.setHex(0x00ff00); // Highlight button
            this.gazeDuration = 2; // Short dwell for buttons
        }

        console.log("Gaze Started on " + object.name);
    }

    onGazeEnd() {
        this.isGazing = false;
        this.eventTriggered = false; // Reset trigger so it can happen again? Or keep it triggered? 
        // Requirement says "Si el usuario mantiene la mirada... Activar...". Usually one-shot or resettable.
        // We'll reset purely visual state, but maybe keep the "eventTriggered" if it's a permanent narrative shift.
        // For this demo, let's allow it to reset to show the mechanic multiple times or just fade out.

        if (this.intersected) {
            this.intersected.material.emissive.setHex(0x000000);
        }

        // Hide panel if gaze lost? Or keep it?
        // Let's fade it out softly in the update loop or just hide it here for simplicity:
        this.hideInfoPanel();
    }

    updateGazeLogic(time) {
        if (this.isGazing && !this.eventTriggered && this.intersected) {
            const elapsed = time - this.gazeStartTime;

            // Progressive feedback
            if (this.intersected.name === "RecyclingStation") {
                const pulse = Math.sin(elapsed * 5) * 0.1 + 0.1;
                this.intersected.material.emissive.setScalar(pulse);
                this.gazeDuration = 10;
            } else if (this.intersected.name.startsWith("Btn_")) {
                this.gazeDuration = 2; // Ensure short duration for buttons
            }

            if (elapsed >= this.gazeDuration) {
                this.triggerNarrativeEvent(time);
            }
        }
    }

    triggerNarrativeEvent(time) {
        this.eventTriggered = true;

        if (this.intersected.name === "RecyclingStation") {
            // 1. Show Panel
            this.showInfoPanel();

            // 2. Add Subtitle (Accessibility)
            if (this.accessibilityManager) {
                this.accessibilityManager.showSubtitle("Eco-Station Verified: Sustainable Choice!", this.intersected.position);
            }

            // 3. Change Environment
            this.scene.background = new THREE.Color(0x004080);
            console.log("Narrative Event Triggered!");

        } else if (this.intersected.name.startsWith("Btn_")) {
            // Button Trigger
            if (this.intersected.name === "Btn_High Contrast") {
                this.accessibilityManager.toggleHighContrast();
            } else if (this.intersected.name === "Btn_Subtitles") {
                this.accessibilityManager.toggleSubtitles();
            }

            // Reset for button to allow re-toggle
            this.eventTriggered = false;
            this.gazeStartTime = time + 1; // Delay slightly
            this.intersected.material.color.setHex(0x444444); // Reset color logic needed
        }
    }

    showInfoPanel() {
        if (!this.infoPanel) return;
        this.infoPanel.visible = true;
        this.infoPanel.material.opacity = 1;
    }

    hideInfoPanel() {
        if (!this.infoPanel) return;
        // Simple instant hide for now, could be tweened
        this.infoPanel.visible = false;
        this.infoPanel.material.opacity = 0;

        // Reset background for demo re-usability
        this.scene.background = new THREE.Color(0x202020);
    }
}
