import { LayerBuilder } from './src/core/utils/layer-builder.js';

console.log('🔧 Easy Layer Builder Demonstration');
console.log('===================================\n');

/**
 * Demo 1: Building from a template
 */
console.log('1. Building from Template:');
console.log('--------------------------');

const templateBuilder = LayerBuilder.fromTemplate('double-lowe-argon');
console.log('Starting with template: Double Low-E with Argon');

let summary = templateBuilder.getSummary();
console.log(`📋 Initial configuration:`);
console.log(`   Layers: ${summary.layers}, Gaps: ${summary.gaps}, Coatings: ${summary.coatings}`);
console.log(`   Dimensions: ${summary.dimensions}`);
console.log(`   Estimated Performance: U=${summary.estimated.uValue} W/m²·K, SHGC=${summary.estimated.shgc}`);
console.log(`   Description: ${summary.estimated.description}`);

// Customize the template
templateBuilder
  .setDimensions(1500, 2000)
  .setOrientation(90, 180) // Vertical, south-facing
  .setFrame('vinyl-premium');

console.log('\n✅ Customized with larger dimensions and premium vinyl frame');

/**
 * Demo 2: Building from scratch
 */
console.log('\n\n2. Building Custom System from Scratch:');
console.log('---------------------------------------');

const customBuilder = LayerBuilder.create();

// Add layers step by step
customBuilder
  .addGlass('clear-float-6mm', 6)
  .addGap('argon', 16)
  .addGlass('clear-float-6mm', 6)
  .addCoating('low-e-soft-coat')
  .addGap('argon', 16)
  .addGlass('clear-float-4mm', 4)
  .setDimensions(1200, 1800)
  .setFrame('fiberglass-premium')
  .addShading('venetian-aluminum-interior', 'interior');

console.log('Building triple-glazed system with Low-E coating and shading...');

summary = customBuilder.getSummary();
console.log(`📋 Custom configuration:`);
console.log(`   Layers: ${summary.layers}, Gaps: ${summary.gaps}, Coatings: ${summary.coatings}, Shading: ${summary.shading}`);
console.log(`   Dimensions: ${summary.dimensions}`);
console.log(`   Estimated Performance: U=${summary.estimated.uValue} W/m²·K, SHGC=${summary.estimated.shgc}`);
console.log(`   Description: ${summary.estimated.description}`);

/**
 * Demo 3: Validation and Error Handling
 */
console.log('\n\n3. Validation and Error Handling:');
console.log('----------------------------------');

const invalidBuilder = LayerBuilder.create()
  .addGap('argon', 12)  // Gap without glass - invalid
  .setDimensions(800, 1200);

const validation = invalidBuilder.validate();
console.log(`❌ Invalid configuration validation:`);
console.log(`   Valid: ${validation.isValid}`);
console.log(`   Errors: ${validation.errors.join(', ')}`);
console.log(`   Warnings: ${validation.warnings.join(', ')}`);

// Fix the configuration
invalidBuilder
  .clear()  // Start over
  .addGlass('clear-float-6mm')
  .addGap('air', 12)  // Now valid
  .addGlass('clear-float-6mm');

const validValidation = invalidBuilder.validate();
console.log(`\n✅ Fixed configuration validation:`);
console.log(`   Valid: ${validValidation.isValid}`);
console.log(`   Warnings: ${validValidation.warnings.join(', ') || 'None'}`);

/**
 * Demo 4: Available Materials
 */
console.log('\n\n4. Available Materials Catalog:');
console.log('-------------------------------');

const materials = customBuilder.getAvailableMaterials();

console.log(`🪟 Glass Materials (${materials.glass.length} options):`);
materials.glass.slice(0, 4).forEach(glass => {
  console.log(`   - ${glass.name} (${glass.id})`);
});

console.log(`\n🌟 Coatings (${materials.coatings.length} options):`);
materials.coatings.forEach(coating => {
  console.log(`   - ${coating.name} (${coating.id})`);
});

console.log(`\n💨 Gas Fills (${materials.gases.length} options):`);
materials.gases.forEach(gas => {
  console.log(`   - ${gas.name} (${gas.id})`);
});

console.log(`\n🖼️ Frame Options (${materials.frames.length} options):`);
materials.frames.slice(0, 3).forEach(frame => {
  console.log(`   - ${frame.name} (${frame.material})`);
});

/**
 * Demo 5: Popular Templates for Quick Start
 */
console.log('\n\n5. Popular Templates for Quick Start:');
console.log('-------------------------------------');

const popularTemplates = customBuilder.getPopularTemplates();

console.log(`🎯 Quick Start Options (${popularTemplates.length} templates):`);
popularTemplates.forEach(template => {
  console.log(`\n📋 ${template.name}:`);
  console.log(`   Description: ${template.description}`);
  console.log(`   Performance: U=${template.performance.estimatedUValue} W/m²·K, SHGC=${template.performance.estimatedSHGC}`);
});

/**
 * Demo 6: Building and Configuration Export
 */
console.log('\n\n6. Building Complete Systems:');
console.log('-----------------------------');

try {
  console.log('🔨 Building the custom triple-glazed system...');
  const glazingSystem = customBuilder.build();
  
  if (glazingSystem) {
    console.log(`✅ Success! Built: ${glazingSystem.name}`);
    console.log(`   System ID: ${glazingSystem.id}`);
    console.log(`   Dimensions: ${glazingSystem.width}×${glazingSystem.height}mm`);
    console.log(`   Glass Layers: ${glazingSystem.layers.length}`);
    console.log(`   Gas Gaps: ${glazingSystem.gaps.length}`);
    
    glazingSystem.layers.forEach((layer, index) => {
      console.log(`   Layer ${index + 1}: ${layer.material.name} (${layer.thickness}mm)`);
      if (layer.coating) {
        console.log(`     + ${layer.coating.name} coating`);
      }
    });
    
    glazingSystem.gaps.forEach((gap, index) => {
      console.log(`   Gap ${index + 1}: ${gap.gas.name} (${gap.thickness}mm)`);
    });
  } else {
    console.log('❌ Build returned null - validation may have failed');
  }
  
} catch (error) {
  console.log(`❌ Build failed: ${error}`);
}

/**
 * Demo 7: Configuration Import/Export
 */
console.log('\n\n7. Configuration Save/Load:');
console.log('---------------------------');

const config = customBuilder.export();
console.log('💾 Exported configuration:');
console.log(`   Layers: ${config.layers.length} components`);
console.log(`   Window: ${config.window.width}×${config.window.height}mm`);
console.log(`   Timestamp: ${config.timestamp}`);

// Import into new builder
const importedBuilder = LayerBuilder.create().import(config);
const importedSummary = importedBuilder.getSummary();

console.log('\n📥 Imported configuration:');
console.log(`   Layers: ${importedSummary.layers}, Gaps: ${importedSummary.gaps}`);
console.log(`   Estimated U-Value: ${importedSummary.estimated.uValue} W/m²·K`);

/**
 * Demo 8: Step-by-Step Building Guide
 */
console.log('\n\n8. Step-by-Step Building Guide:');
console.log('-------------------------------');

console.log('📝 Easy glazing system building process:');
console.log('\n1️⃣ Start with a template or create from scratch:');
console.log('   LayerBuilder.fromTemplate("double-lowe-argon")');
console.log('   LayerBuilder.create()');

console.log('\n2️⃣ Add layers in order (outside to inside):');
console.log('   .addGlass("clear-float-6mm", 6)');
console.log('   .addCoating("low-e-soft-coat")');
console.log('   .addGap("argon", 16)');
console.log('   .addGlass("clear-float-6mm", 6)');

console.log('\n3️⃣ Configure window details:');
console.log('   .setDimensions(1200, 1800)');
console.log('   .setFrame("vinyl-premium")');
console.log('   .addShading("venetian-aluminum-interior", "interior")');

console.log('\n4️⃣ Validate and build:');
console.log('   const validation = builder.validate()');
console.log('   const system = builder.build()');

console.log('\n✅ Layer Builder Demonstration Complete!');
console.log('Users can now easily configure glazing systems with minimal code.');
console.log('The builder provides validation, estimation, and step-by-step guidance.');