class NeuralNetwork {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.nodes = [];
        this.connections = [];
        this.nodeCount = 80;
        this.connectionDistance = 130;
        this.sphereRadius = Math.min(window.innerWidth, window.innerHeight) * 0.18;
        this.mouse = { x: null, y: null };
        this.time = 0;
        this.rotationX = 0.3;
        this.rotationY = 0;
        
        this.resize();
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        window.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.sphereRadius = Math.min(this.canvas.width, this.canvas.height) * 0.28;
    }
    
    init() {
        const phi = Math.PI * (3 - Math.sqrt(5));
        
        for (let i = 0; i < this.nodeCount; i++) {
            const y = 1 - (i / (this.nodeCount - 1)) * 2;
            const radiusAtY = Math.sqrt(1 - y * y);
            const theta = phi * i;
            
            const x = Math.cos(theta) * radiusAtY;
            const z = Math.sin(theta) * radiusAtY;
            
            this.nodes.push({
                x: x * this.sphereRadius,
                y: y * this.sphereRadius,
                z: z * this.sphereRadius,
                baseX: x * this.sphereRadius,
                baseY: y * this.sphereRadius,
                baseZ: z * this.sphereRadius,
                vx: 0,
                vy: 0,
                vz: 0,
                radius: Math.random() * 2 + 1.5,
                baseRadius: Math.random() * 2 + 1.5,
                pulseOffset: Math.random() * Math.PI * 2,
                pulseSpeed: Math.random() * 0.015 + 0.008
            });
        }
    }
    
    project(x, y, z) {
        const scale = 1 + z / (this.sphereRadius * 2);
        return {
            x: this.canvas.width / 2 + x * scale,
            y: this.canvas.height / 2 + y * scale,
            scale: scale,
            z: z
        };
    }
    
    rotateY(x, y, z, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            x: x * cos - z * sin,
            y: y,
            z: x * sin + z * cos
        };
    }
    
    rotateX(x, y, z, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            x: x,
            y: y * cos - z * sin,
            z: y * sin + z * cos
        };
    }
    
    updateNodes() {
        this.time += 0.016;
        
        const targetRotY = this.mouse.x !== null 
            ? (this.mouse.x - this.canvas.width / 2) * 0.0008 
            : Math.sin(this.time * 0.2) * 0.3;
        const targetRotX = this.mouse.y !== null 
            ? (this.mouse.y - this.canvas.height / 2) * 0.0008 
            : 0.3 + Math.sin(this.time * 0.15) * 0.1;
        
        this.rotationY += (targetRotY - this.rotationY) * 0.02;
        this.rotationX += (targetRotX - this.rotationX) * 0.02;
        
        this.nodes.forEach(node => {
            let rx = node.baseX;
            let ry = node.baseY;
            let rz = node.baseZ;
            
            const breathe = Math.sin(this.time * 0.8 + node.pulseOffset) * 8;
            rx *= 1 + breathe / this.sphereRadius;
            ry *= 1 + breathe / this.sphereRadius;
            rz *= 1 + breathe / this.sphereRadius;
            
            let rotated = this.rotateY(rx, ry, rz, this.rotationY);
            rotated = this.rotateX(rotated.x, rotated.y, rotated.z, this.rotationX);
            
            node.x += (rotated.x - node.x) * 0.08;
            node.y += (rotated.y - node.y) * 0.08;
            node.z += (rotated.z - node.z) * 0.08;
            
            node.vx *= 0.92;
            node.vy *= 0.92;
            node.vz *= 0.92;
            
            if (this.mouse.x !== null) {
                const proj = this.project(node.x, node.y, node.z);
                const dx = this.mouse.x - proj.x;
                const dy = this.mouse.y - proj.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 200) {
                    const force = (200 - dist) / 200;
                    node.vx += (dx / dist) * force * 0.4;
                    node.vy += (dy / dist) * force * 0.4;
                }
            }
            
            node.x += node.vx;
            node.y += node.vy;
            node.z += node.vz;
            
            const pulse = Math.sin(this.time * 2 + node.pulseOffset);
            node.radius = node.baseRadius * (0.7 + 0.6 * (pulse * 0.5 + 0.5));
        });
    }
    
    drawConnections() {
        const projectedNodes = this.nodes.map(node => this.project(node.x, node.y, node.z));
        
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const nodeA = this.nodes[i];
                const nodeB = this.nodes[j];
                
                const dx = nodeB.x - nodeA.x;
                const dy = nodeB.y - nodeA.y;
                const dz = nodeB.z - nodeA.z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                
                if (dist < this.connectionDistance) {
                    const projA = projectedNodes[i];
                    const projB = projectedNodes[j];
                    
                    const avgZ = (projA.z + projB.z) / 2;
                    const depthFactor = (avgZ + this.sphereRadius) / (this.sphereRadius * 2);
                    const opacity = Math.pow(1 - dist / this.connectionDistance, 1.5) * 0.6 * depthFactor;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(projA.x, projA.y);
                    this.ctx.lineTo(projB.x, projB.y);
                    
                    const gradient = this.ctx.createLinearGradient(
                        projA.x, projA.y, projB.x, projB.y
                    );
                    gradient.addColorStop(0, `rgba(0, 85, 255, ${opacity})`);
                    gradient.addColorStop(1, `rgba(0, 50, 180, ${opacity * 0.5})`);
                    
                    this.ctx.strokeStyle = gradient;
                    this.ctx.lineWidth = 1.2;
                    this.ctx.stroke();
                }
            }
        }
    }
    
    drawNodes() {
        this.nodes.forEach(node => {
            const proj = this.project(node.x, node.y, node.z);
            const depthFactor = (proj.z + this.sphereRadius) / (this.sphereRadius * 2);
            const pulseOpacity = (0.4 + 0.5 * Math.sin(this.time * 2 + node.pulseOffset)) * depthFactor;
            
            this.ctx.beginPath();
            this.ctx.arc(proj.x, proj.y, node.radius * proj.scale, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 85, 255, ${pulseOpacity})`;
            this.ctx.fill();
            
            if (depthFactor > 0.5) {
                this.ctx.beginPath();
                this.ctx.arc(proj.x, proj.y, node.radius * 3 * proj.scale, 0, Math.PI * 2);
                const gradient = this.ctx.createRadialGradient(
                    proj.x, proj.y, 0,
                    proj.x, proj.y, node.radius * 3 * proj.scale
                );
                gradient.addColorStop(0, `rgba(30, 40, 70, ${pulseOpacity * 0.25})`);
                gradient.addColorStop(1, 'transparent');
                this.ctx.fillStyle = gradient;
                this.ctx.fill();
            }
        });
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.updateNodes();
        this.drawConnections();
        this.drawNodes();
        
        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new NeuralNetwork('neural-bg');
});