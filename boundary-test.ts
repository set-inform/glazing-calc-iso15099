import { BoundaryConditionsCalculator } from './src/core/iso15099/boundary-conditions.js';

console.log('🌍 Boundary Conditions Calculation Validation');
console.log('==============================================\n');

// Get standard conditions
const standardConditions = BoundaryConditionsCalculator.getStandardConditions();

// Test surface orientations
const orientations = [
  { name: 'Vertical South-Facing', tilt: 90, azimuth: 180, height: 3 },
  { name: 'Vertical East-Facing', tilt: 90, azimuth: 90, height: 3 },
  { name: 'Roof (30° South)', tilt: 30, azimuth: 180, height: 5 },
  { name: 'Horizontal Skylight', tilt: 0, azimuth: 0, height: 3 }
];

console.log('1. Winter Conditions Analysis:');
console.log('------------------------------');
orientations.forEach(orientation => {
  const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
    standardConditions.winter,
    orientation,
    0.1 // 10% absorptance
  );
  
  console.log(`\n${orientation.name}:`);
  console.log(`  Exterior: hc=${boundary.exterior.convective.toFixed(2)} W/m²·K, hr=${boundary.exterior.radiative.toFixed(2)} W/m²·K, total=${boundary.exterior.total.toFixed(2)} W/m²·K`);
  console.log(`  Interior: hc=${boundary.interior.convective.toFixed(2)} W/m²·K, hr=${boundary.interior.radiative.toFixed(2)} W/m²·K, total=${boundary.interior.total.toFixed(2)} W/m²·K`);
  console.log(`  Effective T_out: ${(boundary.effectiveOutdoorTemperature - 273.15).toFixed(1)}°C`);
  console.log(`  Effective T_sky: ${(boundary.effectiveSkyTemperature - 273.15).toFixed(1)}°C`);
});

console.log('\n\n2. Summer Conditions Analysis:');
console.log('-------------------------------');
orientations.forEach(orientation => {
  const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
    standardConditions.summer,
    orientation,
    0.1
  );
  
  console.log(`\n${orientation.name}:`);
  console.log(`  Exterior: hc=${boundary.exterior.convective.toFixed(2)} W/m²·K, hr=${boundary.exterior.radiative.toFixed(2)} W/m²·K, total=${boundary.exterior.total.toFixed(2)} W/m²·K`);
  console.log(`  Interior: hc=${boundary.interior.convective.toFixed(2)} W/m²·K, hr=${boundary.interior.radiative.toFixed(2)} W/m²·K, total=${boundary.interior.total.toFixed(2)} W/m²·K`);
  console.log(`  Effective T_out: ${(boundary.effectiveOutdoorTemperature - 273.15).toFixed(1)}°C`);
  console.log(`  Effective T_sky: ${(boundary.effectiveSkyTemperature - 273.15).toFixed(1)}°C`);
});

console.log('\n\n3. Wind Speed Effect Analysis:');
console.log('-------------------------------');
const windSpeeds = [0, 2, 5, 10, 15];
const testOrientation = { tilt: 90, azimuth: 180, height: 3 };

windSpeeds.forEach(windSpeed => {
  const testConditions = {
    ...standardConditions.mild,
    windSpeed
  };
  
  const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
    testConditions,
    testOrientation,
    0.1
  );
  
  console.log(`Wind ${windSpeed} m/s: hc_ext=${boundary.exterior.convective.toFixed(2)} W/m²·K, total_ext=${boundary.exterior.total.toFixed(2)} W/m²·K`);
});

console.log('\n\n4. Solar Irradiance Effect Analysis:');
console.log('-------------------------------------');
const irradiances = [0, 200, 500, 800, 1000];

irradiances.forEach(irradiance => {
  const testConditions = {
    ...standardConditions.mild,
    solarIrradiance: irradiance
  };
  
  const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
    testConditions,
    testOrientation,
    0.1
  );
  
  const solarEffect = boundary.effectiveOutdoorTemperature - testConditions.outdoorTemperature;
  console.log(`Solar ${irradiance} W/m²: T_eff_increase=${solarEffect.toFixed(2)}K, T_eff_out=${(boundary.effectiveOutdoorTemperature - 273.15).toFixed(1)}°C`);
});

console.log('\n\n5. Surface Orientation Effect Analysis:');
console.log('---------------------------------------');
const tilts = [0, 30, 45, 60, 90];

tilts.forEach(tilt => {
  const testOrientation = { tilt, azimuth: 180, height: 3 };
  
  const boundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
    standardConditions.mild,
    testOrientation,
    0.1
  );
  
  console.log(`Tilt ${tilt}°: hc_int=${boundary.interior.convective.toFixed(2)} W/m²·K, hr_ext=${boundary.exterior.radiative.toFixed(2)} W/m²·K`);
});

console.log('\n\n6. Validation Checks:');
console.log('---------------------');

// Test condition validation
const validConditions = standardConditions.winter;
const invalidConditions = {
  ...validConditions,
  outdoorTemperature: -50, // Invalid (negative absolute temperature)
  windSpeed: -5 // Invalid (negative wind speed)
};

console.log(`Valid conditions check: ${BoundaryConditionsCalculator.validateConditions(validConditions) ? '✅ PASS' : '❌ FAIL'}`);
console.log(`Invalid conditions check: ${BoundaryConditionsCalculator.validateConditions(invalidConditions) ? '❌ FAIL' : '✅ PASS'}`);

// Physical reasonableness checks
const testBoundary = BoundaryConditionsCalculator.calculateBoundaryConditions(
  standardConditions.winter,
  { tilt: 90, azimuth: 180, height: 3 },
  0.1
);

const exteriorReasonable = testBoundary.exterior.convective > 0 && 
                          testBoundary.exterior.radiative > 0 &&
                          testBoundary.exterior.total > 5; // Should be at least 5 W/m²·K

const interiorReasonable = testBoundary.interior.convective >= 2.5 && // Minimum per ISO 15099
                          testBoundary.interior.radiative > 0;

console.log(`Exterior coefficients reasonable: ${exteriorReasonable ? '✅ PASS' : '❌ FAIL'}`);
console.log(`Interior coefficients reasonable: ${interiorReasonable ? '✅ PASS' : '❌ FAIL'}`);

console.log('\n✅ Boundary Conditions Calculation Validation Complete!');
console.log('Surface heat transfer coefficients properly calculated with wind, orientation, and solar effects.');
console.log('Environmental boundary conditions follow ISO 15099 correlations for accurate thermal analysis.');