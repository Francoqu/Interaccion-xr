import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';

export class AccessibilityManager {
    constructor(scene, renderer) {
        this.scene = scene;
        this.renderer = renderer;

        this.highContrastEnabled = false;
        this.subtitlesEnabled = true;

        this.originalMaterials = new Map();

        this.subtitleGroup = new THREE.Group();
        this.scene.add(this.subtitleGroup);

        this.menuGroup = new THREE.Group();
        this.scene.add(this.menuGroup);

        // Load font for 3D text (asynchronous, but we handle it simply here)
        const loader = new FontLoader();
        // Fallback to basic canvas text if font doesn't load or use a simple sprite approach
        // For robustness and critical accessibility compliance (WCAG), we'll use Canvas Sprites for text as they are clearer and easier to billboard.
    }

    createMenu() {
        // Floating Menu Container
        const menuGeometry = new THREE.PlaneGeometry(1.5, 1);
        const menuMaterial = new THREE.MeshBasicMaterial({ color: 0x222222, side: THREE.DoubleSide });
        const menuMesh = new THREE.Mesh(menuGeometry, menuMaterial);

        // Position menu to the left/side of the user initially
        this.menuGroup.position.set(-1.5, 1.5, -2);
        this.menuGroup.rotation.y = Math.PI / 4;
        this.menuGroup.add(menuMesh);

        // Button 1: High Contrast
        this.createButton("High Contrast", 0.3, (active) => this.toggleHighContrast(active));

        // Button 2: Subtitles
        this.createButton("Subtitles", -0.3, (active) => this.toggleSubtitles(active));
    }

    createButton(label, yOffset, callback) {
        // Simple visual button representation
        const btnGeo = new THREE.PlaneGeometry(1, 0.2);
        const btnMat = new THREE.MeshBasicMaterial({ color: 0x444444 });
        const button = new THREE.Mesh(btnGeo, btnMat);
        button.position.set(0, yOffset, 0.05); // Slightly raised
        button.name = "Btn_" + label;

        // Label Texture
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, 128, 48);
        const texture = new THREE.CanvasTexture(canvas);
        const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.25), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
        labelMesh.position.set(0, 0, 0.01);
        button.add(labelMesh);

        /*
        // TODO: Attach interaction event listener
        // Since InteractionManager handles inputs, we need a way to link them.
        // For now, we expose the button mesh to be interactive if we advanced the InteractionManager to support it.
        // Or we make this manager check intersections itself (not ideal for modularity).
        // Best approach: InteractionManager checks "Interactive" group.
        */

        this.menuGroup.add(button);
    }

    toggleHighContrast(active) {
        this.highContrastEnabled = !this.highContrastEnabled;

        this.scene.traverse((object) => {
            if (object.isMesh && object.name !== 'line') { // Exclude controller lines
                if (this.highContrastEnabled) {
                    // Save original
                    if (!this.originalMaterials.has(object.uuid)) {
                        this.originalMaterials.set(object.uuid, object.material);
                    }
                    // Apply High Contrast (Black/White/Yellow)
                    const hcMaterial = new THREE.MeshBasicMaterial({
                        color: 0xffff00, // Yellow for high visibility
                        wireframe: false
                    });
                    // Simple heuristic: lighter objects become white, darker become black/yellow?
                    // Or just make everything distinct.
                    object.material = hcMaterial;
                } else {
                    // Restore
                    if (this.originalMaterials.has(object.uuid)) {
                        object.material = this.originalMaterials.get(object.uuid);
                    }
                }
            }
        });

        if (this.highContrastEnabled) {
            this.scene.background = new THREE.Color(0x000000); // Pure black background
        } else {
            this.scene.background = new THREE.Color(0x202020); // Default
        }
    }

    toggleSubtitles(active) {
        this.subtitlesEnabled = !this.subtitlesEnabled;
        this.subtitleGroup.visible = this.subtitlesEnabled;
    }

    showSubtitle(text, positionVector) {
        if (!this.subtitlesEnabled) return;

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        context.font = 'Bold 30px Arial';
        const metrics = context.measureText(text);
        const width = metrics.width + 20;
        const height = 50;

        canvas.width = width;
        canvas.height = height;

        // High Contrast Background for readability (WCAG AAA)
        context.fillStyle = 'rgba(0, 0, 0, 0.9)';
        context.fillRect(0, 0, width, height);

        context.fillStyle = '#FFFFFF';
        context.font = 'Bold 30px Arial';
        context.fillText(text, 10, 35);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);

        sprite.position.copy(positionVector);
        sprite.position.y += 0.5; // Float above source
        sprite.scale.set(width / 100, height / 100, 1);

        this.subtitleGroup.add(sprite);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            this.subtitleGroup.remove(sprite);
            material.dispose();
            texture.dispose();
        }, 3000);
    }
}
