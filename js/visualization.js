/**
 * Visualization Manager for Pathfinding Algorithms
 */
class PathfindingVisualizer {
    constructor(canvasId, cities) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.cities = cities;
        this.canvasPositions = {};
        this.animationSpeed = 500;

        this.colors = {
            unvisited: '#adb5bd',
            current: '#ffd93d',
            visited: '#6bcf7f',
            frontier: '#8e44ad', // NEW: for nodes in stack/queue
            startEnd: '#ff6b6b',
            shortestPath: '#4dabf7',
            connection: '#dee2e6',
            background: '#f8f9fa',
            text: '#2c3e50',
        };

        this.nodeRadius = 12;
        this.highlightRadius = 18;
        
        this.isAnimating = false;
        this.initializeCanvasPositions();
        this.render();
    }

    initializeCanvasPositions() {
        const bounds = this.getGeographicBounds();
        const padding = 50;
        const usableWidth = this.canvas.width - (padding * 2);
        const usableHeight = this.canvas.height - (padding * 2);

        for (const [cityName, cityData] of Object.entries(this.cities)) {
            const x = padding + ((cityData.lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * usableWidth;
            const y = padding + ((bounds.maxLat - cityData.lat) / (bounds.maxLat - bounds.minLat)) * usableHeight;
            this.canvasPositions[cityName] = { x: Math.round(x), y: Math.round(y) };
        }
    }

    getGeographicBounds() {
        const lats = Object.values(this.cities).map(city => city.lat);
        const lngs = Object.values(this.cities).map(city => city.lng);
        return {
            minLat: Math.min(...lats), maxLat: Math.max(...lats),
            minLng: Math.min(...lngs), maxLng: Math.max(...lngs),
        };
    }

    render(algorithmState = null) {
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawConnections();
        this.drawCities(algorithmState);
        this.drawCityLabels();
    }

    drawConnections() {
        const drawnConnections = new Set();
        for (const [cityName, cityData] of Object.entries(this.cities)) {
            const cityPos = this.canvasPositions[cityName];
            for (const connectedCity of Object.keys(cityData.connections || {})) {
                const connectionKey = [cityName, connectedCity].sort().join('-');
                if (drawnConnections.has(connectionKey)) continue;
                drawnConnections.add(connectionKey);

                const connectedPos = this.canvasPositions[connectedCity];
                if (!connectedPos) continue;

                this.ctx.beginPath();
                this.ctx.moveTo(cityPos.x, cityPos.y);
                this.ctx.lineTo(connectedPos.x, connectedPos.y);
                this.ctx.strokeStyle = this.colors.connection;
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
            }
        }
    }

    drawCities(algorithmState) {
        for (const cityName of Object.keys(this.cities)) {
            const position = this.canvasPositions[cityName];
            let color = this.colors.unvisited;
            let radius = this.nodeRadius;

            if (algorithmState) {
                if (algorithmState.path && algorithmState.path.includes(cityName)) {
                    color = this.colors.shortestPath;
                } else if (algorithmState.startNode === cityName || algorithmState.endNode === cityName) {
                    color = this.colors.startEnd;
                } else if (algorithmState.currentNode === cityName) {
                    color = this.colors.current;
                    radius = this.highlightRadius;
                } else if (algorithmState.visited && algorithmState.visited.has(cityName)) {
                    color = this.colors.visited;
                } else if (algorithmState.frontier && algorithmState.frontier.has(cityName)) {
                    color = this.colors.frontier; // Use frontier color
                }
            }

            this.ctx.beginPath();
            this.ctx.arc(position.x, position.y, radius, 0, 2 * Math.PI);
            this.ctx.fillStyle = color;
            this.ctx.fill();
        }
    }

    drawCityLabels() {
        this.ctx.font = '12px Inter, sans-serif';
        this.ctx.fillStyle = this.colors.text;
        this.ctx.textAlign = 'center';
        for (const [cityName, position] of Object.entries(this.canvasPositions)) {
            this.ctx.fillText(cityName, position.x, position.y + this.nodeRadius + 16);
        }
        this.ctx.textAlign = 'left';
    }

    drawShortestPath(path) {
        if (!path || path.length < 2) return;
        this.ctx.strokeStyle = this.colors.shortestPath;
        this.ctx.lineWidth = 6;
        this.ctx.lineCap = 'round';
        for (let i = 0; i < path.length - 1; i++) {
            const currentPos = this.canvasPositions[path[i]];
            const nextPos = this.canvasPositions[path[i + 1]];
            if (currentPos && nextPos) {
                this.ctx.beginPath();
                this.ctx.moveTo(currentPos.x, currentPos.y);
                this.ctx.lineTo(nextPos.x, nextPos.y);
                this.ctx.stroke();
            }
        }
    }

    async animateAlgorithm(algorithm, startNode, endNode, onStep) {
        this.isAnimating = true;
        algorithm.initialize(startNode, endNode); // Pass endNode for DFS

        let stepCount = 0;
        while (this.isAnimating) {
            const stepResult = algorithm.step();
            const currentState = algorithm.getCurrentState();
            currentState.startNode = startNode;
            currentState.endNode = endNode;

            this.render(currentState);
            if (onStep) onStep(stepResult, currentState, stepCount);

            if (stepResult.completed) {
                const result = algorithm.getResult(startNode, endNode);
                if (result.pathExists) {
                    currentState.path = result.path;
                    this.render(currentState);
                    this.drawShortestPath(result.path);
                }
                break;
            }
            stepCount++;
            await this.delay(this.animationSpeed);
        }
        this.isAnimating = false;
        return algorithm.getResult(startNode, endNode);
    }
    
    stopAnimation() { this.isAnimating = false; }
    setAnimationSpeed(speed) { this.animationSpeed = 1100 - (speed * 100); }
    clear() { this.stopAnimation(); this.render(); }
    delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
}