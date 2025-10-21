/**
 * Demo script showing the advanced ISO 15099 calculation engine
 */
import { ISO15099Calculator, GasGapCalculator } from './src/core/iso15099/index.js';
import { MaterialDatabase } from './src/core/materials/database.js';
import type { GlazingSystem, EnvironmentalConditions } from './src/core/types/index.js';

// Initialize material database
const materialDB = MaterialDatabase.getInstance();

// Create a double-glazed system
const doubleGlazedSystem: GlazingSystem = {
  id: 'double-glazed-demo',
  name: 'Double Glazed Unit (6-12-6)',
  width: 1000, // mm
  height: 1000, // mm
  layers: [
    {
      id: 'outer-glass',
      position: 1,
      material: materialDB.getMaterial('clear-float-6mm')!,
      thickness: 6
    },
    {
      id: 'inner-glass',
      position: 2, 
      material: materialDB.getMaterial('clear-float-6mm')!,
      thickness: 6
    }
  ],
  gaps: [
    {
      id: 'air-gap',
      gas: materialDB.getGas('air')!,
      thickness: 12,
      pressure: 101325, // Pa (standard atmospheric pressure)
      temperature: 283.15 // K (10°C average)
    }
  ]
};

// Standard winter conditions
const winterConditions: EnvironmentalConditions = {
  outdoorTemperature: -10,
  indoorTemperature: 20,
  windSpeed: 5.5,
  solarIrradiance: 300,
  indoorRelativeHumidity: 50,
  outdoorRelativeHumidity: 80
};

// Summer conditions  
const summerConditions: EnvironmentalConditions = {
  outdoorTemperature: 35,
  indoorTemperature: 25,
  windSpeed: 2.5,
  solarIrradiance: 800,
  indoorRelativeHumidity: 60,
  outdoorRelativeHumidity: 50
};

// Perform calculations
console.log('🌡️ Advanced ISO 15099 Glazing Calculator Demo');
console.log('================================================\n');

console.log('System Configuration:');
console.log(`- ${doubleGlazedSystem.name}`);
console.log(`- Layer 1: ${doubleGlazedSystem.layers[0].thickness}mm ${doubleGlazedSystem.layers[0].material.name}`);
console.log(`- Gap: ${doubleGlazedSystem.gaps[0].thickness}mm ${doubleGlazedSystem.gaps[0].gas.name}`);
console.log(`- Layer 2: ${doubleGlazedSystem.layers[1].thickness}mm ${doubleGlazedSystem.layers[1].material.name}\n`);

// Winter calculation
console.log('Winter Conditions (-10°C exterior, 20°C interior):');
const winterResult = ISO15099Calculator.calculate(doubleGlazedSystem, winterConditions);

if (winterResult.validation.isValid) {
  const { results } = winterResult;
  console.log(`- U-Value: ${results.uValue.toFixed(3)} W/m²·K`);
  console.log(`- G-Value: ${results.gValue.toFixed(3)}`);
  console.log(`- Light Transmittance: ${results.ltValue.toFixed(3)}`);
  console.log(`- Surface Temperatures: [${results.surfaceTemperatures.map(t => t.toFixed(1)).join(', ')}]°C`);
  console.log(`- Condensation Risk: ${results.condensationRisk ? 'YES' : 'NO'}`);
  console.log(`- Total Heat Gain: ${results.totalHeatGain.toFixed(1)} W/m²`);
  console.log(`- Calculation Time: ${winterResult.calculationTime.toFixed(2)}ms\n`);
} else {
  console.log('❌ Winter calculation failed:');
  winterResult.validation.errors.forEach(error => console.log(`  - ${error}`));
  console.log();
}

// Summer calculation
console.log('Summer Conditions (35°C exterior, 25°C interior):');
const summerResult = ISO15099Calculator.calculate(doubleGlazedSystem, summerConditions);

if (summerResult.validation.isValid) {
  const { results } = summerResult;
  console.log(`- U-Value: ${results.uValue.toFixed(3)} W/m²·K`);
  console.log(`- G-Value: ${results.gValue.toFixed(3)}`);
  console.log(`- Light Transmittance: ${results.ltValue.toFixed(3)}`);
  console.log(`- Surface Temperatures: [${results.surfaceTemperatures.map(t => t.toFixed(1)).join(', ')}]°C`);
  console.log(`- Solar Heat Gain: ${results.solarGain.toFixed(1)} W/m²`);
  console.log(`- Total Heat Gain: ${results.totalHeatGain.toFixed(1)} W/m²`);
  console.log(`- Calculation Time: ${summerResult.calculationTime.toFixed(2)}ms\n`);
} else {
  console.log('❌ Summer calculation failed:');
  summerResult.validation.errors.forEach(error => console.log(`  - ${error}`));
  console.log();
}

// Performance comparison
console.log('🚀 Advanced Features Implemented:');
console.log('- Matrix-based heat balance solver with Gaussian elimination');
console.log('- Iterative temperature solution with convergence checking');
console.log('- Heat transfer coefficients with Nusselt number correlations');
console.log('- Radiative and convective heat transfer modeling');
console.log('- Surface energy balance equations');
console.log('- Linearized radiation terms for improved convergence');
console.log('- Comprehensive gas gap thermal calculations');
console.log('- ISO 15099 Rayleigh/Nusselt number correlations');
console.log('- Temperature-dependent gas properties');
console.log('- Automatic relaxation parameter adjustment');
console.log('- Based on Windows-CalcEngine architecture patterns\n');

// Demonstrate gas gap calculations
console.log('🌡️ Advanced Gas Gap Analysis:');
const airGap = doubleGlazedSystem.gaps[0];
const hotTemp = 15;
const coldTemp = 5;

const gapValidation = GasGapCalculator.validateGapConfiguration(airGap);
console.log(`- Gap Validation: ${gapValidation.isValid ? 'VALID' : 'INVALID'}`);
if (gapValidation.warnings.length > 0) {
  gapValidation.warnings.forEach(warning => console.log(`  Warning: ${warning}`));
}

const heatTransfer = GasGapCalculator.calculateTotalHeatTransferCoefficient(
  airGap, hotTemp, coldTemp
);
console.log(`- Convective Coefficient: ${heatTransfer.convective.toFixed(3)} W/m²·K`);
console.log(`- Radiative Coefficient: ${heatTransfer.radiative.toFixed(3)} W/m²·K`);
console.log(`- Total Heat Transfer: ${heatTransfer.total.toFixed(3)} W/m²·K`);

const effectiveConductivity = GasGapCalculator.calculateEffectiveConductivity(
  airGap, hotTemp, coldTemp
);
console.log(`- Effective Conductivity: ${effectiveConductivity.toFixed(6)} W/m·K`);
console.log(`- Enhancement Factor: ${(effectiveConductivity / airGap.gas.thermalConductivity).toFixed(2)}x\n`);

console.log('✅ Issue #5 Gas Gap Calculations Complete!');
console.log('Ready for advanced glazing thermal performance analysis.');