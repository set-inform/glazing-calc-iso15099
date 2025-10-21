# API Reference - ISO 15099 Glazing Calculator

## Table of Contents

- [Core Classes](#core-classes)
  - [GasGapCalculator](#gasgapcalculator)
  - [SpectralRadiationCalculator](#spectralradiationcalculator)
  - [BoundaryConditionsCalculator](#boundaryconditionscalculator)
- [Database Classes](#database-classes)
  - [MaterialDatabase](#materialdatabase)
  - [GlazingSystemDatabase](#glazingsystemdatabase)
- [Builder Classes](#builder-classes)
  - [LayerBuilder](#layerbuilder)
- [Performance Classes](#performance-classes)
  - [PerformanceOptimizer](#performanceoptimizer)
  - [PerformanceMonitor](#performancemonitor)
- [Type Definitions](#type-definitions)
- [Examples](#examples)

## Core Classes

### GasGapCalculator

Advanced gas gap thermal calculations following ISO 15099 standard.

#### Static Methods

##### `calculateConvectiveCoefficient`

Calculate convective heat transfer coefficient for gas gap using ISO 15099 correlations.

```typescript
static calculateConvectiveCoefficient(
  gap: GasGap,
  hotSurfaceTemp: number,
  coldSurfaceTemp: number,
  tiltAngle?: number
): number
```

**Parameters:**
- `gap` - Gas gap configuration including thickness, gas type, pressure
- `hotSurfaceTemp` - Temperature of hot surface in Kelvin
- `coldSurfaceTemp` - Temperature of cold surface in Kelvin  
- `tiltAngle` - Surface tilt angle in degrees (90 = vertical, default)

**Returns:** Convective heat transfer coefficient in W/m²·K

**Example:**
```typescript
const gap: GasGap = {
  id: 'argon-gap',
  thickness: 16, // mm
  gas: materials.getGas('argon'),
  pressure: 101325, // Pa
  temperature: 20 // °C
};

const hc = GasGapCalculator.calculateConvectiveCoefficient(
  gap,
  280, // hot surface (K)
  275, // cold surface (K)
  90   // vertical
);
console.log(`Convective coefficient: ${hc.toFixed(2)} W/m²·K`);
```

##### `calculateRadiativeCoefficient`

Calculate radiative heat transfer coefficient between surfaces.

```typescript
static calculateRadiativeCoefficient(
  hotSurfaceTemp: number,
  coldSurfaceTemp: number,
  emissivity1: number,
  emissivity2: number
): number
```

**Parameters:**
- `hotSurfaceTemp` - Hot surface temperature in Kelvin
- `coldSurfaceTemp` - Cold surface temperature in Kelvin
- `emissivity1` - Emissivity of first surface (0-1)
- `emissivity2` - Emissivity of second surface (0-1)

**Returns:** Radiative heat transfer coefficient in W/m²·K

##### `calculateTotalConductance`

Calculate total thermal conductance of gas gap including conduction, convection, and radiation.

```typescript
static calculateTotalConductance(
  gap: GasGap,
  hotSurfaceTemp: number,
  coldSurfaceTemp: number,
  emissivity1: number,
  emissivity2: number,
  tiltAngle?: number
): number
```

**Returns:** Total thermal conductance in W/m²·K

### SpectralRadiationCalculator

Spectral radiation calculations for accurate g-value computation based on ISO 15099 and NFRC standards.

#### Static Methods

##### `calculateSpectralSolarTransmittance`

Calculate spectral solar transmittance for a glazing system across the solar spectrum.

```typescript
static calculateSpectralSolarTransmittance(
  materials: Material[],
  incidenceAngle?: number
): SpectralDataPoint[]
```

**Parameters:**
- `materials` - Array of glass materials in order from exterior to interior
- `incidenceAngle` - Solar incidence angle in degrees (default: 0)

**Returns:** Array of spectral data points with wavelength-dependent properties

**Example:**
```typescript
const materials = [
  materialDB.getMaterial('clear-float-6mm'),
  materialDB.getMaterial('clear-float-6mm')
];

const spectralData = SpectralRadiationCalculator
  .calculateSpectralSolarTransmittance(materials, 0);

console.log(`Wavelengths analyzed: ${spectralData.length}`);
```

##### `calculateIntegratedSolarProperties`

Calculate integrated solar properties from spectral data using standard solar spectrum weighting.

```typescript
static calculateIntegratedSolarProperties(
  spectralData: SpectralDataPoint[]
): {
  solarTransmittance: number;
  solarReflectance: number;
  solarAbsorptance: number;
  visibleTransmittance: number;
  visibleReflectance: number;
}
```

**Parameters:**
- `spectralData` - Array of spectral data points from `calculateSpectralSolarTransmittance`

**Returns:** Integrated optical properties

**Example:**
```typescript
const solarProperties = SpectralRadiationCalculator
  .calculateIntegratedSolarProperties(spectralData);

console.log(`Solar Transmittance: ${solarProperties.solarTransmittance.toFixed(3)}`);
console.log(`Visible Transmittance: ${solarProperties.visibleTransmittance.toFixed(3)}`);
```

##### `calculateSpectralGValue`

Calculate g-value (Solar Heat Gain Coefficient) using spectral solar heat gain method.

```typescript
static calculateSpectralGValue(
  materials: Material[],
  layerTemperatures: number[],
  indoorTemperature: number,
  outdoorTemperature: number,
  incidenceAngle?: number
): {
  gValue: number;
  directTransmittance: number;
  secondaryHeatTransfer: number;
}
```

**Parameters:**
- `materials` - Array of glass materials
- `layerTemperatures` - Temperature of each glass layer in Kelvin
- `indoorTemperature` - Indoor air temperature in Kelvin
- `outdoorTemperature` - Outdoor air temperature in Kelvin
- `incidenceAngle` - Solar incidence angle in degrees

**Returns:** G-value and its components

### BoundaryConditionsCalculator

Environmental boundary conditions and heat transfer coefficients per ISO 15099.

#### Static Methods

##### `getStandardConditions`

Get standard environmental conditions for different climate scenarios.

```typescript
static getStandardConditions(): {
  winter: EnvironmentalConditions;
  summer: EnvironmentalConditions;
  standardWinter: EnvironmentalConditions;
  standardSummer: EnvironmentalConditions;
}
```

**Returns:** Object containing standard environmental conditions

**Example:**
```typescript
const conditions = BoundaryConditionsCalculator.getStandardConditions();

console.log('Winter conditions:', conditions.winter);
console.log('Summer conditions:', conditions.summer);
```

##### `calculateBoundaryConditions`

Calculate heat transfer coefficients for given environmental conditions.

```typescript
static calculateBoundaryConditions(
  environment: EnvironmentalConditions,
  orientation: SurfaceOrientation,
  emissivity: number
): {
  exterior: {
    convective: number;
    radiative: number;
    total: number;
  };
  interior: {
    convective: number;
    radiative: number;
    total: number;
  };
  effectiveOutdoorTemperature: number;
}
```

**Parameters:**
- `environment` - Environmental conditions (temperature, wind, solar radiation)
- `orientation` - Surface orientation (tilt, azimuth, height)
- `emissivity` - Surface emissivity (0-1)

**Returns:** Boundary condition coefficients

**Example:**
```typescript
const orientation = { 
  tilt: 90,    // vertical
  azimuth: 180, // south-facing
  height: 3     // 3m above ground
};

const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
  conditions.winter,
  orientation,
  0.84 // low-e coating emissivity
);

console.log(`Exterior h-total: ${boundary.exterior.total.toFixed(2)} W/m²·K`);
```

## Database Classes

### MaterialDatabase

Singleton database containing comprehensive glazing material properties.

#### Methods

##### `getInstance`

Get the singleton instance of the material database.

```typescript
static getInstance(): MaterialDatabase
```

##### `getMaterial`

Get a material by its ID.

```typescript
getMaterial(id: string): Material | undefined
```

**Parameters:**
- `id` - Material identifier (e.g., 'clear-float-6mm')

**Returns:** Material object or undefined if not found

##### `getGas`

Get a gas by its ID.

```typescript
getGas(id: string): Gas | undefined
```

**Parameters:**
- `id` - Gas identifier (e.g., 'argon', 'krypton')

##### `getCoating`

Get a coating by its ID.

```typescript
getCoating(id: string): Coating | undefined
```

**Parameters:**
- `id` - Coating identifier (e.g., 'low-e-soft-coat')

##### `searchMaterials`

Search materials by name or properties.

```typescript
searchMaterials(query: string): Material[]
```

**Example:**
```typescript
const materials = MaterialDatabase.getInstance();

const clearGlass = materials.getMaterial('clear-float-6mm');
const argonGas = materials.getGas('argon');
const lowECoatings = materials.searchMaterials('low-e');

console.log(`Found ${lowECoatings.length} Low-E coatings`);
```

### GlazingSystemDatabase

Database of pre-configured glazing systems, frames, and shading devices.

#### Methods

##### `getInstance`

Get the singleton instance of the glazing system database.

```typescript
static getInstance(): GlazingSystemDatabase
```

##### `getGlazingSystem`

Get a glazing system template by ID.

```typescript
getGlazingSystem(id: string): GlazingSystemTemplate | undefined
```

##### `searchGlazingSystems`

Search glazing systems by criteria.

```typescript
searchGlazingSystems(
  query?: string,
  filters?: {
    minUValue?: number;
    maxUValue?: number;
    minSHGC?: number;
    maxSHGC?: number;
    layerCount?: number;
  }
): GlazingSystemTemplate[]
```

##### `getRecommendations`

Get system recommendations based on requirements.

```typescript
getRecommendations(criteria: {
  climate?: 'cold' | 'temperate' | 'hot';
  application?: 'residential' | 'commercial';
  targetUValue?: number;
  targetSHGC?: number;
}): GlazingSystemTemplate[]
```

**Example:**
```typescript
const systemsDB = GlazingSystemDatabase.getInstance();

// Get all double-glazed systems
const doubleGlazed = systemsDB.searchGlazingSystems('double');

// Get recommendations for cold climate
const recommendations = systemsDB.getRecommendations({
  climate: 'cold',
  application: 'residential',
  targetUValue: 1.5
});
```

## Builder Classes

### LayerBuilder

Fluent API for building glazing systems with validation and templates.

#### Static Methods

##### `create`

Create a new empty layer builder.

```typescript
static create(): LayerBuilder
```

##### `fromTemplate`

Create a layer builder from a pre-configured template.

```typescript
static fromTemplate(templateId: string): LayerBuilder
```

**Parameters:**
- `templateId` - Template identifier (e.g., 'double-lowe-argon')

#### Instance Methods

##### `addGlass`

Add a glass layer to the system.

```typescript
addGlass(materialId: string, thickness?: number): LayerBuilder
```

**Parameters:**
- `materialId` - Glass material identifier
- `thickness` - Glass thickness in mm (optional, uses material default)

##### `addGap`

Add a gas gap to the system.

```typescript
addGap(gasId: string, thickness: number): LayerBuilder
```

**Parameters:**
- `gasId` - Gas identifier (e.g., 'argon', 'air')
- `thickness` - Gap thickness in mm

##### `addCoating`

Add a coating to the last glass layer.

```typescript
addCoating(coatingId: string): LayerBuilder
```

##### `setDimensions`

Set window dimensions.

```typescript
setDimensions(width: number, height: number): LayerBuilder
```

**Parameters:**
- `width` - Window width in mm
- `height` - Window height in mm

##### `setFrame`

Set frame type.

```typescript
setFrame(frameId: string): LayerBuilder
```

##### `addShading`

Add shading device.

```typescript
addShading(deviceId: string, position: 'interior' | 'exterior'): LayerBuilder
```

##### `validate`

Validate the current configuration.

```typescript
validate(): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
```

##### `build`

Build the final glazing system.

```typescript
build(): GlazingSystem | null
```

**Returns:** Complete glazing system or null if validation fails

##### `getSummary`

Get a summary of the current configuration.

```typescript
getSummary(): {
  layers: number;
  gaps: number;
  coatings: number;
  shading: number;
  dimensions: string;
  estimated: {
    uValue: number;
    shgc: number;
    description: string;
  };
}
```

**Example:**
```typescript
const system = LayerBuilder.create()
  .addGlass('clear-float-6mm', 6)
  .addCoating('low-e-soft-coat')
  .addGap('argon', 16)
  .addGlass('clear-float-6mm', 6)
  .setDimensions(1200, 1800)
  .setFrame('vinyl-premium')
  .validate()
  .build();

if (system) {
  console.log(`U-Value: ${system.thermalProperties.uValue.toFixed(2)} W/m²·K`);
}
```

## Performance Classes

### PerformanceOptimizer

Global performance optimization management.

#### Static Methods

##### `getCache`

Get or create a cache instance.

```typescript
static getCache<K, V>(name: string, maxSize?: number, ttl?: number): LRUCache<K, V>
```

##### `clearAllCaches`

Clear all performance caches.

```typescript
static clearAllCaches(): void
```

##### `getGlobalStats`

Get comprehensive performance statistics.

```typescript
static getGlobalStats(): {
  caches: Record<string, CacheStats>;
  pools: Record<string, PoolStats>;
  performance: Record<string, PerformanceStats>;
}
```

### PerformanceMonitor

Performance measurement and monitoring utilities.

#### Static Methods

##### `measure`

Measure execution time of a function.

```typescript
static measure<T>(label: string, fn: () => T): T
```

##### `getStats`

Get performance statistics for a specific operation.

```typescript
static getStats(label: string): {
  count: number;
  average: number;
  min: number;
  max: number;
  total: number;
}
```

**Example:**
```typescript
// Automatic performance monitoring
const result = PerformanceMonitor.measure('my-calculation', () => {
  return expensiveCalculation();
});

// Get performance stats
const stats = PerformanceMonitor.getStats('my-calculation');
console.log(`Average time: ${stats.average.toFixed(3)}ms`);
```

## Type Definitions

### Core Types

#### `GasGap`

```typescript
interface GasGap {
  id: string;
  gas: Gas;
  thickness: number; // mm
  pressure: number; // Pa
  temperature: number; // °C
}
```

#### `Material`

```typescript
interface Material {
  id: string;
  name: string;
  type: 'glass' | 'coating';
  thickness?: number; // mm
  
  // Thermal properties
  thermalConductivity: number; // W/m·K
  emissivityFront?: number;
  emissivityBack?: number;
  
  // Optical properties
  solarTransmittance?: number;
  solarReflectanceFront?: number;
  solarReflectanceBack?: number;
  visibleTransmittance?: number;
  visibleReflectanceFront?: number;
  visibleReflectanceBack?: number;
}
```

#### `Gas`

```typescript
interface Gas {
  type: 'air' | 'argon' | 'krypton' | 'xenon' | 'co2';
  name: string;
  thermalConductivity: number; // W/m·K
  viscosity: number; // kg/m·s
  density: number; // kg/m³
  specificHeat: number; // J/kg·K
  conductivityCoefficients?: number[];
}
```

#### `GlazingSystem`

```typescript
interface GlazingSystem {
  id: string;
  name: string;
  layers: GlassLayer[];
  gaps: GasGap[];
  frame?: Frame;
  shading?: ShadingDevice;
  
  width: number; // mm
  height: number; // mm
  
  thermalProperties: ThermalProperties;
  opticalProperties: OpticalProperties;
}
```

### Result Types

#### `ThermalProperties`

```typescript
interface ThermalProperties {
  uValue: number; // W/m²·K
  rValue: number; // m²·K/W
  thermalResistance: number; // m²·K/W
}
```

#### `OpticalProperties`

```typescript
interface OpticalProperties {
  solarTransmittance: number;
  solarReflectance: number;
  solarAbsorptance: number;
  visibleTransmittance: number;
  visibleReflectance: number;
  shgc: number; // Solar Heat Gain Coefficient
}
```

#### `SpectralDataPoint`

```typescript
interface SpectralDataPoint {
  wavelength: number; // nanometers
  transmittance: number; // 0-1
  reflectanceFront: number; // 0-1
  reflectanceBack: number; // 0-1
  absorptance: number; // 0-1
}
```

## Examples

### Basic U-Value Calculation

```typescript
import { LayerBuilder } from 'glazing-calc-iso15099';

const system = LayerBuilder.create()
  .addGlass('clear-float-6mm', 6)
  .addGap('air', 12)
  .addGlass('clear-float-6mm', 6)
  .setDimensions(1000, 1500)
  .build();

console.log(`U-Value: ${system.thermalProperties.uValue.toFixed(2)} W/m²·K`);
```

### High-Performance Triple Glazing

```typescript
const triple = LayerBuilder.create()
  .addGlass('clear-float-4mm', 4)
  .addCoating('low-e-soft-coat')
  .addGap('argon', 16)
  .addGlass('clear-float-4mm', 4)
  .addGap('krypton', 12)
  .addGlass('clear-float-4mm', 4)
  .addCoating('low-e-soft-coat')
  .setDimensions(1200, 1800)
  .setFrame('fiberglass-premium')
  .build();
```

### Template-Based Building

```typescript
const system = LayerBuilder.fromTemplate('double-lowe-argon')
  .setDimensions(1500, 2000)
  .setFrame('vinyl-premium')
  .addShading('venetian-aluminum-interior', 'interior')
  .build();
```

### Performance Monitoring

```typescript
import { PerformanceMonitor } from 'glazing-calc-iso15099';

// Monitor performance automatically
const result = PerformanceMonitor.measure('glazing-calculation', () => {
  return LayerBuilder.fromTemplate('triple-lowe-argon').build();
});

// Get statistics
const stats = PerformanceMonitor.getStats('glazing-calculation');
console.log(`Calculation took ${stats.average.toFixed(2)}ms on average`);
```

### Material Database Usage

```typescript
import { MaterialDatabase, GlazingSystemDatabase } from 'glazing-calc-iso15099';

const materials = MaterialDatabase.getInstance();
const systems = GlazingSystemDatabase.getInstance();

// Search for materials
const lowECoatings = materials.searchMaterials('low-e');
const argonGas = materials.getGas('argon');

// Get system recommendations
const recommendations = systems.getRecommendations({
  climate: 'cold',
  application: 'residential',
  targetUValue: 1.5
});

console.log(`Found ${recommendations.length} suitable systems`);
```

This API reference provides comprehensive documentation for all public methods and types in the ISO 15099 Glazing Calculator library.