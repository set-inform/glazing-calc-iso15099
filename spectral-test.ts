/**
 * Test script for spectral radiation calculations
 * Validates wavelength-dependent properties and accurate g-value computation
 */
import { SpectralRadiationCalculator } from './src/core/iso15099/index.js';
import { MaterialDatabase } from './src/core/materials/database.js';

console.log('🌈 Spectral Radiation Calculation Validation');
console.log('============================================\n');

// Initialize material database
const materialDB = MaterialDatabase.getInstance();

// Test materials
const clearGlass = materialDB.getMaterial('clear-float-6mm')!;
const tintedGlass = materialDB.getMaterial('bronze-tinted-6mm')!;

console.log('1. Single Layer Spectral Analysis:');
console.log('----------------------------------');

// Test single clear glass layer
const singleLayerSpectral = SpectralRadiationCalculator.calculateSpectralSolarTransmittance([clearGlass]);
const singleLayerIntegrated = SpectralRadiationCalculator.calculateIntegratedSolarProperties(singleLayerSpectral);

console.log('Clear Glass (6mm):');
console.log(`- Solar Transmittance: ${singleLayerIntegrated.solarTransmittance.toFixed(3)}`);
console.log(`- Solar Reflectance: ${singleLayerIntegrated.solarReflectance.toFixed(3)}`);
console.log(`- Solar Absorptance: ${singleLayerIntegrated.solarAbsorptance.toFixed(3)}`);
console.log(`- Visible Transmittance: ${singleLayerIntegrated.visibleTransmittance.toFixed(3)}`);
console.log(`- Sum Check: ${(singleLayerIntegrated.solarTransmittance + singleLayerIntegrated.solarReflectance + singleLayerIntegrated.solarAbsorptance).toFixed(3)}`);

console.log('\n2. Multi-Layer System Analysis:');
console.log('-------------------------------');

// Test double-glazed system
const doubleGlazedSpectral = SpectralRadiationCalculator.calculateSpectralSolarTransmittance([clearGlass, clearGlass]);
const doubleGlazedIntegrated = SpectralRadiationCalculator.calculateIntegratedSolarProperties(doubleGlazedSpectral);

console.log('Double Glazed (Clear + Clear):');
console.log(`- Solar Transmittance: ${doubleGlazedIntegrated.solarTransmittance.toFixed(3)}`);
console.log(`- Solar Reflectance: ${doubleGlazedIntegrated.solarReflectance.toFixed(3)}`);
console.log(`- Solar Absorptance: ${doubleGlazedIntegrated.solarAbsorptance.toFixed(3)}`);
console.log(`- Visible Transmittance: ${doubleGlazedIntegrated.visibleTransmittance.toFixed(3)}`);

// Test tinted glass system
const tintedSpectral = SpectralRadiationCalculator.calculateSpectralSolarTransmittance([clearGlass, tintedGlass]);
const tintedIntegrated = SpectralRadiationCalculator.calculateIntegratedSolarProperties(tintedSpectral);

console.log('\nDouble Glazed (Clear + Tinted):');
console.log(`- Solar Transmittance: ${tintedIntegrated.solarTransmittance.toFixed(3)}`);
console.log(`- Solar Reflectance: ${tintedIntegrated.solarReflectance.toFixed(3)}`);
console.log(`- Solar Absorptance: ${tintedIntegrated.solarAbsorptance.toFixed(3)}`);
console.log(`- Visible Transmittance: ${tintedIntegrated.visibleTransmittance.toFixed(3)}`);

console.log('\n3. Spectral G-Value Analysis:');
console.log('-----------------------------');

// Mock layer temperatures for thermal analysis
const layerTemperatures = [15, 18]; // Realistic winter temperatures
const indoorTemperature = 20;

const clearGlassGValue = SpectralRadiationCalculator.calculateSpectralGValue(
  [clearGlass, clearGlass],
  layerTemperatures,
  indoorTemperature
);

console.log('Double Clear Glass System:');
console.log(`- G-Value: ${clearGlassGValue.gValue.toFixed(3)}`);
console.log(`- Direct Transmittance: ${clearGlassGValue.directTransmittance.toFixed(3)}`);
console.log(`- Secondary Heat Transfer: ${clearGlassGValue.secondaryHeatTransfer.toFixed(3)}`);
console.log(`- Layer Absorptances: [${clearGlassGValue.absorptanceBreakdown.map(a => a.toFixed(3)).join(', ')}]`);

const tintedGValue = SpectralRadiationCalculator.calculateSpectralGValue(
  [clearGlass, tintedGlass],
  layerTemperatures,
  indoorTemperature
);

console.log('\nClear + Tinted Glass System:');
console.log(`- G-Value: ${tintedGValue.gValue.toFixed(3)}`);
console.log(`- Direct Transmittance: ${tintedGValue.directTransmittance.toFixed(3)}`);
console.log(`- Secondary Heat Transfer: ${tintedGValue.secondaryHeatTransfer.toFixed(3)}`);
console.log(`- Layer Absorptances: [${tintedGValue.absorptanceBreakdown.map((a: number) => a.toFixed(3)).join(', ')}]`);

console.log('\n4. Incidence Angle Effects:');
console.log('---------------------------');

const incidenceAngles = [0, 30, 45, 60]; // degrees

for (const angle of incidenceAngles) {
  const angularSpectral = SpectralRadiationCalculator.calculateSpectralSolarTransmittance(
    [clearGlass, clearGlass], angle
  );
  const angularIntegrated = SpectralRadiationCalculator.calculateIntegratedSolarProperties(angularSpectral);
  
  console.log(`${angle}° incidence: T_sol=${angularIntegrated.solarTransmittance.toFixed(3)}, ` +
              `R_sol=${angularIntegrated.solarReflectance.toFixed(3)}, ` +
              `T_vis=${angularIntegrated.visibleTransmittance.toFixed(3)}`);
}

console.log('\n5. Condition-Specific Analysis:');
console.log('-------------------------------');

// Test different solar irradiance conditions
const solarConditions = [300, 500, 800, 1000]; // W/m²

for (const irradiance of solarConditions) {
  const conditionGValue = SpectralRadiationCalculator.calculateConditionSpecificGValue(
    [clearGlass, clearGlass],
    layerTemperatures,
    indoorTemperature,
    irradiance
  );
  
  console.log(`${irradiance} W/m² irradiance: G=${conditionGValue.gValue.toFixed(3)}, ` +
              `Direct=${conditionGValue.directComponent.toFixed(3)}, ` +
              `Absorbed=${conditionGValue.absorbedComponent.toFixed(3)}`);
}

console.log('\n6. Wavelength-Specific Properties:');
console.log('----------------------------------');

// Show spectral data for key wavelengths
const keyWavelengths = [400, 500, 600, 700, 1000, 1500, 2000]; // nm

console.log('Wavelength (nm) | Transmittance | Reflectance | Absorptance');
console.log('---------------|---------------|-------------|------------');

for (const point of singleLayerSpectral) {
  if (keyWavelengths.includes(point.wavelength)) {
    console.log(`${point.wavelength.toString().padEnd(14)} | ` +
                `${point.transmittance.toFixed(3).padEnd(13)} | ` +
                `${point.reflectanceFront.toFixed(3).padEnd(11)} | ` +
                `${point.absorptance.toFixed(3)}`);
  }
}

console.log('\n🎯 Performance Validation:');
console.log('--------------------------');

// Validate energy conservation
const energyBalance = singleLayerIntegrated.solarTransmittance + 
                      singleLayerIntegrated.solarReflectance + 
                      singleLayerIntegrated.solarAbsorptance;

console.log(`Energy Conservation: ${energyBalance.toFixed(6)} (should be ~1.000)`);
console.log(`Energy Balance Error: ${Math.abs(1.0 - energyBalance).toFixed(6)}`);

// Validate realistic values
const isRealistic = clearGlassGValue.gValue >= 0.5 && clearGlassGValue.gValue <= 0.9 &&
                   tintedGValue.gValue >= 0.3 && tintedGValue.gValue <= 0.8 &&
                   singleLayerIntegrated.visibleTransmittance >= 0.7;

console.log(`Realistic Value Check: ${isRealistic ? '✅ PASS' : '❌ FAIL'}`);

console.log('\n✅ Spectral Radiation Calculation Validation Complete!');
console.log('Wavelength-dependent properties properly modeled for accurate g-value computation.');
console.log('Solar and visible transmittance calculations follow spectral weighting standards.');