import { GlazingSystemDatabase } from './src/core/materials/glazing-system-database.js';

console.log('🏗️ Glazing System Database Validation');
console.log('=====================================\n');

// Initialize the database
const systemDB = GlazingSystemDatabase.getInstance();

/**
 * Test Case 1: Glazing Systems Catalog
 */
console.log('1. Available Glazing Systems:');
console.log('-----------------------------');

const allSystems = systemDB.getGlazingSystems();
console.log(`Total glazing systems available: ${allSystems.length}\n`);

allSystems.forEach(system => {
  console.log(`📋 ${system.name} (${system.id})`);
  console.log(`   Category: ${system.category.toUpperCase()}`);
  console.log(`   Performance: U=${system.performance.estimatedUValue} W/m²·K, SHGC=${system.performance.estimatedSHGC}, VT=${system.performance.estimatedVT}`);
  console.log(`   Layers: ${system.layers.length}, Gaps: ${system.gaps.length}`);
  console.log(`   Applications: ${system.applications.join(', ')}`);
  if (system.certifications) {
    console.log(`   Certifications: ${system.certifications.join(', ')}`);
  }
  console.log('');
});

/**
 * Test Case 2: Building Complete Glazing Systems
 */
console.log('\n2. Building Complete Glazing Systems:');
console.log('-------------------------------------');

const testSystems = ['single-clear-6mm', 'double-lowe-argon', 'triple-krypton-premium'];

testSystems.forEach(systemId => {
  console.log(`\n🔧 Building system: ${systemId}`);
  
  try {
    const system = systemDB.buildGlazingSystem(systemId, { width: 1200, height: 1800 });
    
    if (system) {
      console.log(`✅ Success: ${system.name}`);
      console.log(`   Dimensions: ${system.width}x${system.height}mm`);
      console.log(`   Layers:`);
      system.layers.forEach((layer, index) => {
        console.log(`     ${index + 1}. ${layer.material.name} (${layer.thickness}mm)`);
        if (layer.coating) {
          console.log(`        + ${layer.coating.name} coating`);
        }
      });
      if (system.gaps.length > 0) {
        console.log(`   Gaps:`);
        system.gaps.forEach((gap, index) => {
          console.log(`     ${index + 1}. ${gap.gas.name} (${gap.thickness}mm)`);
        });
      }
    } else {
      console.log(`❌ Failed to build system`);
    }
  } catch (error) {
    console.log(`❌ Error: ${error}`);
  }
});

/**
 * Test Case 3: Frame Database
 */
console.log('\n\n3. Frame Database:');
console.log('------------------');

const allFrames = systemDB.getFrames();
console.log(`Total frame types available: ${allFrames.length}\n`);

allFrames.forEach(frame => {
  console.log(`🖼️ ${frame.name} (${frame.id})`);
  console.log(`   Material: ${frame.material.toUpperCase()}`);
  console.log(`   Thermal Break: ${frame.thermalBreak ? 'Yes' : 'No'}`);
  console.log(`   U-Value: ${frame.uValue} W/m²·K`);
  console.log(`   Dimensions: ${frame.width}x${frame.depth}mm`);
  console.log(`   Applications: ${frame.applications.join(', ')}`);
  console.log('');
});

/**
 * Test Case 4: Shading Device Database
 */
console.log('\n4. Shading Device Database:');
console.log('---------------------------');

const allShading = systemDB.getShadingDevices();
console.log(`Total shading devices available: ${allShading.length}\n`);

allShading.forEach(device => {
  console.log(`🌞 ${device.name} (${device.id})`);
  console.log(`   Type: ${device.type}, Position: ${device.position}`);
  console.log(`   Material: ${device.material}, Color: ${device.color || 'N/A'}`);
  console.log(`   Solar Performance: T=${device.solarTransmittance}, R=${device.solarReflectance}`);
  console.log(`   Shading Coefficient: ${device.shadinCoefficient}`);
  if (device.slatWidth) {
    console.log(`   Slat Details: ${device.slatWidth}mm width, ${device.slatAngle}° angle, ${device.slatSpacing}mm spacing`);
  }
  console.log('');
});

/**
 * Test Case 5: Category Filtering
 */
console.log('\n5. Category and Application Filtering:');
console.log('--------------------------------------');

console.log('\n🏠 Residential Applications:');
const residentialSystems = systemDB.getGlazingSystems(undefined, 'residential');
residentialSystems.forEach(sys => {
  console.log(`   - ${sys.name} (${sys.category})`);
});

console.log('\n🏢 Energy Efficient Systems:');
const energyEfficientSystems = systemDB.getGlazingSystems(undefined, 'energy-efficient');
energyEfficientSystems.forEach(sys => {
  console.log(`   - ${sys.name} (U=${sys.performance.estimatedUValue} W/m²·K)`);
});

console.log('\n🪟 Triple Glazing Systems:');
const tripleSystems = systemDB.getGlazingSystems('triple');
tripleSystems.forEach(sys => {
  console.log(`   - ${sys.name} (SHGC=${sys.performance.estimatedSHGC})`);
});

/**
 * Test Case 6: Search Functionality
 */
console.log('\n\n6. Search Functionality:');
console.log('------------------------');

const searchQueries = ['low-e', 'aluminum', 'solar'];

searchQueries.forEach(query => {
  console.log(`\n🔍 Search results for "${query}":`);
  const results = systemDB.searchComponents(query);
  
  if (results.glazingSystems.length > 0) {
    console.log(`   Glazing Systems (${results.glazingSystems.length}):`);
    results.glazingSystems.forEach(sys => console.log(`     - ${sys.name}`));
  }
  
  if (results.frames.length > 0) {
    console.log(`   Frames (${results.frames.length}):`);
    results.frames.forEach(frame => console.log(`     - ${frame.name}`));
  }
  
  if (results.shadingDevices.length > 0) {
    console.log(`   Shading Devices (${results.shadingDevices.length}):`);
    results.shadingDevices.forEach(device => console.log(`     - ${device.name}`));
  }
});

/**
 * Test Case 7: Recommendations by Application
 */
console.log('\n\n7. Application-Based Recommendations:');
console.log('-------------------------------------');

const applications = ['passive-house', 'commercial', 'premium'];

applications.forEach(app => {
  console.log(`\n🎯 Recommendations for "${app}" applications:`);
  const recommendations = systemDB.getRecommendations(app);
  
  console.log(`   Glazing Systems: ${recommendations.glazingSystems.length} options`);
  recommendations.glazingSystems.forEach(sys => 
    console.log(`     - ${sys.name} (U=${sys.performance.estimatedUValue} W/m²·K)`)
  );
  
  console.log(`   Frames: ${recommendations.frames.length} options`);
  recommendations.frames.forEach(frame => 
    console.log(`     - ${frame.name} (${frame.material})`)
  );
});

/**
 * Test Case 8: Building Shading Devices
 */
console.log('\n\n8. Building Shading Devices:');
console.log('-----------------------------');

const shadingDeviceIds = ['venetian-aluminum-interior', 'screen-exterior-solar', 'between-glass-venetian'];

shadingDeviceIds.forEach(deviceId => {
  console.log(`\n🔧 Building shading device: ${deviceId}`);
  
  const device = systemDB.buildShadingDevice(deviceId);
  if (device) {
    console.log(`✅ Success: ${device.name}`);
    console.log(`   Type: ${device.type}, Position: ${device.position}`);
    console.log(`   Transmittance: ${device.transmittance?.toFixed(3) || 'N/A'}`);
    console.log(`   Reflectance Front: ${device.reflectanceFront?.toFixed(3) || 'N/A'}`);
    if (device.slatWidth) {
      console.log(`   Slat Width: ${device.slatWidth}mm`);
    }
  } else {
    console.log(`❌ Failed to build device`);
  }
});

/**
 * Test Case 9: Performance Summary
 */
console.log('\n\n9. Database Performance Summary:');
console.log('--------------------------------');

console.log(`📊 Database Statistics:`);
console.log(`   Glazing System Templates: ${allSystems.length}`);
console.log(`   Frame Templates: ${allFrames.length}`);
console.log(`   Shading Device Templates: ${allShading.length}`);

console.log(`\n📈 Performance Range (Glazing Systems):`);
const uValues = allSystems.map(sys => sys.performance.estimatedUValue);
const shgcValues = allSystems.map(sys => sys.performance.estimatedSHGC);

console.log(`   U-Value Range: ${Math.min(...uValues).toFixed(1)} - ${Math.max(...uValues).toFixed(1)} W/m²·K`);
console.log(`   SHGC Range: ${Math.min(...shgcValues).toFixed(2)} - ${Math.max(...shgcValues).toFixed(2)}`);

console.log(`\n🏷️ Categories Available:`);
const categories = [...new Set(allSystems.map(sys => sys.category))];
categories.forEach(cat => {
  const count = allSystems.filter(sys => sys.category === cat).length;
  console.log(`   ${cat.toUpperCase()}: ${count} systems`);
});

console.log('\n✅ Glazing System Database Validation Complete!');
console.log('Comprehensive component library ready for easy layer assembly.');
console.log('Users can now easily select and configure complete glazing systems.');