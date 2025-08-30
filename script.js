// Variables globales
let chart = null;
let feasibleRegion = [];
let intersectionPoints = [];
let vertices = [];

// Clase para representar una restricción
class Constraint {
    constructor(a1, a2, inequality, b) {
        this.a1 = parseFloat(a1);
        this.a2 = parseFloat(a2);
        this.inequality = inequality;
        this.b = parseFloat(b);
    }

    // Evalúa si un punto satisface la restricción
    satisfies(x1, x2) {
        const value = this.a1 * x1 + this.a2 * x2;
        switch (this.inequality) {
            case '<=': return value <= this.b + 1e-10;
            case '>=': return value >= this.b - 1e-10;
            case '=': return Math.abs(value - this.b) < 1e-10;
            default: return false;
        }
    }

    // Encuentra la intersección con otra restricción
    intersectWith(other) {
        const det = this.a1 * other.a2 - this.a2 * other.a1;
        if (Math.abs(det) < 1e-10) return null; // Líneas paralelas

        const x1 = (this.b * other.a2 - other.b * this.a2) / det;
        const x2 = (this.a1 * other.b - other.a1 * this.b) / det;
        
        return { x1, x2 };
    }

    // Obtiene puntos para dibujar la línea
    getLinePoints(minX, maxX, minY, maxY) {
        const points = [];
        const margin = (maxX - minX) * 0.1; // Margen para extender las líneas
        
        // Extender los límites para que las líneas se vean completas
        const extendedMinX = minX - margin;
        const extendedMaxX = maxX + margin;
        const extendedMinY = minY - margin;
        const extendedMaxY = maxY + margin;
        
        // Intersección con x = extendedMinX
        if (Math.abs(this.a2) > 1e-10) {
            const y = (this.b - this.a1 * extendedMinX) / this.a2;
            points.push({ x: extendedMinX, y });
        }
        
        // Intersección con x = extendedMaxX
        if (Math.abs(this.a2) > 1e-10) {
            const y = (this.b - this.a1 * extendedMaxX) / this.a2;
            points.push({ x: extendedMaxX, y });
        }
        
        // Intersección con y = extendedMinY
        if (Math.abs(this.a1) > 1e-10) {
            const x = (this.b - this.a2 * extendedMinY) / this.a1;
            points.push({ x, y: extendedMinY });
        }
        
        // Intersección con y = extendedMaxY
        if (Math.abs(this.a1) > 1e-10) {
            const x = (this.b - this.a2 * extendedMaxY) / this.a1;
            points.push({ x, y: extendedMaxY });
        }
        
        // Filtrar puntos que están dentro del área visible extendida
        const validPoints = points.filter(p => 
            p.x >= extendedMinX && p.x <= extendedMaxX && 
            p.y >= extendedMinY && p.y <= extendedMaxY
        );
        
        // Si es una línea vertical u horizontal
        if (Math.abs(this.a2) < 1e-10) {
            // Línea vertical: a1*x = b
            const x = this.b / this.a1;
            return [{ x, y: extendedMinY }, { x, y: extendedMaxY }];
        }
        
        if (Math.abs(this.a1) < 1e-10) {
            // Línea horizontal: a2*y = b
            const y = this.b / this.a2;
            return [{ x: extendedMinX, y }, { x: extendedMaxX, y }];
        }
        
        // Tomar solo los primeros 2 puntos únicos
        const uniquePoints = [];
        validPoints.forEach(point => {
            const isDuplicate = uniquePoints.some(p => 
                Math.abs(p.x - point.x) < 1e-10 && Math.abs(p.y - point.y) < 1e-10
            );
            if (!isDuplicate && uniquePoints.length < 2) {
                uniquePoints.push(point);
            }
        });
        
        return uniquePoints;
    }

    toString() {
        return `${this.a1}x₁ + ${this.a2}x₂ ${this.inequality} ${this.b}`;
    }
}

// Función para agregar una nueva restricción
function addConstraint() {
    const container = document.getElementById('constraints-container');
    const constraintDiv = document.createElement('div');
    constraintDiv.className = 'constraint';
    
    constraintDiv.innerHTML = `
        <input type="number" class="a1" placeholder="a₁" value="1" step="any">
        <span>x₁ + </span>
        <input type="number" class="a2" placeholder="a₂" value="1" step="any">
        <span>x₂ </span>
        <select class="inequality">
            <option value="<=">&le;</option>
            <option value=">=">&ge;</option>
            <option value="=">=</option>
        </select>
        <input type="number" class="b" placeholder="b" value="0" step="any">
        <button type="button" class="remove-constraint" onclick="removeConstraint(this)">✕</button>
    `;
    
    container.appendChild(constraintDiv);
}

// Función para remover una restricción
function removeConstraint(button) {
    const constraintDiv = button.parentElement;
    constraintDiv.remove();
}

// Función para limpiar todos los campos
function clearAll() {
    // Limpiar función objetivo
    document.getElementById('c1').value = '';
    document.getElementById('c2').value = '';
    document.getElementById('optimization-type').value = 'max';
    
    // Limpiar restricciones
    const container = document.getElementById('constraints-container');
    container.innerHTML = '';
    
    // Agregar una restricción vacía
    addConstraint();
    
    // Limpiar resultados
    document.getElementById('results').innerHTML = '<p>Ingresa los datos del problema y presiona "Resolver" para ver los resultados.</p>';
    document.getElementById('intersections-list').innerHTML = '';
    document.getElementById('vertices-list').innerHTML = '';
    
    // Limpiar gráfico
    if (chart) {
        chart.destroy();
        chart = null;
    }
}

// Función para cargar un ejemplo
function loadExample() {
    // Ejemplo: Maximizar Z = 3x₁ + 2x₂
    // Sujeto a: x₁ + x₂ ≤ 8, 2x₁ + x₂ ≤ 10, x₁ ≥ 0, x₂ ≥ 0
    
    document.getElementById('c1').value = '3';
    document.getElementById('c2').value = '2';
    document.getElementById('optimization-type').value = 'max';
    
    const container = document.getElementById('constraints-container');
    container.innerHTML = `
        <div class="constraint">
            <input type="number" class="a1" placeholder="a₁" value="1" step="any">
            <span>x₁ + </span>
            <input type="number" class="a2" placeholder="a₂" value="1" step="any">
            <span>x₂ </span>
            <select class="inequality">
                <option value="<=" selected>&le;</option>
                <option value=">=">&ge;</option>
                <option value="=">=</option>
            </select>
            <input type="number" class="b" placeholder="b" value="8" step="any">
            <button type="button" class="remove-constraint" onclick="removeConstraint(this)">✕</button>
        </div>
        <div class="constraint">
            <input type="number" class="a1" placeholder="a₁" value="2" step="any">
            <span>x₁ + </span>
            <input type="number" class="a2" placeholder="a₂" value="1" step="any">
            <span>x₂ </span>
            <select class="inequality">
                <option value="<=" selected>&le;</option>
                <option value=">=">&ge;</option>
                <option value="=">=</option>
            </select>
            <input type="number" class="b" placeholder="b" value="10" step="any">
            <button type="button" class="remove-constraint" onclick="removeConstraint(this)">✕</button>
        </div>
        <div class="constraint">
            <input type="number" class="a1" placeholder="a₁" value="1" step="any">
            <span>x₁ + </span>
            <input type="number" class="a2" placeholder="a₂" value="0" step="any">
            <span>x₂ </span>
            <select class="inequality">
                <option value="<=">&le;</option>
                <option value=">=" selected>&ge;</option>
                <option value="=">=</option>
            </select>
            <input type="number" class="b" placeholder="b" value="0" step="any">
            <button type="button" class="remove-constraint" onclick="removeConstraint(this)">✕</button>
        </div>
        <div class="constraint">
            <input type="number" class="a1" placeholder="a₁" value="0" step="any">
            <span>x₁ + </span>
            <input type="number" class="a2" placeholder="a₂" value="1" step="any">
            <span>x₂ </span>
            <select class="inequality">
                <option value="<=">&le;</option>
                <option value=">=" selected>&ge;</option>
                <option value="=">=</option>
            </select>
            <input type="number" class="b" placeholder="b" value="0" step="any">
            <button type="button" class="remove-constraint" onclick="removeConstraint(this)">✕</button>
        </div>
    `;
}

// Función para obtener los datos del formulario
function getFormData() {
    const c1 = parseFloat(document.getElementById('c1').value) || 0;
    const c2 = parseFloat(document.getElementById('c2').value) || 0;
    const optimizationType = document.getElementById('optimization-type').value;
    
    const constraints = [];
    const constraintDivs = document.querySelectorAll('.constraint');
    
    constraintDivs.forEach(div => {
        const a1 = parseFloat(div.querySelector('.a1').value) || 0;
        const a2 = parseFloat(div.querySelector('.a2').value) || 0;
        const inequality = div.querySelector('.inequality').value;
        const b = parseFloat(div.querySelector('.b').value) || 0;
        
        if (a1 !== 0 || a2 !== 0) {
            constraints.push(new Constraint(a1, a2, inequality, b));
        }
    });
    
    return { c1, c2, optimizationType, constraints };
}

// Función para calcular puntos de intersección
function calculateIntersections(constraints) {
    const intersections = [];
    
    for (let i = 0; i < constraints.length; i++) {
        for (let j = i + 1; j < constraints.length; j++) {
            const point = constraints[i].intersectWith(constraints[j]);
            if (point) {
                intersections.push({
                    point,
                    constraints: [i, j],
                    description: `${constraints[i].toString()} ∩ ${constraints[j].toString()}`
                });
            }
        }
    }
    
    return intersections;
}

// Función para verificar si un punto está en la región factible
function isInFeasibleRegion(point, constraints) {
    return constraints.every(constraint => constraint.satisfies(point.x1, point.x2));
}

// Función para ordenar vértices en sentido antihorario (para formar polígono convexo)
function sortVerticesCounterClockwise(vertices) {
    if (vertices.length <= 2) return vertices;
    
    // Encontrar el centroide
    const centroid = {
        x1: vertices.reduce((sum, v) => sum + v.x1, 0) / vertices.length,
        x2: vertices.reduce((sum, v) => sum + v.x2, 0) / vertices.length
    };
    
    // Ordenar por ángulo desde el centroide
    return vertices.sort((a, b) => {
        const angleA = Math.atan2(a.x2 - centroid.x2, a.x1 - centroid.x1);
        const angleB = Math.atan2(b.x2 - centroid.x2, b.x1 - centroid.x1);
        return angleA - angleB;
    });
}

// Función para encontrar los vértices de la región factible
function findVertices(constraints, intersections) {
    const vertices = [];
    
    intersections.forEach(intersection => {
        if (isInFeasibleRegion(intersection.point, constraints)) {
            vertices.push(intersection.point);
        }
    });
    
    // Remover vértices duplicados
    const uniqueVertices = [];
    vertices.forEach(vertex => {
        const isDuplicate = uniqueVertices.some(v => 
            Math.abs(v.x1 - vertex.x1) < 1e-10 && Math.abs(v.x2 - vertex.x2) < 1e-10
        );
        if (!isDuplicate) {
            uniqueVertices.push(vertex);
        }
    });
    
    return uniqueVertices;
}

// Función para evaluar la función objetivo
function evaluateObjective(point, c1, c2) {
    return c1 * point.x1 + c2 * point.x2;
}

// Función para encontrar la solución óptima
function findOptimalSolution(vertices, c1, c2, optimizationType) {
    if (vertices.length === 0) return null;
    
    let optimalPoint = vertices[0];
    let optimalValue = evaluateObjective(optimalPoint, c1, c2);
    
    vertices.forEach(vertex => {
        const value = evaluateObjective(vertex, c1, c2);
        
        if (optimizationType === 'max' && value > optimalValue) {
            optimalPoint = vertex;
            optimalValue = value;
        } else if (optimizationType === 'min' && value < optimalValue) {
            optimalPoint = vertex;
            optimalValue = value;
        }
    });
    
    return { point: optimalPoint, value: optimalValue };
}

// Función para crear el gráfico
function createChart(constraints, vertices, optimalSolution, c1, c2) {
    const ctx = document.getElementById('chart').getContext('2d');
    
    if (chart) {
        chart.destroy();
    }
    
    // Calcular límites del gráfico de manera más inteligente
    let maxCoord = 15;
    let minCoord = -1;
    
    if (vertices.length > 0) {
        const allCoords = vertices.flatMap(v => [v.x1, v.x2]);
        maxCoord = Math.max(15, Math.ceil(Math.max(...allCoords) * 1.2));
        minCoord = Math.min(-1, Math.floor(Math.min(...allCoords)) - 1);
    }
    
    // Crear datasets
    const datasets = [];
    
    // Colores distintivos para las restricciones
    const constraintColors = [
        '#FF6B6B', // Rojo suave
        '#4ECDC4', // Verde azulado
        '#45B7D1', // Azul
        '#F9CA24', // Amarillo
        '#6C5CE7', // Púrpura
        '#A55EEA', // Violeta
        '#FD79A8', // Rosa
        '#00B894'  // Verde
    ];
    
    // Líneas de restricción con mejor visualización
    constraints.forEach((constraint, index) => {
        const linePoints = constraint.getLinePoints(minCoord, maxCoord, minCoord, maxCoord);
        if (linePoints.length >= 2) {
            const color = constraintColors[index % constraintColors.length];
            datasets.push({
                label: `${constraint.toString()}`,
                data: linePoints,
                borderColor: color,
                backgroundColor: 'transparent',
                borderWidth: 3,
                pointRadius: 0,
                showLine: true,
                tension: 0,
                borderDash: constraint.inequality === '=' ? [10, 5] : []
            });
        }
    });
    
    // Región factible (polígono)
    if (vertices.length > 2) {
        // Ordenar vértices para formar un polígono convexo
        const sortedVertices = sortVerticesCounterClockwise(vertices);
        
        datasets.push({
            label: 'Región Factible',
            data: [...sortedVertices.map(v => ({ x: v.x1, y: v.x2 })), 
                   { x: sortedVertices[0].x1, y: sortedVertices[0].x2 }], // Cerrar el polígono
            borderColor: 'rgba(46, 204, 113, 0.8)',
            backgroundColor: 'rgba(46, 204, 113, 0.2)',
            borderWidth: 2,
            pointRadius: 0,
            showLine: true,
            fill: true,
            tension: 0
        });
    }
    
    // Vértices de la región factible
    if (vertices.length > 0) {
        datasets.push({
            label: 'Vértices',
            data: vertices.map(v => ({ x: v.x1, y: v.x2 })),
            borderColor: '#E74C3C',
            backgroundColor: '#E74C3C',
            borderWidth: 3,
            pointRadius: 8,
            showLine: false,
            pointStyle: 'circle'
        });
    }
    
    // Punto óptimo con mejor visualización
    if (optimalSolution) {
        datasets.push({
            label: `Óptimo: (${optimalSolution.point.x1.toFixed(2)}, ${optimalSolution.point.x2.toFixed(2)}) Z=${optimalSolution.value.toFixed(2)}`,
            data: [{ x: optimalSolution.point.x1, y: optimalSolution.point.x2 }],
            borderColor: '#F39C12',
            backgroundColor: '#F39C12',
            borderWidth: 4,
            pointRadius: 12,
            showLine: false,
            pointStyle: 'star'
        });
    }
    
    // Línea de la función objetivo que pasa por el punto óptimo
    if (optimalSolution && (c1 !== 0 || c2 !== 0)) {
        const objectivePoints = [];
        
        if (Math.abs(c2) > 1e-10) {
            // Línea no vertical
            objectivePoints.push(
                { x: minCoord, y: (optimalSolution.value - c1 * minCoord) / c2 },
                { x: maxCoord, y: (optimalSolution.value - c1 * maxCoord) / c2 }
            );
        } else {
            // Línea vertical
            objectivePoints.push(
                { x: optimalSolution.value / c1, y: minCoord },
                { x: optimalSolution.value / c1, y: maxCoord }
            );
        }
        
        datasets.push({
            label: `Función Objetivo: Z = ${c1}x₁ + ${c2}x₂ = ${optimalSolution.value.toFixed(2)}`,
            data: objectivePoints,
            borderColor: '#8E44AD',
            backgroundColor: 'transparent',
            borderWidth: 3,
            borderDash: [8, 4],
            pointRadius: 0,
            showLine: true,
            tension: 0
        });
    }
    
    chart = new Chart(ctx, {
        type: 'scatter',
        data: { datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'nearest'
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'x₁',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    min: minCoord,
                    max: maxCoord,
                    grid: {
                        color: 'rgba(0,0,0,0.1)',
                        lineWidth: 1
                    },
                    ticks: {
                        stepSize: Math.ceil((maxCoord - minCoord) / 10)
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'x₂',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    min: minCoord,
                    max: maxCoord,
                    grid: {
                        color: 'rgba(0,0,0,0.1)',
                        lineWidth: 1
                    },
                    ticks: {
                        stepSize: Math.ceil((maxCoord - minCoord) / 10)
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 11
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Programación Lineal - Método Gráfico',
                    font: {
                        size: 16,
                        weight: 'bold'
                    },
                    padding: 20
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.parsed;
                            if (context.dataset.label.includes('Óptimo')) {
                                return `${context.dataset.label}`;
                            }
                            return `${context.dataset.label}: (${point.x.toFixed(3)}, ${point.y.toFixed(3)})`;
                        }
                    }
                }
            }
        }
    });
}

// Función para mostrar resultados
function displayResults(intersections, vertices, optimalSolution, optimizationType, c1, c2) {
    // Mostrar puntos de intersección
    const intersectionsList = document.getElementById('intersections-list');
    intersectionsList.innerHTML = '';
    
    if (intersections.length === 0) {
        intersectionsList.innerHTML = '<p>No se encontraron puntos de intersección.</p>';
    } else {
        intersections.forEach((intersection, index) => {
            const isFeasible = isInFeasibleRegion(intersection.point, getFormData().constraints);
            const pointDiv = document.createElement('div');
            pointDiv.className = 'point-item';
            pointDiv.style.borderLeft = isFeasible ? '4px solid #38b2ac' : '4px solid #e53e3e';
            pointDiv.innerHTML = `
                <span class="point-coordinates">(${intersection.point.x1.toFixed(3)}, ${intersection.point.x2.toFixed(3)}) ${isFeasible ? '✓' : '✗'}</span>
                <span class="point-value">${intersection.description}</span>
            `;
            intersectionsList.appendChild(pointDiv);
        });
    }
    
    // Mostrar vértices
    const verticesList = document.getElementById('vertices-list');
    verticesList.innerHTML = '';
    
    if (vertices.length === 0) {
        verticesList.innerHTML = '<p>No se encontraron vértices factibles.</p>';
    } else {
        vertices.forEach((vertex, index) => {
            const value = evaluateObjective(vertex, c1, c2);
            const isOptimal = optimalSolution && 
                Math.abs(vertex.x1 - optimalSolution.point.x1) < 1e-6 && 
                Math.abs(vertex.x2 - optimalSolution.point.x2) < 1e-6;
            
            const pointDiv = document.createElement('div');
            pointDiv.className = 'point-item';
            pointDiv.style.borderLeft = isOptimal ? '4px solid #F39C12' : '4px solid #38b2ac';
            pointDiv.innerHTML = `
                <span class="point-coordinates">(${vertex.x1.toFixed(3)}, ${vertex.x2.toFixed(3)}) ${isOptimal ? '⭐' : ''}</span>
                <span class="point-value">Z = ${value.toFixed(3)}</span>
            `;
            verticesList.appendChild(pointDiv);
        });
    }
    
    // Mostrar solución óptima
    const resultsDiv = document.getElementById('results');
    
    if (!optimalSolution) {
        resultsDiv.innerHTML = `
            <div class="error">
                <h3>⚠️ Problema sin solución factible</h3>
                <p>No se pudo encontrar una solución óptima. Verifique que las restricciones permitan una región factible.</p>
                <p><strong>Posibles causas:</strong></p>
                <ul>
                    <li>Restricciones contradictorias</li>
                    <li>Región factible vacía</li>
                    <li>Restricciones mal planteadas</li>
                </ul>
            </div>
        `;
    } else {
        const { constraints } = getFormData();
        resultsDiv.innerHTML = `
            <h3>🎯 Solución Óptima Encontrada</h3>
            <div class="optimal-point">
                <p><strong>📍 Punto óptimo:</strong> x₁ = ${optimalSolution.point.x1.toFixed(4)}, x₂ = ${optimalSolution.point.x2.toFixed(4)}</p>
                <p><strong>💰 Valor óptimo:</strong> Z = ${optimalSolution.value.toFixed(4)}</p>
                <p><strong>🎚️ Tipo de optimización:</strong> ${optimizationType === 'max' ? 'Maximización' : 'Minimización'}</p>
            </div>
            <div class="additional-info">
                <p><strong>📊 Función objetivo:</strong> Z = ${c1}x₁ + ${c2}x₂</p>
                <p><strong>📐 Número de restricciones:</strong> ${constraints.length}</p>
                <p><strong>🔺 Vértices evaluados:</strong> ${vertices.length}</p>
                <p><strong>✂️ Puntos de intersección:</strong> ${intersections.length}</p>
            </div>
            <div class="constraints-check">
                <h4>✅ Verificación de restricciones en el punto óptimo:</h4>
                ${constraints.map((constraint, index) => {
                    const value = constraint.a1 * optimalSolution.point.x1 + constraint.a2 * optimalSolution.point.x2;
                    const satisfied = constraint.satisfies(optimalSolution.point.x1, optimalSolution.point.x2);
                    return `<p style="color: ${satisfied ? '#38b2ac' : '#e53e3e'}">
                        ${constraint.toString()}: ${value.toFixed(4)} ${satisfied ? '✓' : '✗'}
                    </p>`;
                }).join('')}
            </div>
        `;
    }
}

// Función principal para resolver el problema
function solve() {
    try {
        const { c1, c2, optimizationType, constraints } = getFormData();
        
        if (constraints.length === 0) {
            document.getElementById('results').innerHTML = `
                <div class="error">
                    <h3>Error</h3>
                    <p>Debe ingresar al menos una restricción.</p>
                </div>
            `;
            return;
        }
        
        if (c1 === 0 && c2 === 0) {
            document.getElementById('results').innerHTML = `
                <div class="error">
                    <h3>Error</h3>
                    <p>Los coeficientes de la función objetivo no pueden ser ambos cero.</p>
                </div>
            `;
            return;
        }
        
        // Calcular intersecciones
        intersectionPoints = calculateIntersections(constraints);
        
        // Encontrar vértices factibles
        vertices = findVertices(constraints, intersectionPoints);
        
        // Encontrar solución óptima
        const optimalSolution = findOptimalSolution(vertices, c1, c2, optimizationType);
        
        // Mostrar resultados
        displayResults(intersectionPoints, vertices, optimalSolution, optimizationType, c1, c2);
        
        // Crear gráfico
        createChart(constraints, vertices, optimalSolution, c1, c2);
        
    } catch (error) {
        document.getElementById('results').innerHTML = `
            <div class="error">
                <h3>Error</h3>
                <p>Ocurrió un error al procesar el problema: ${error.message}</p>
            </div>
        `;
        console.error('Error al resolver el problema:', error);
    }
}

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    // Cargar ejemplo por defecto
    loadExample();
    
    // Agregar event listeners para resolver automáticamente cuando cambian los valores
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('change', function() {
            // Solo resolver automáticamente si ya hay resultados mostrados
            const resultsDiv = document.getElementById('results');
            if (resultsDiv.children.length > 1) {
                solve();
            }
        });
    });
});
