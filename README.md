# Solucionador de Programación Lineal - 2 Variables

Esta aplicación web permite resolver problemas de programación lineal con 2 variables de forma visual e interactiva.

## 🚀 Características

- **Interfaz intuitiva**: Fácil entrada de datos para función objetivo y restricciones
- **Cálculo automático**: Determina puntos de corte y vértices de la región factible
- **Visualización gráfica**: Representa gráficamente las restricciones y la solución
- **Optimización**: Soporta maximización y minimización
- **Tipos de restricciones**: Permite usar ≤, ≥ e = en las restricciones
- **Resultados detallados**: Muestra punto óptimo, valor óptimo y análisis completo

## 📁 Archivos

- `index.html` - Estructura HTML de la aplicación
- `styles.css` - Estilos CSS responsivos
- `script.js` - Lógica JavaScript para cálculos y visualización

## 🎯 Cómo usar

1. **Función Objetivo**: 
   - Selecciona si quieres maximizar o minimizar
   - Ingresa los coeficientes c₁ y c₂

2. **Restricciones**:
   - Ingresa los coeficientes a₁ y a₂
   - Selecciona el tipo de desigualdad (≤, ≥, =)
   - Ingresa el valor del lado derecho (b)
   - Usa el botón "+" para agregar más restricciones
   - Usa "✕" para eliminar restricciones

3. **Resolver**:
   - Presiona "Resolver" para obtener la solución
   - Observa el gráfico y los resultados numéricos

## 📊 Ejemplo incluido

La aplicación incluye un ejemplo pre-cargado:

**Maximizar** Z = 3x₁ + 2x₂

**Sujeto a:**
- x₁ + x₂ ≤ 8
- 2x₁ + x₂ ≤ 10  
- x₁ ≥ 0
- x₂ ≥ 0

## 🛠️ Funcionalidades técnicas

### Algoritmo de solución:
1. **Cálculo de intersecciones**: Encuentra todos los puntos donde se cruzan las restricciones
2. **Identificación de vértices**: Determina qué intersecciones están en la región factible
3. **Evaluación de la función objetivo**: Calcula el valor de Z en cada vértice
4. **Optimización**: Encuentra el vértice que maximiza o minimiza la función objetivo

### Visualización:
- Gráfico interactivo con Chart.js
- Líneas de restricción con colores diferenciados
- Vértices marcados claramente
- Punto óptimo resaltado
- Línea de la función objetivo

## 🎨 Características de la interfaz

- **Diseño responsivo**: Funciona en computadoras, tablets y móviles
- **Colores intuitivos**: Diferentes colores para restricciones, vértices y punto óptimo
- **Animaciones suaves**: Transiciones agradables al mostrar resultados
- **Validación de errores**: Manejo de casos especiales y errores de entrada

## 📱 Compatibilidad

- Navegadores modernos (Chrome, Firefox, Safari, Edge)
- Dispositivos móviles y tablets
- No requiere instalación ni conexión a internet (después de cargar)

## 🔧 Estructura del código

### Clases principales:
- `Constraint`: Representa una restricción lineal con métodos para:
  - Verificar si un punto satisface la restricción
  - Calcular intersección con otra restricción
  - Obtener puntos para dibujar la línea

### Funciones principales:
- `solve()`: Función principal que coordina todo el proceso
- `calculateIntersections()`: Calcula puntos de intersección
- `findVertices()`: Identifica vértices factibles
- `findOptimalSolution()`: Encuentra la solución óptima
- `createChart()`: Genera la visualización gráfica

## 📈 Casos de uso

Esta herramienta es ideal para:
- Estudiantes de Investigación de Operaciones
- Resolución de problemas de asignación de recursos
- Optimización de producción
- Planificación de mezclas
- Problemas de transporte simplificados
- Análisis de sensibilidad visual

## 🎓 Ejemplo de problema típico

**Problema de producción:**
Una fábrica produce dos productos A y B. 
- Producto A genera 3 unidades de beneficio
- Producto B genera 2 unidades de beneficio
- Recursos limitados por materias primas y tiempo de máquina
- ¿Cuánto producir de cada uno para maximizar beneficios?

## 💡 Sugerencias de uso

1. Siempre incluye las restricciones de no negatividad (x₁ ≥ 0, x₂ ≥ 0)
2. Verifica que el problema tenga solución factible
3. Usa el botón "Cargar Ejemplo" para familiarizarte con la interfaz
4. Observa cómo cambian los resultados al modificar los coeficientes

## 🚀 Para empezar

1. Abre `index.html` en tu navegador
2. Usa el ejemplo pre-cargado para familiarizarte
3. Modifica los valores o carga tu propio problema
4. ¡Explora la programación lineal de forma visual!

---

*Desarrollado para el curso de Investigación de Operaciones*
