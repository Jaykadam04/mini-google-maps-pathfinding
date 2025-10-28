/**
 * Dijkstra's Shortest Path Algorithm Implementation
 */
class DijkstraAlgorithm {
    constructor(graph) {
        this.graph = graph;
        this.reset();
    }

    initialize(startNode) {
        this.reset();
        for (const city in this.graph) {
            this.distances[city] = city === startNode ? 0 : Infinity;
            this.previous[city] = null;
            this.unvisited.add(city);
        }
    }

    step() {
        if (this.unvisited.size === 0) {
            return { completed: true, node: null };
        }

        this.currentNode = this.getMinDistanceNode();

        if (this.currentNode === null || this.distances[this.currentNode] === Infinity) {
            return { completed: true, node: this.currentNode, unreachable: true };
        }

        this.unvisited.delete(this.currentNode);
        this.visited.add(this.currentNode);
        this.visitOrder.push(this.currentNode);

        const connections = this.graph[this.currentNode].connections || {};
        for (const neighbor in connections) {
            if (this.unvisited.has(neighbor)) {
                const edgeWeight = connections[neighbor];
                const newDistance = this.distances[this.currentNode] + edgeWeight;
                if (newDistance < this.distances[neighbor]) {
                    this.distances[neighbor] = newDistance;
                    this.previous[neighbor] = this.currentNode;
                }
            }
        }
        return { completed: false, node: this.currentNode };
    }

    getMinDistanceNode() {
        let minNode = null;
        let minDistance = Infinity;
        for (const node of this.unvisited) {
            if (this.distances[node] < minDistance) {
                minDistance = this.distances[node];
                minNode = node;
            }
        }
        return minNode;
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
        const distance = this.distances[endNode];
        return {
            distance: distance === Infinity ? -1 : distance,
            path: path,
            pathExists: path.length > 0 && distance !== Infinity,
        };
    }

    getCurrentState() {
        // For Dijkstra, unvisited nodes are the "frontier"
        return {
            distances: { ...this.distances },
            visited: new Set(this.visited),
            frontier: new Set(this.unvisited),
            currentNode: this.currentNode,
        };
    }

    reset() {
        this.distances = {};
        this.previous = {};
        this.visited = new Set();
        this.unvisited = new Set();
        this.visitOrder = [];
        this.currentNode = null;
    }
}