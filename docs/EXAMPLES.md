# Examples and Use Cases - ISO 15099 Glazing Calculator

## Table of Contents

1. [Getting Started](#getting-started)
2. [Basic Examples](#basic-examples)
3. [Advanced Examples](#advanced-examples)
4. [Real-World Use Cases](#real-world-use-cases)
5. [Performance Examples](#performance-examples)
6. [Integration Examples](#integration-examples)
7. [Troubleshooting Examples](#troubleshooting-examples)

## Getting Started

### Installation and Setup

```bash
# Clone the repository
git clone <repository-url>
cd glazing-calc-iso15099

# Install dependencies
npm install

# Run tests to verify installation
npm run test:validation
```

### Basic Import

```typescript
import { 
  LayerBuilder, 
  MaterialDatabase, 
  GasGapCalculator,
  SpectralRadiationCalculator,
  BoundaryConditionsCalculator 
} from 'glazing-calc-iso15099';
```

## Basic Examples

### Example 1: Simple Double Glazing

Calculate thermal performance of a basic double-glazed unit.

```typescript
import { LayerBuilder } from './src/core/utils/layer-builder.js';

// Create a simple double-glazed system
const doubleGlazing = LayerBuilder.create()
  .addGlass('clear-float-6mm', 6)    // Exterior glass
  .addGap('air', 12)                 // Air gap
  .addGlass('clear-float-6mm', 6)    // Interior glass
  .setDimensions(1000, 1500)         // 1m × 1.5m
  .build();

if (doubleGlazing) {
  console.log('=== Double Glazing Performance ===');
  console.log(`U-Value: ${doubleGlazing.thermalProperties.uValue.toFixed(2)} W/m²·K`);
  console.log(`R-Value: ${doubleGlazing.thermalProperties.rValue.toFixed(2)} m²·K/W`);
  console.log(`SHGC: ${doubleGlazing.opticalProperties.shgc.toFixed(3)}`);
  console.log(`Visible Transmittance: ${doubleGlazing.opticalProperties.visibleTransmittance.toFixed(3)}`);
}
```

**Expected Output:**
```
=== Double Glazing Performance ===
U-Value: 2.83 W/m²·K
R-Value: 0.35 m²·K/W
SHGC: 0.703
Visible Transmittance: 0.810
```

### Example 2: Using Templates

Use pre-configured templates for quick calculations.

```typescript
// Available templates
const templates = [
  'single-clear-6mm',
  'double-clear-air', 
  'double-lowe-argon',
  'triple-lowe-argon'
];

console.log('=== Template Comparison ===');
templates.forEach(templateId => {
  const system = LayerBuilder.fromTemplate(templateId)
    .setDimensions(1200, 1800)
    .build();
  
  if (system) {
    console.log(`${templateId}:`);
    console.log(`  U-Value: ${system.thermalProperties.uValue.toFixed(2)} W/m²·K`);
    console.log(`  SHGC: ${system.opticalProperties.shgc.toFixed(3)}`);
  }
});
```

### Example 3: Adding Frame and Shading

Complete window system with frame and shading.

```typescript
const completeWindow = LayerBuilder.fromTemplate('double-lowe-argon')
  .setDimensions(1500, 2000)           // Large window
  .setFrame('vinyl-premium')           // Premium vinyl frame
  .addShading('venetian-aluminum-interior', 'interior') // Interior blinds
  .build();

if (completeWindow) {
  console.log('=== Complete Window System ===');
  console.log(`Glass U-Value: ${completeWindow.thermalProperties.uValue.toFixed(2)} W/m²·K`);
  console.log(`Frame Type: ${completeWindow.frame?.material}`);
  console.log(`Shading: ${completeWindow.shading?.name}`);
  console.log(`Overall SHGC: ${completeWindow.opticalProperties.shgc.toFixed(3)}`);
}
```

## Advanced Examples

### Example 4: High-Performance Triple Glazing

Build a premium triple-glazed system with multiple coatings.

```typescript
const tripleGlazing = LayerBuilder.create()
  // Exterior glass with Low-E coating
  .addGlass('clear-float-4mm', 4)
  .addCoating('low-e-soft-coat')
  
  // First gap with argon
  .addGap('argon', 16)
  
  // Middle glass (clear)
  .addGlass('clear-float-4mm', 4)
  
  // Second gap with krypton (better performance)
  .addGap('krypton', 12)
  
  // Interior glass with Low-E coating
  .addGlass('clear-float-4mm', 4)
  .addCoating('low-e-soft-coat')
  
  // Premium components
  .setDimensions(1200, 1800)
  .setFrame('fiberglass-premium')
  .build();

if (tripleGlazing) {
  console.log('=== High-Performance Triple Glazing ===');
  console.log(`U-Value: ${tripleGlazing.thermalProperties.uValue.toFixed(2)} W/m²·K`);
  console.log(`SHGC: ${tripleGlazing.opticalProperties.shgc.toFixed(3)}`);
  console.log(`VT: ${tripleGlazing.opticalProperties.visibleTransmittance.toFixed(3)}`);
  console.log(`Glass layers: ${tripleGlazing.layers.length}`);
  console.log(`Gas gaps: ${tripleGlazing.gaps.length}`);
  
  // Analyze each gap
  tripleGlazing.gaps.forEach((gap, index) => {
    console.log(`  Gap ${index + 1}: ${gap.gas.name} (${gap.thickness}mm)`);
  });
}
```

### Example 5: Custom Environmental Conditions

Calculate performance under specific environmental conditions.

```typescript
import { BoundaryConditionsCalculator } from './src/core/iso15099/boundary-conditions.js';

// Define extreme cold conditions
const extremeCold = {
  outdoorTemperature: 243.15,  // -30°C
  indoorTemperature: 293.15,   // 20°C
  windSpeed: 20,               // 20 m/s
  solarIrradiance: 0,          // No sun
  skyTemperature: 233.15,      // -40°C
  groundTemperature: 263.15    // -10°C
};

// Define window orientation
const orientation = {
  tilt: 90,       // Vertical
  azimuth: 0,     // North-facing
  height: 10      // 10m above ground
};

// Calculate boundary conditions
const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
  extremeCold,
  orientation,
  0.84 // Low-E coating emissivity
);

console.log('=== Extreme Cold Conditions ===');
console.log(`Outdoor temperature: ${extremeCold.outdoorTemperature - 273.15}°C`);
console.log(`Wind speed: ${extremeCold.windSpeed} m/s`);
console.log(`Exterior h-convective: ${boundary.exterior.convective.toFixed(2)} W/m²·K`);
console.log(`Exterior h-radiative: ${boundary.exterior.radiative.toFixed(2)} W/m²·K`);
console.log(`Exterior h-total: ${boundary.exterior.total.toFixed(2)} W/m²·K`);
console.log(`Interior h-total: ${boundary.interior.total.toFixed(2)} W/m²·K`);
```

### Example 6: Gas Gap Analysis

Detailed analysis of different gas fills.

```typescript
import { GasGapCalculator } from './src/core/iso15099/gas-gap-calculator.js';
import { MaterialDatabase } from './src/core/materials/database.js';

const materials = MaterialDatabase.getInstance();
const gases = ['air', 'argon', 'krypton', 'xenon'];
const gapThickness = 16; // mm

console.log('=== Gas Fill Comparison ===');
console.log(`Gap thickness: ${gapThickness}mm`);
console.log('Conditions: 280K → 275K (5K temperature difference)');

gases.forEach(gasType => {
  const gas = materials.getGas(gasType);
  if (gas) {
    const gap = {
      id: `${gasType}-gap`,
      thickness: gapThickness,
      gas: gas,
      pressure: 101325,
      temperature: 20
    };
    
    // Calculate different heat transfer components
    const hc = GasGapCalculator.calculateConvectiveCoefficient(gap, 280, 275, 90);
    const hr = GasGapCalculator.calculateRadiativeCoefficient(280, 275, 0.84, 0.84);
    const htotal = GasGapCalculator.calculateTotalConductance(gap, 280, 275, 0.84, 0.84, 90);
    
    console.log(`\n${gasType.toUpperCase()}:`);
    console.log(`  Thermal conductivity: ${gas.thermalConductivity.toFixed(6)} W/m·K`);
    console.log(`  Density: ${gas.density.toFixed(3)} kg/m³`);
    console.log(`  h-convective: ${hc.toFixed(2)} W/m²·K`);
    console.log(`  h-radiative: ${hr.toFixed(2)} W/m²·K`);
    console.log(`  h-total: ${htotal.toFixed(2)} W/m²·K`);
  }
});
```

### Example 7: Spectral Analysis

Detailed spectral analysis of glazing systems.

```typescript
import { SpectralRadiationCalculator } from './src/core/iso15099/spectral-radiation.js';

const materials = [
  MaterialDatabase.getInstance().getMaterial('clear-float-6mm'),
  MaterialDatabase.getInstance().getMaterial('clear-float-6mm')
];

// Calculate spectral properties
const spectralData = SpectralRadiationCalculator
  .calculateSpectralSolarTransmittance(materials, 0);

// Analyze different wavelength ranges
const uvRange = spectralData.filter(p => p.wavelength < 400);
const visibleRange = spectralData.filter(p => p.wavelength >= 400 && p.wavelength <= 700);
const nirRange = spectralData.filter(p => p.wavelength > 700 && p.wavelength <= 1400);
const irRange = spectralData.filter(p => p.wavelength > 1400);

console.log('=== Spectral Analysis ===');
console.log(`Total wavelengths analyzed: ${spectralData.length}`);

const avgTransmittance = (range: typeof spectralData) => 
  range.reduce((sum, p) => sum + p.transmittance, 0) / range.length;

console.log(`UV transmittance (300-400nm): ${avgTransmittance(uvRange).toFixed(3)}`);
console.log(`Visible transmittance (400-700nm): ${avgTransmittance(visibleRange).toFixed(3)}`);
console.log(`Near-IR transmittance (700-1400nm): ${avgTransmittance(nirRange).toFixed(3)}`);
console.log(`IR transmittance (>1400nm): ${avgTransmittance(irRange).toFixed(3)}`);

// Calculate integrated properties
const integrated = SpectralRadiationCalculator
  .calculateIntegratedSolarProperties(spectralData);

console.log('\nIntegrated Properties:');
console.log(`Solar transmittance: ${integrated.solarTransmittance.toFixed(3)}`);
console.log(`Solar reflectance: ${integrated.solarReflectance.toFixed(3)}`);
console.log(`Solar absorptance: ${integrated.solarAbsorptance.toFixed(3)}`);
console.log(`Visible transmittance: ${integrated.visibleTransmittance.toFixed(3)}`);
```

## Real-World Use Cases

### Example 8: Residential Window Optimization

Find the best window for a residential application in a cold climate.

```typescript
import { GlazingSystemDatabase } from './src/core/materials/glazing-system-database.js';

const systemsDB = GlazingSystemDatabase.getInstance();

// Define requirements for cold climate residential
const requirements = {
  climate: 'cold' as const,
  application: 'residential' as const,
  targetUValue: 1.5,        // Energy code requirement
  maxCost: 'medium' as const
};

console.log('=== Residential Window Optimization ===');
console.log('Requirements:');
console.log(`- Climate: ${requirements.climate}`);
console.log(`- Target U-Value: ≤ ${requirements.targetUValue} W/m²·K`);
console.log(`- Application: ${requirements.application}`);

// Get recommendations
const recommendations = systemsDB.getRecommendations(requirements);

console.log(`\nFound ${recommendations.length} suitable options:`);
recommendations.forEach((template, index) => {
  const system = LayerBuilder.fromTemplate(template.id)
    .setDimensions(1200, 1500) // Standard residential size
    .setFrame('vinyl-premium')
    .build();
    
  if (system) {
    console.log(`\n${index + 1}. ${template.name}`);
    console.log(`   U-Value: ${system.thermalProperties.uValue.toFixed(2)} W/m²·K`);
    console.log(`   SHGC: ${system.opticalProperties.shgc.toFixed(3)}`);
    console.log(`   VT: ${system.opticalProperties.visibleTransmittance.toFixed(3)}`);
    console.log(`   Description: ${template.description}`);
  }
});
```

### Example 9: Commercial Curtain Wall Analysis

Analyze large commercial glazing systems.

```typescript
// Large commercial curtain wall unit
const curtainWall = LayerBuilder.create()
  .addGlass('clear-float-6mm', 6)
  .addCoating('solar-control-coating')  // Solar control for commercial
  .addGap('argon', 20)                  // Larger gap for better performance
  .addGlass('clear-float-8mm', 8)       // Thicker interior glass
  .addCoating('low-e-soft-coat')
  .setDimensions(3000, 4000)            // Large commercial panel
  .setFrame('aluminum-thermal')         // Structural glazing
  .build();

if (curtainWall) {
  console.log('=== Commercial Curtain Wall Analysis ===');
  
  // Calculate total window area
  const area = (curtainWall.width * curtainWall.height) / 1000000; // m²
  console.log(`Panel size: ${curtainWall.width}×${curtainWall.height}mm (${area.toFixed(1)}m²)`);
  
  // Thermal performance
  console.log(`U-Value: ${curtainWall.thermalProperties.uValue.toFixed(2)} W/m²·K`);
  console.log(`Heat loss @ ΔT=30K: ${(curtainWall.thermalProperties.uValue * area * 30).toFixed(0)} W`);
  
  // Solar performance
  console.log(`SHGC: ${curtainWall.opticalProperties.shgc.toFixed(3)}`);
  console.log(`Solar heat gain @ 1000W/m²: ${(1000 * area * curtainWall.opticalProperties.shgc).toFixed(0)} W`);
  
  // Daylighting
  console.log(`Visible transmittance: ${curtainWall.opticalProperties.visibleTransmittance.toFixed(3)}`);
  console.log(`Daylight factor: ${(curtainWall.opticalProperties.visibleTransmittance * 100).toFixed(1)}%`);
}
```

### Example 10: Energy Code Compliance Check

Verify compliance with energy codes.

```typescript
// Energy code requirements (example: IECC Climate Zone 5)
const energyCodeRequirements = {
  maxUValue: 2.0,      // W/m²·K
  maxSHGC: 0.40,       // For south-facing windows
  minVT: 0.40          // Minimum visible transmittance
};

const testSystems = [
  'single-clear-6mm',
  'double-clear-air',
  'double-lowe-argon',
  'triple-lowe-argon'
];

console.log('=== Energy Code Compliance Check ===');
console.log('Requirements (IECC Climate Zone 5):');
console.log(`- Max U-Value: ${energyCodeRequirements.maxUValue} W/m²·K`);
console.log(`- Max SHGC: ${energyCodeRequirements.maxSHGC}`);
console.log(`- Min VT: ${energyCodeRequirements.minVT}`);

testSystems.forEach(systemId => {
  const system = LayerBuilder.fromTemplate(systemId)
    .setDimensions(1200, 1500)
    .build();
    
  if (system) {
    const uCompliant = system.thermalProperties.uValue <= energyCodeRequirements.maxUValue;
    const shgcCompliant = system.opticalProperties.shgc <= energyCodeRequirements.maxSHGC;
    const vtCompliant = system.opticalProperties.visibleTransmittance >= energyCodeRequirements.minVT;
    const overallCompliant = uCompliant && shgcCompliant && vtCompliant;
    
    console.log(`\n${systemId}:`);
    console.log(`  U-Value: ${system.thermalProperties.uValue.toFixed(2)} ${uCompliant ? '✓' : '✗'}`);
    console.log(`  SHGC: ${system.opticalProperties.shgc.toFixed(3)} ${shgcCompliant ? '✓' : '✗'}`);
    console.log(`  VT: ${system.opticalProperties.visibleTransmittance.toFixed(3)} ${vtCompliant ? '✓' : '✗'}`);
    console.log(`  Compliant: ${overallCompliant ? '✅ YES' : '❌ NO'}`);
  }
});
```

## Performance Examples

### Example 11: Performance Benchmarking

Benchmark different calculation approaches.

```typescript
import { PerformanceMonitor, PerformanceOptimizer } from './src/core/performance/optimization.js';

// Clear all caches to start fresh
PerformanceOptimizer.clearAllCaches();

console.log('=== Performance Benchmarking ===');

// Test 1: Template vs. Manual Building
const iterations = 1000;

// Template approach (should be faster due to caching)
console.log('1. Template Building:');
const templateStart = performance.now();
for (let i = 0; i < iterations; i++) {
  LayerBuilder.fromTemplate('double-lowe-argon')
    .setDimensions(1200, 1800)
    .build();
}
const templateTime = performance.now() - templateStart;
console.log(`   ${iterations} systems: ${templateTime.toFixed(2)}ms`);
console.log(`   Average: ${(templateTime / iterations).toFixed(3)}ms per system`);

// Manual building approach
console.log('\n2. Manual Building:');
const manualStart = performance.now();
for (let i = 0; i < iterations; i++) {
  LayerBuilder.create()
    .addGlass('clear-float-6mm', 6)
    .addCoating('low-e-soft-coat')
    .addGap('argon', 16)
    .addGlass('clear-float-6mm', 6)
    .setDimensions(1200, 1800)
    .build();
}
const manualTime = performance.now() - manualStart;
console.log(`   ${iterations} systems: ${manualTime.toFixed(2)}ms`);
console.log(`   Average: ${(manualTime / iterations).toFixed(3)}ms per system`);

// Performance comparison
const speedup = templateTime < manualTime ? (manualTime / templateTime) : (templateTime / manualTime);
const faster = templateTime < manualTime ? 'Template' : 'Manual';
console.log(`\n${faster} approach is ${speedup.toFixed(1)}x faster`);

// Get global performance statistics
const stats = PerformanceOptimizer.getGlobalStats();
console.log('\nGlobal Performance Stats:');
Object.entries(stats.performance).forEach(([operation, opStats]) => {
  const perfStats = opStats as { count: number; average: number; total: number };
  console.log(`  ${operation}: ${perfStats.count} calls, ${perfStats.average.toFixed(3)}ms avg`);
});
```

### Example 12: Cache Efficiency Analysis

Analyze cache performance for different usage patterns.

```typescript
// Test cache efficiency with repeated calculations
console.log('=== Cache Efficiency Analysis ===');

// Clear caches
PerformanceOptimizer.clearAllCaches();

// Pattern 1: Identical calculations (should hit cache)
console.log('1. Identical Calculations (cache hits):');
const identical = Array(500).fill(null).map(() => ({
  template: 'double-lowe-argon',
  width: 1200,
  height: 1800
}));

const identicalStart = performance.now();
identical.forEach(config => {
  LayerBuilder.fromTemplate(config.template)
    .setDimensions(config.width, config.height)
    .build();
});
const identicalTime = performance.now() - identicalStart;

// Pattern 2: Varied calculations (cache misses)
console.log('\n2. Varied Calculations (cache misses):');
const varied = Array(500).fill(null).map((_, i) => ({
  template: 'double-lowe-argon',
  width: 1200 + (i % 100),
  height: 1800 + (i % 50)
}));

const variedStart = performance.now();
varied.forEach(config => {
  LayerBuilder.fromTemplate(config.template)
    .setDimensions(config.width, config.height)
    .build();
});
const variedTime = performance.now() - variedStart;

console.log(`Identical: ${identicalTime.toFixed(2)}ms (${(identicalTime/500).toFixed(3)}ms avg)`);
console.log(`Varied: ${variedTime.toFixed(2)}ms (${(variedTime/500).toFixed(3)}ms avg)`);
console.log(`Cache efficiency: ${((variedTime - identicalTime) / variedTime * 100).toFixed(1)}% faster with cache`);

// Show cache statistics
const finalStats = PerformanceOptimizer.getGlobalStats();
console.log('\nCache Statistics:');
Object.entries(finalStats.caches).forEach(([name, cacheStats]) => {
  const stats = cacheStats as { size: number; maxSize: number; hitRate: number };
  console.log(`  ${name}: ${stats.size}/${stats.maxSize} entries`);
});
```

## Integration Examples

### Example 13: React Component Integration

```typescript
import React, { useState, useEffect } from 'react';
import { LayerBuilder, GlazingSystem } from 'glazing-calc-iso15099';

interface GlazingCalculatorProps {
  template?: string;
  width?: number;
  height?: number;
}

const GlazingCalculator: React.FC<GlazingCalculatorProps> = ({
  template = 'double-clear-air',
  width = 1200,
  height = 1800
}) => {
  const [system, setSystem] = useState<GlazingSystem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateSystem = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = LayerBuilder.fromTemplate(template)
        .setDimensions(width, height)
        .build();
      
      setSystem(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateSystem();
  }, [template, width, height]);

  if (loading) return <div>Calculating...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!system) return <div>No system calculated</div>;

  return (
    <div className="glazing-results">
      <h3>Glazing Performance</h3>
      <div className="results-grid">
        <div className="result-item">
          <label>U-Value:</label>
          <span>{system.thermalProperties.uValue.toFixed(2)} W/m²·K</span>
        </div>
        <div className="result-item">
          <label>SHGC:</label>
          <span>{system.opticalProperties.shgc.toFixed(3)}</span>
        </div>
        <div className="result-item">
          <label>Visible Transmittance:</label>
          <span>{system.opticalProperties.visibleTransmittance.toFixed(3)}</span>
        </div>
        <div className="result-item">
          <label>Dimensions:</label>
          <span>{width} × {height} mm</span>
        </div>
      </div>
    </div>
  );
};

export default GlazingCalculator;
```

### Example 14: Node.js API Server

```typescript
import express from 'express';
import { LayerBuilder, GlazingSystemDatabase } from 'glazing-calc-iso15099';

const app = express();
app.use(express.json());

// Calculate glazing performance
app.post('/api/calculate', async (req, res) => {
  try {
    const { template, width, height, frame } = req.body;
    
    if (!template || !width || !height) {
      return res.status(400).json({ 
        error: 'Missing required parameters: template, width, height' 
      });
    }
    
    const system = LayerBuilder.fromTemplate(template)
      .setDimensions(width, height)
      .setFrame(frame || 'vinyl-standard')
      .build();

    if (!system) {
      return res.status(400).json({ error: 'Invalid configuration' });
    }

    res.json({
      success: true,
      results: {
        uValue: system.thermalProperties.uValue,
        rValue: system.thermalProperties.rValue,
        shgc: system.opticalProperties.shgc,
        visibleTransmittance: system.opticalProperties.visibleTransmittance,
        solarTransmittance: system.opticalProperties.solarTransmittance
      },
      system: {
        name: system.name,
        layers: system.layers.length,
        gaps: system.gaps.length,
        dimensions: `${system.width}×${system.height}mm`
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Calculation failed' 
    });
  }
});

// Get available templates
app.get('/api/templates', (req, res) => {
  const systemsDB = GlazingSystemDatabase.getInstance();
  const templates = systemsDB.getAllGlazingSystems();
  
  res.json({
    success: true,
    templates: templates.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      estimatedUValue: t.performance.estimatedUValue,
      estimatedSHGC: t.performance.estimatedSHGC
    }))
  });
});

// Get recommendations
app.post('/api/recommendations', (req, res) => {
  try {
    const { climate, application, targetUValue, targetSHGC } = req.body;
    
    const systemsDB = GlazingSystemDatabase.getInstance();
    const recommendations = systemsDB.getRecommendations({
      climate,
      application,
      targetUValue,
      targetSHGC
    });
    
    res.json({
      success: true,
      recommendations: recommendations.map(r => ({
        id: r.id,
        name: r.name,
        description: r.description,
        performance: r.performance
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Recommendation failed' 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Glazing calculator API running on port ${PORT}`);
});
```

## Troubleshooting Examples

### Example 15: Validation and Error Handling

```typescript
// Example of comprehensive validation and error handling
function buildGlazingSystemSafely(config: any) {
  console.log('=== Building Glazing System with Validation ===');
  
  try {
    // Start building
    const builder = LayerBuilder.create();
    
    // Add layers with validation
    if (config.layers && Array.isArray(config.layers)) {
      config.layers.forEach((layer: any, index: number) => {
        console.log(`Adding layer ${index + 1}: ${layer.type}`);
        
        if (layer.type === 'glass') {
          if (!layer.materialId || !layer.thickness) {
            throw new Error(`Layer ${index + 1}: Glass requires materialId and thickness`);
          }
          builder.addGlass(layer.materialId, layer.thickness);
          
          // Add coating if specified
          if (layer.coating) {
            builder.addCoating(layer.coating);
          }
        } else if (layer.type === 'gap') {
          if (!layer.gasId || !layer.thickness) {
            throw new Error(`Layer ${index + 1}: Gap requires gasId and thickness`);
          }
          builder.addGap(layer.gasId, layer.thickness);
        } else {
          throw new Error(`Layer ${index + 1}: Unknown layer type '${layer.type}'`);
        }
      });
    } else {
      throw new Error('Configuration must include layers array');
    }
    
    // Set dimensions
    if (config.width && config.height) {
      builder.setDimensions(config.width, config.height);
    } else {
      console.log('Warning: No dimensions specified, using defaults');
      builder.setDimensions(1200, 1800);
    }
    
    // Set frame if specified
    if (config.frame) {
      builder.setFrame(config.frame);
    }
    
    // Validate before building
    const validation = builder.validate();
    if (!validation.isValid) {
      console.log('❌ Validation failed:');
      validation.errors.forEach(error => console.log(`   Error: ${error}`));
      validation.warnings.forEach(warning => console.log(`   Warning: ${warning}`));
      return null;
    }
    
    if (validation.warnings.length > 0) {
      console.log('⚠️  Validation warnings:');
      validation.warnings.forEach(warning => console.log(`   Warning: ${warning}`));
    }
    
    // Build the system
    const system = builder.build();
    
    if (system) {
      console.log('✅ System built successfully:');
      console.log(`   U-Value: ${system.thermalProperties.uValue.toFixed(2)} W/m²·K`);
      console.log(`   SHGC: ${system.opticalProperties.shgc.toFixed(3)}`);
    }
    
    return system;
    
  } catch (error) {
    console.log('❌ Build failed:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

// Test with valid configuration
const validConfig = {
  layers: [
    { type: 'glass', materialId: 'clear-float-6mm', thickness: 6, coating: 'low-e-soft-coat' },
    { type: 'gap', gasId: 'argon', thickness: 16 },
    { type: 'glass', materialId: 'clear-float-6mm', thickness: 6 }
  ],
  width: 1200,
  height: 1800,
  frame: 'vinyl-premium'
};

// Test with invalid configuration
const invalidConfig = {
  layers: [
    { type: 'glass', materialId: 'invalid-material', thickness: 6 },
    { type: 'gap', gasId: 'argon' }, // Missing thickness
    { type: 'unknown', materialId: 'something' } // Invalid type
  ]
};

console.log('Testing valid configuration:');
buildGlazingSystemSafely(validConfig);

console.log('\nTesting invalid configuration:');
buildGlazingSystemSafely(invalidConfig);
```

### Example 16: Performance Debugging

```typescript
import { PerformanceMonitor, PerformanceOptimizer } from './src/core/performance/optimization.js';

// Performance debugging utility
function debugPerformance() {
  console.log('=== Performance Debugging ===');
  
  // Clear everything to start fresh
  PerformanceOptimizer.clearAllCaches();
  PerformanceMonitor.reset();
  
  // Simulate some calculations
  console.log('Running test calculations...');
  
  const testCases = [
    { template: 'single-clear-6mm', count: 100 },
    { template: 'double-clear-air', count: 200 },
    { template: 'double-lowe-argon', count: 300 },
    { template: 'triple-lowe-argon', count: 150 }
  ];
  
  testCases.forEach(testCase => {
    console.log(`\nTesting ${testCase.template} (${testCase.count} iterations):`);
    
    const start = performance.now();
    for (let i = 0; i < testCase.count; i++) {
      LayerBuilder.fromTemplate(testCase.template)
        .setDimensions(1200 + i, 1800 + i) // Vary dimensions
        .build();
    }
    const end = performance.now();
    
    console.log(`  Total time: ${(end - start).toFixed(2)}ms`);
    console.log(`  Average: ${((end - start) / testCase.count).toFixed(3)}ms per calculation`);
  });
  
  // Get detailed performance stats
  console.log('\n=== Detailed Performance Statistics ===');
  const stats = PerformanceOptimizer.getGlobalStats();
  
  console.log('\nCache Statistics:');
  Object.entries(stats.caches).forEach(([name, cacheStats]) => {
    const cache = cacheStats as { size: number; maxSize: number; hitRate: number };
    console.log(`  ${name}:`);
    console.log(`    Entries: ${cache.size}/${cache.maxSize}`);
    console.log(`    Usage: ${((cache.size / cache.maxSize) * 100).toFixed(1)}%`);
  });
  
  console.log('\nOperation Performance:');
  Object.entries(stats.performance).forEach(([operation, opStats]) => {
    const perf = opStats as { count: number; average: number; min: number; max: number; total: number };
    console.log(`  ${operation}:`);
    console.log(`    Executions: ${perf.count}`);
    console.log(`    Average: ${perf.average.toFixed(3)}ms`);
    console.log(`    Range: ${perf.min.toFixed(3)}ms - ${perf.max.toFixed(3)}ms`);
    console.log(`    Total: ${perf.total.toFixed(2)}ms`);
    
    // Calculate operations per second
    const opsPerSec = (perf.count / (perf.total / 1000)).toFixed(0);
    console.log(`    Throughput: ${opsPerSec} ops/sec`);
  });
  
  // Memory usage
  const memUsage = process.memoryUsage();
  console.log('\nMemory Usage:');
  console.log(`  RSS: ${(memUsage.rss / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Heap Used: ${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Heap Total: ${(memUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`);
  
  // Performance recommendations
  console.log('\n=== Performance Recommendations ===');
  
  const totalCacheEntries = Object.values(stats.caches)
    .reduce((sum, cache) => sum + (cache as { size: number }).size, 0);
  
  if (totalCacheEntries > 0) {
    const memPerEntry = memUsage.heapUsed / totalCacheEntries / 1024; // KB
    console.log(`✓ Cache is active with ${totalCacheEntries} entries`);
    console.log(`✓ Memory per cache entry: ${memPerEntry.toFixed(2)} KB`);
  }
  
  const totalOperations = Object.values(stats.performance)
    .reduce((sum, perf) => sum + (perf as { count: number }).count, 0);
  
  const totalTime = Object.values(stats.performance)
    .reduce((sum, perf) => sum + (perf as { total: number }).total, 0);
  
  if (totalOperations > 0 && totalTime > 0) {
    const overallThroughput = totalOperations / (totalTime / 1000);
    console.log(`✓ Overall throughput: ${overallThroughput.toFixed(0)} operations/second`);
    
    if (overallThroughput > 10000) {
      console.log('✅ Excellent performance!');
    } else if (overallThroughput > 1000) {
      console.log('✅ Good performance');
    } else {
      console.log('⚠️  Consider optimization');
    }
  }
}

// Run performance debugging
debugPerformance();
```

This comprehensive examples documentation provides real-world usage patterns, performance optimization techniques, and practical integration examples for the ISO 15099 Glazing Calculator library.