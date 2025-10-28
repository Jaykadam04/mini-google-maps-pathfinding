/**
 * Main Application Logic for Pathfinding Visualizer
 */
document.addEventListener('DOMContentLoaded', () => {
    class PathfindingApp {
        constructor() {
            this.cities = this.getCityData();
            this.dijkstra = new DijkstraAlgorithm(this.cities);
            this.dfs = new DFSAlgorithm(this.cities);
            this.visualizer = new PathfindingVisualizer('mapCanvas', this.cities);
            
            this.isRunning = false;
            this.selectedAlgorithm = this.dijkstra; // Default
            
            this.initializeUI();
            this.setupEventListeners();
        }

        getCityData() {
            // In a real app, this would be fetched. For simplicity, it's included here.
            return { "Mumbai": { "lat": 19.0760, "lng": 72.8777, "connections": {"Pune": 148.99, "Ahmedabad": 491.84, "Chennai": 1166.44} }, "Delhi": { "lat": 28.7041, "lng": 77.1025, "connections": {"Jaipur": 279.34, "Lucknow": 499.36, "Hyderabad": 1273.28} }, "Bangalore": { "lat": 12.9716, "lng": 77.5946, "connections": {"Chennai": 346.02, "Hyderabad": 569.48, "Kolkata": 1870.55, "Ahmedabad": 1219.83} }, "Pune": { "lat": 18.5204, "lng": 73.8567, "connections": {"Mumbai": 148.99, "Hyderabad": 559.34, "Jaipur": 940.67} }, "Chennai": { "lat": 13.0827, "lng": 80.2707, "connections": {"Bangalore": 346.02, "Hyderabad": 625.28, "Mumbai": 1166.44, "Lucknow": 1672.63} }, "Hyderabad": { "lat": 17.3850, "lng": 78.4867, "connections": {"Bangalore": 569.48, "Chennai": 625.28, "Pune": 559.34, "Delhi": 1273.28, "Kolkata": 1474.06} }, "Kolkata": { "lat": 22.5726, "lng": 88.3639, "connections": {"Lucknow": 984.91, "Bangalore": 1870.55, "Hyderabad": 1474.06, "Mumbai": 1953.04} }, "Ahmedabad": { "lat": 23.0225, "lng": 72.5714, "connections": {"Mumbai": 491.84, "Jaipur": 389.56, "Bangalore": 1219.83} }, "Jaipur": { "lat": 26.9124, "lng": 75.7873, "connections": {"Delhi": 279.34, "Ahmedabad": 389.56, "Pune": 940.67} }, "Lucknow": { "lat": 26.8467, "lng": 80.9462, "connections": {"Delhi": 499.36, "Kolkata": 984.91, "Chennai": 1672.63} } };
        }

        initializeUI() {
            const cityNames = Object.keys(this.cities);
            const startSelect = document.getElementById('startCity');
            const endSelect = document.getElementById('endCity');
            cityNames.forEach(name => {
                startSelect.add(new Option(name, name));
                endSelect.add(new Option(name, name));
            });
            startSelect.value = 'Pune';
            endSelect.value = 'Kolkata';
            this.updateAlgorithmUI();
        }

        setupEventListeners() {
            document.getElementById('findPathBtn').addEventListener('click', () => this.runPathfinding());
            document.getElementById('resetBtn').addEventListener('click', () => this.reset());
            document.getElementById('animationSpeed').addEventListener('input', e => this.visualizer.setAnimationSpeed(parseInt(e.target.value)));
            
            document.querySelectorAll('input[name="algorithm"]').forEach(radio => {
                radio.addEventListener('change', e => {
                    this.selectedAlgorithm = (e.target.value === 'dfs') ? this.dfs : this.dijkstra;
                    this.updateAlgorithmUI();
                    this.reset();
                });
            });

             document.getElementById('mapCanvas').addEventListener('click', (event) => {
                const rect = event.target.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;
                this.handleCanvasCityClick(x, y);
            });
        }
        
        handleCanvasCityClick(x, y) {
            let clickedCity = null;
            for (const [cityName, pos] of Object.entries(this.visualizer.canvasPositions)) {
                const distance = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
                if (distance <= this.visualizer.nodeRadius) {
                    clickedCity = cityName;
                    break;
                }
            }

            if (clickedCity) {
                const startSelect = document.getElementById('startCity');
                const endSelect = document.getElementById('endCity');
                // Simple logic: first click sets start, second sets end
                if (startSelect.value === endSelect.value || startSelect.value === clickedCity) {
                    endSelect.value = clickedCity;
                } else {
                    startSelect.value = clickedCity;
                }
            }
        }

        async runPathfinding() {
            if (this.isRunning) return;
            this.reset();
            
            const startCity = document.getElementById('startCity').value;
            const endCity = document.getElementById('endCity').value;
            if (startCity === endCity) {
                alert('Start and end cities must be different.');
                return;
            }

            this.isRunning = true;
            this.updateButtonStates();
            
            const result = await this.visualizer.animateAlgorithm(this.selectedAlgorithm, startCity, endCity, (step, state, count) => {
                this.updateAlgorithmInfo('Running', state.currentNode || '-', count + 1);
                if (this.selectedAlgorithm === this.dijkstra) {
                    this.updateDistanceTable(state);
                }
            });

            this.displayFinalResults(result);
            this.isRunning = false;
            this.updateButtonStates();
        }

        displayFinalResults(result) {
            if (result.pathExists) {
                this.updateAlgorithmInfo('Completed', result.path[result.path.length-1], 'Done');
                this.updatePathDetails(result);
            } else {
                this.updateAlgorithmInfo('Completed', 'No path found', 'Done');
                 this.updatePathDetails(null, "No path exists between the selected cities.");
            }
        }
        
        reset() {
            this.isRunning = false;
            this.visualizer.clear();
            this.selectedAlgorithm.reset();
            this.updateButtonStates();
            this.updateAlgorithmInfo('Ready', '-', 0);
            this.updatePathDetails(null);
            if (this.selectedAlgorithm === this.dijkstra) {
                 this.updateDistanceTable();
            }
        }

        updateButtonStates() {
            document.getElementById('findPathBtn').disabled = this.isRunning;
        }

        updateAlgorithmInfo(status, node, step) {
            document.getElementById('status').textContent = status;
            document.getElementById('currentNode').textContent = node;
            document.getElementById('currentStep').textContent = step;
        }
        
        updateAlgorithmUI() {
            const isDijkstra = this.selectedAlgorithm === this.dijkstra;
            document.getElementById('dijkstra-panel').classList.toggle('hidden', !isDijkstra);
        }

        updateDistanceTable(state = null) {
            const table = document.getElementById('distanceTable');
            table.innerHTML = '';
            Object.keys(this.cities).sort().forEach(cityName => {
                const row = document.createElement('div');
                row.className = 'distance-row';
                const dist = state ? state.distances[cityName] : Infinity;
                
                if(state) {
                    if (state.currentNode === cityName) row.classList.add('current');
                    else if (state.visited.has(cityName)) row.classList.add('visited');
                }

                row.innerHTML = `
                    <span class="city-name">${cityName}</span>
                    <span class="distance-value">${dist === Infinity ? '∞' : dist.toFixed(0)} km</span>
                `;
                table.appendChild(row);
            });
        }
        
        updatePathDetails(result, message = "Select cities and run algorithm.") {
            const distEl = document.getElementById('pathDistance');
            const routeEl = document.getElementById('pathRoute');

            if (result && result.pathExists) {
                distEl.textContent = `Distance: ${result.distance.toFixed(2)} km`;
                routeEl.textContent = `Route: ${result.path.join(' → ')}`;
            } else {
                distEl.textContent = 'Distance: -';
                routeEl.textContent = `Route: ${message}`;
            }
        }
    }

    // Initialize the application
    window.pathfindingApp = new PathfindingApp();
});