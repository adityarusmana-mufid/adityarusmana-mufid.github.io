class NeuralNetwork {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.nodes = [];
        this.connections = [];
        this.nodeCount = 45;
        this.connectionDistance = 140;
        this.mouse = { x: null, y: null };
        this.time = 0;
        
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
    }
    
    init() {
        for (let i = 0; i < this.nodeCount; i++) {
            const angle = (i / this.nodeCount) * Math.PI * 2;
            const radius = Math.min(this.canvas.width, this.canvas.height) * 0.25;
            
            this.nodes.push({
                x: this.canvas.width / 2 + Math.cos(angle) * radius * (0.8 + Math.random() * 0.4),
                y: this.canvas.height / 2 + Math.sin(angle) * radius * (0.8 + Math.random() * 0.4),
                originX: this.canvas.width / 2 + Math.cos(angle) * radius,
                originY: this.canvas.height / 2 + Math.sin(angle) * radius,
                vx: 0,
                vy: 0,
                radius: Math.random() * 2 + 1.5,
                baseRadius: Math.random() * 2 + 1.5,
                pulseOffset: Math.random() * Math.PI * 2,
                pulseSpeed: Math.random() * 0.015 + 0.008,
                breatheOffset: Math.random() * Math.PI * 2
            });
        }
    }
    
    updateNodes() {
        this.time += 0.016;
        
        this.nodes.forEach(node => {
            const breathe = Math.sin(this.time * 0.5 + node.breatheOffset) * 15;
            const targetX = node.originX + Math.cos(this.time * 0.3 + node.pulseOffset) * breathe;
            const targetY = node.originY + Math.sin(this.time * 0.3 + node.pulseOffset) * breathe;
            
            node.x += (targetX - node.x) * 0.02;
            node.y += (targetY - node.y) * 0.02;
            
            node.vx *= 0.95;
            node.vy *= 0.95;
            
            node.x += node.vx;
            node.y += node.vy;
            
            const pulse = Math.sin(this.time * 2 + node.pulseOffset);
            node.radius = node.baseRadius * (0.7 + 0.6 * (pulse * 0.5 + 0.5));
            
            if (this.mouse.x !== null) {
                const dx = this.mouse.x - node.x;
                const dy = this.mouse.y - node.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 180) {
                    const force = (180 - dist) / 180;
                    node.vx -= (dx / dist) * force * 0.3;
                    node.vy -= (dy / dist) * force * 0.3;
                }
            }
        });
    }
    
    drawConnections() {
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const nodeA = this.nodes[i];
                const nodeB = this.nodes[j];
                
                const dx = nodeB.x - nodeA.x;
                const dy = nodeB.y - nodeA.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < this.connectionDistance) {
                    const opacity = Math.pow(1 - dist / this.connectionDistance, 1.5) * 0.5;
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(nodeA.x, nodeA.y);
                    this.ctx.lineTo(nodeB.x, nodeB.y);
                    
                    const gradient = this.ctx.createLinearGradient(
                        nodeA.x, nodeA.y, nodeB.x, nodeB.y
                    );
                    gradient.addColorStop(0, `rgba(0, 85, 255, ${opacity})`);
                    gradient.addColorStop(1, `rgba(0, 50, 180, ${opacity * 0.4})`);
                    
                    this.ctx.strokeStyle = gradient;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }
    }
    
    drawNodes() {
        this.nodes.forEach(node => {
            const pulseOpacity = 0.4 + 0.5 * Math.sin(this.time * 2 + node.pulseOffset);
            
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 85, 255, ${pulseOpacity})`;
            this.ctx.fill();
            
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius * 2.5, 0, Math.PI * 2);
            const gradient = this.ctx.createRadialGradient(
                node.x, node.y, 0,
                node.x, node.y, node.radius * 2.5
            );
            gradient.addColorStop(0, `rgba(0, 85, 255, ${pulseOpacity * 0.25})`);
            gradient.addColorStop(1, 'transparent');
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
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