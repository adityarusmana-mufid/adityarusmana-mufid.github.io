class RisingParticles {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 60;
        this.colors = ['#0055FF', '#44AAFF', '#0033BB', '#88CCFF'];
        
        this.resize();
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    init() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push(this.createParticle(true));
        }
    }
    
    createParticle(randomY = false) {
        const startY = randomY ? Math.random() * this.canvas.height : this.canvas.height + 10;
        return {
            x: Math.random() * this.canvas.width,
            y: startY,
            radius: Math.random() * 1.5 + 0.5,
            speedY: Math.random() * 0.8 + 0.2,
            speedX: (Math.random() - 0.5) * 0.3,
            opacity: 0,
            maxOpacity: Math.random() * 0.4 + 0.1,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            fadeInStart: this.canvas.height * 0.7,
            fadeOutStart: this.canvas.height * 0.3
        };
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach((particle, index) => {
            particle.y -= particle.speedY;
            particle.x += particle.speedX;
            
            const normalizedY = particle.y / this.canvas.height;
            
            if (normalizedY > 0.7) {
                particle.opacity = particle.maxOpacity * ((normalizedY - 0.7) / 0.3);
            } else if (normalizedY < 0.3) {
                particle.opacity = particle.maxOpacity * (normalizedY / 0.3);
            } else {
                particle.opacity = particle.maxOpacity;
            }
            
            particle.opacity = Math.max(0, Math.min(particle.opacity, particle.maxOpacity));
            
            if (particle.opacity > 0.01) {
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = particle.color;
                this.ctx.globalAlpha = particle.opacity;
                this.ctx.fill();
            }
            
            if (particle.y < -10) {
                this.particles[index] = this.createParticle(false);
            }
            
            if (particle.x < -20) particle.x = this.canvas.width + 20;
            if (particle.x > this.canvas.width + 20) particle.x = -20;
        });
        
        this.ctx.globalAlpha = 1;
        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RisingParticles('particles-bg');
});