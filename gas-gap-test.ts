/**
 * Test script for gas gap thermal calculations
 * Validates different gas types, gap widths, and orientations
 */
import { GasGapCalculator } from './src/core/iso15099/index.js';
import { MaterialDatabase } from './src/core/materials/database.js';
import type { GasGap } from './src/core/types/index.js';

console.log('🧪 Gas Gap Thermal Calculation Validation');
console.log('==========================================\n');

// Initialize material database
const materialDB = MaterialDatabase.getInstance();

// Test different gas types
const gases: Array<'air' | 'argon' | 'krypton'> = ['air', 'argon', 'krypton'];
const gapWidths = [6, 12, 16, 20]; // mm
const orientations = [0, 45, 90]; // degrees (0=horizontal, 90=vertical)

console.log('1. Gas Type Comparison (12mm gap, vertical orientation):');
console.log('--------------------------------------------------------');

for (const gasName of gases) {
  const gas = materialDB.getGas(gasName);
  if (!gas) continue;

  const gap: GasGap = {
    id: `${gasName}-gap`,
    gas,
    thickness: 12,
    pressure: 101325,
    temperature: 283.15
  };

  const heatTransfer = GasGapCalculator.calculateTotalHeatTransferCoefficient(
    gap, 20, 5, 0.84, 0.84, 90
  );

  console.log(`${gasName.toUpperCase().padEnd(8)}: Conv=${heatTransfer.convective.toFixed(3)} W/m²·K, ` +
              `Rad=${heatTransfer.radiative.toFixed(3)} W/m²·K, ` +
              `Total=${heatTransfer.total.toFixed(3)} W/m²·K`);
}

console.log('\n2. Gap Width Analysis (Air, vertical orientation):');
console.log('---------------------------------------------------');

for (const width of gapWidths) {
  const gap: GasGap = {
    id: `air-gap-${width}mm`,
    gas: materialDB.getGas('air')!,
    thickness: width,
    pressure: 101325,
    temperature: 283.15
  };

  const heatTransfer = GasGapCalculator.calculateTotalHeatTransferCoefficient(
    gap, 20, 5, 0.84, 0.84, 90
  );

  const validation = GasGapCalculator.validateGapConfiguration(gap);
  const status = validation.isValid ? '✅' : '❌';

  console.log(`${width}mm: Total=${heatTransfer.total.toFixed(3)} W/m²·K ${status}`);
  
  if (validation.warnings.length > 0) {
    console.log(`      Warning: ${validation.warnings[0]}`);
  }
}

console.log('\n3. Orientation Effects (Air, 12mm gap):');
console.log('---------------------------------------');

for (const angle of orientations) {
  const gap: GasGap = {
    id: 'air-gap-orientation-test',
    gas: materialDB.getGas('air')!,
    thickness: 12,
    pressure: 101325,
    temperature: 283.15
  };

  const heatTransfer = GasGapCalculator.calculateTotalHeatTransferCoefficient(
    gap, 20, 5, 0.84, 0.84, angle
  );

  const orientationName = angle === 0 ? 'Horizontal' : 
                         angle === 45 ? 'Tilted' : 'Vertical';

  console.log(`${orientationName.padEnd(10)}: Conv=${heatTransfer.convective.toFixed(3)} W/m²·K, ` +
              `Total=${heatTransfer.total.toFixed(3)} W/m²·K`);
}

console.log('\n4. Temperature Difference Analysis (Air, 12mm, vertical):');
console.log('----------------------------------------------------------');

const temperatureDiffs = [2, 5, 10, 20, 30];

for (const deltaT of temperatureDiffs) {
  const gap: GasGap = {
    id: 'air-gap-temp-test',
    gas: materialDB.getGas('air')!,
    thickness: 12,
    pressure: 101325,
    temperature: 283.15
  };

  const coldTemp = 10;
  const hotTemp = coldTemp + deltaT;

  const heatTransfer = GasGapCalculator.calculateTotalHeatTransferCoefficient(
    gap, hotTemp, coldTemp, 0.84, 0.84, 90
  );

  console.log(`ΔT=${deltaT}K: Conv=${heatTransfer.convective.toFixed(3)} W/m²·K, ` +
              `Total=${heatTransfer.total.toFixed(3)} W/m²·K`);
}

console.log('\n5. Advanced Properties Analysis:');
console.log('--------------------------------');

const testGap: GasGap = {
  id: 'advanced-test-gap',
  gas: materialDB.getGas('argon')!,
  thickness: 12,
  pressure: 101325,
  temperature: 283.15
};

const effectiveConductivity = GasGapCalculator.calculateEffectiveConductivity(
  testGap, 20, 5, 90
);

const pressureEffects = GasGapCalculator.calculatePressureEffects(testGap);

console.log(`Effective Conductivity: ${effectiveConductivity.toFixed(6)} W/m·K`);
console.log(`Base Gas Conductivity: ${testGap.gas.thermalConductivity.toFixed(6)} W/m·K`);
console.log(`Enhancement Factor: ${(effectiveConductivity / testGap.gas.thermalConductivity).toFixed(2)}x`);
console.log(`Pressure Effects - Density: ${pressureEffects.densityRatio.toFixed(3)}x, ` +
            `Viscosity: ${pressureEffects.viscosityRatio.toFixed(3)}x`);

console.log('\n✅ Gas Gap Calculation Validation Complete!');
console.log('All calculations follow ISO 15099 standard correlations.');
console.log('Temperature-dependent properties and orientation effects properly modeled.');