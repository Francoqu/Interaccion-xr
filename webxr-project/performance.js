export class PerformanceManager {
    constructor() {
        this.fpsPanel = this.createFPSPanel();
        this.frames = 0;
        this.lastTime = performance.now();
        this.fps = 60;
    }

    createFPSPanel() {
        const div = document.createElement('div');
        div.style.position = 'absolute';
        div.style.left = '10px';
        div.style.top = '10px';
        div.style.color = '#00ff00';
        div.style.backgroundColor = 'rgba(0,0,0,0.5)';
        div.style.padding = '5px';
        div.style.fontFamily = 'monospace';
        div.style.zIndex = '1000';
        div.style.pointerEvents = 'none'; // Don't block interactions
        div.innerHTML = 'FPS: --';
        document.body.appendChild(div);
        return div;
    }

    update() {
        this.frames++;
        const time = performance.now();

        if (time >= this.lastTime + 1000) {
            this.fps = (this.frames * 1000) / (time - this.lastTime);
            this.lastTime = time;
            this.frames = 0;

            // Update UI
            this.fpsPanel.textContent = `FPS: ${Math.round(this.fps)}`;

            // Dynamic Quality Adjustment Logic (Simple)
            if (this.fps < 30) {
                this.fpsPanel.style.color = 'red';
                // Trigger low quality mode signal if needed
                // console.warn('Low FPS detected');
            } else if (this.fps < 50) {
                this.fpsPanel.style.color = 'yellow';
            } else {
                this.fpsPanel.style.color = '#00ff00';
            }
        }
    }

    disposeResource(resource) {
        if (resource) {
            if (resource.geometry) resource.geometry.dispose();
            if (resource.material) {
                if (Array.isArray(resource.material)) {
                    resource.material.forEach(m => m.dispose());
                } else {
                    resource.material.dispose();
                }
            }
            if (resource.texture) resource.texture.dispose();
        }
    }
}
