/**
 * Depth-First Search (DFS) Pathfinding Algorithm Implementation
 */
class DFSAlgorithm {
    constructor(graph) {
        this.graph = graph;
        this.reset();
    }

    initialize(startNode, endNode) {
        this.reset();
        this.startNode = startNode;
        this.endNode = endNode;
        this.stack = [startNode]; // Use an array as a stack
        this.frontier.add(startNode);
        this.previous[startNode] = null;
    }

    step() {
        if (this.stack.length === 0) {
            return { completed: true, node: null, pathFound: false };
        }

        this.currentNode = this.stack.pop();
        this.frontier.delete(this.currentNode);

        if (this.visited.has(this.currentNode)) {
             // Skip already visited nodes
            return this.step();
        }

        this.visited.add(this.currentNode);

        if (this.currentNode === this.endNode) {
            return { completed: true, node: this.currentNode, pathFound: true };
        }

        const connections = this.graph[this.currentNode].connections || {};
        // Get neighbors and process them in a consistent order (e.g., alphabetical)
        const neighbors = Object.keys(connections).sort().reverse(); 

        for (const neighbor of neighbors) {
            if (!this.visited.has(neighbor) && !this.frontier.has(neighbor)) {
                this.stack.push(neighbor);
                this.frontier.add(neighbor);
                this.previous[neighbor] = this.currentNode;
            }
        }
        
        return { completed: false, node: this.currentNode, pathFound: false };
    }

    reconstructPath(startNode, endNode) {
        const path = [];
        let current = endNode;
        while (current !== null) {
            path.unshift(current);
            current = this.previous[current];
        }
        return path[0] === startNode ? path : [];
    }

    getResult(startNode, endNode) {
        const path = this.reconstructPath(startNode, endNode);
        let distance = 0;
        if (path.length > 1) {
            for (let i = 0; i < path.length - 1; i++) {
                distance += this.graph[path[i]].connections[path[i + 1]];
            }
        }
        return {
            distance: path.length > 0 ? distance : -1,
            path: path,
            pathExists: path.length > 0,
        };
    }

    getCurrentState() {
        return {
            visited: new Set(this.visited),
            frontier: new Set(this.frontier), // Nodes currently in the stack
            currentNode: this.currentNode,
        };
    }

    reset() {
        this.stack = [];
        this.visited = new Set();
        this.frontier = new Set();
        this.previous = {};
        this.currentNode = null;
        this.startNode = null;
        this.endNode = null;
    }
}