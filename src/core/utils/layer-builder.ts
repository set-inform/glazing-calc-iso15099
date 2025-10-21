/**
 * Easy Layer Builder Utility
 * 
 * Provides simple interfaces for users to easily add layers, configure systems,
 * and build complete window assemblies with minimal effort.
 */

import type { GlazingSystem } from '../types/index.js';
import { GlazingSystemDatabase } from '../materials/glazing-system-database.js';
import { MaterialDatabase } from '../materials/database.js';

/**
 * Simplified layer configuration for easy user input
 */
export interface LayerConfig {
  type: 'glass' | 'coating' | 'gap' | 'shading';
  material?: string; // Material ID
  thickness?: number; // mm
  gasType?: 'air' | 'argon' | 'krypton' | 'xenon';
  position?: 'interior' | 'exterior' | 'between-glass';
}

/**
 * Simple window configuration
 */
export interface WindowConfig {
  width: number; // mm
  height: number; // mm
  orientation?: {
    tilt: number; // degrees from horizontal
    azimuth: number; // degrees (0=south, 90=west, 180=north, 270=east)
  };
  frame?: string; // Frame template ID
  shading?: string[]; // Shading device template IDs
}

/**
 * Easy Layer Builder - Simplified interface for users
 */
export class LayerBuilder {
  private systemDB: GlazingSystemDatabase;
  private materialDB: MaterialDatabase;
  private layers: LayerConfig[] = [];
  private windowConfig: WindowConfig = { width: 1000, height: 1500 };

  constructor() {
    this.systemDB = GlazingSystemDatabase.getInstance();
    this.materialDB = MaterialDatabase.getInstance();
  }

  /**
   * Start with a pre-configured system template
   */
  static fromTemplate(templateId: string): LayerBuilder {
    const builder = new LayerBuilder();
    const template = builder.systemDB.getGlazingSystem(templateId);
    
    if (template) {
      // Convert template to layer configs
      template.layers.forEach(layer => {
        builder.layers.push({
          type: 'glass',
          material: layer.materialId,
          thickness: layer.thickness
        });
        
        if (layer.coatingId) {
          builder.layers.push({
            type: 'coating',
            material: layer.coatingId
          });
        }
      });
      
      template.gaps.forEach(gap => {
        builder.layers.push({
          type: 'gap',
          gasType: gap.gasType,
          thickness: gap.thickness
        });
      });
    }
    
    return builder;
  }

  /**
   * Start with an empty configuration
   */
  static create(): LayerBuilder {
    return new LayerBuilder();
  }

  /**
   * Add a glass layer
   */
  addGlass(materialId: string, thickness?: number): LayerBuilder {
    this.layers.push({
      type: 'glass',
      material: materialId,
      thickness: thickness
    });
    return this;
  }

  /**
   * Add a coating to the last glass layer
   */
  addCoating(coatingId: string): LayerBuilder {
    this.layers.push({
      type: 'coating',
      material: coatingId
    });
    return this;
  }

  /**
   * Add a gas gap
   */
  addGap(gasType: 'air' | 'argon' | 'krypton' | 'xenon', thickness: number): LayerBuilder {
    this.layers.push({
      type: 'gap',
      gasType: gasType,
      thickness: thickness
    });
    return this;
  }

  /**
   * Add shading device
   */
  addShading(shadingId: string, position: 'interior' | 'exterior' | 'between-glass'): LayerBuilder {
    this.layers.push({
      type: 'shading',
      material: shadingId,
      position: position
    });
    return this;
  }

  /**
   * Set window dimensions
   */
  setDimensions(width: number, height: number): LayerBuilder {
    this.windowConfig.width = width;
    this.windowConfig.height = height;
    return this;
  }

  /**
   * Set window orientation
   */
  setOrientation(tilt: number, azimuth: number): LayerBuilder {
    this.windowConfig.orientation = { tilt, azimuth };
    return this;
  }

  /**
   * Set frame type
   */
  setFrame(frameId: string): LayerBuilder {
    this.windowConfig.frame = frameId;
    return this;
  }

  /**
   * Get available materials by category
   */
  getAvailableMaterials(): {
    glass: Array<{ id: string; name: string; description?: string }>;
    coatings: Array<{ id: string; name: string }>;
    gases: Array<{ id: string; name: string }>;
    frames: Array<{ id: string; name: string; material: string }>;
    shading: Array<{ id: string; name: string; type: string }>;
  } {
    const systemDB = this.systemDB;
    
    return {
      glass: [
        { id: 'clear-float-3mm', name: 'Clear Glass 3mm' },
        { id: 'clear-float-4mm', name: 'Clear Glass 4mm' },
        { id: 'clear-float-6mm', name: 'Clear Glass 6mm' },
        { id: 'clear-float-8mm', name: 'Clear Glass 8mm' },
        { id: 'bronze-tinted-6mm', name: 'Bronze Tinted 6mm' },
        { id: 'grey-tinted-6mm', name: 'Grey Tinted 6mm' },
        { id: 'low-iron-4mm', name: 'Low Iron 4mm' }
      ],
      coatings: [
        { id: 'low-e-soft-coat', name: 'Low-E Soft Coat' },
        { id: 'low-e-hard-coat', name: 'Low-E Hard Coat' },
        { id: 'solar-control-coating', name: 'Solar Control' },
        { id: 'reflective-coating', name: 'Reflective' }
      ],
      gases: [
        { id: 'air', name: 'Air' },
        { id: 'argon', name: 'Argon' },
        { id: 'krypton', name: 'Krypton' },
        { id: 'xenon', name: 'Xenon' }
      ],
      frames: systemDB.getFrames().map(f => ({
        id: f.id,
        name: f.name,
        material: f.material
      })),
      shading: systemDB.getShadingDevices().map(s => ({
        id: s.id,
        name: s.name,
        type: s.type
      }))
    };
  }

  /**
   * Get popular system templates for quick selection
   */
  getPopularTemplates(): Array<{ id: string; name: string; description: string; performance: any }> {
    const popular = [
      'single-clear-6mm',
      'double-clear-air',
      'double-lowe-argon',
      'triple-lowe-argon'
    ];
    
    return popular.map(id => {
      const template = this.systemDB.getGlazingSystem(id);
      return template ? {
        id: template.id,
        name: template.name,
        description: template.description,
        performance: template.performance
      } : null;
    }).filter(Boolean) as any[];
  }

  /**
   * Validate current configuration
   */
  validate(): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for glass layers
    const glassLayers = this.layers.filter(l => l.type === 'glass');
    if (glassLayers.length === 0) {
      errors.push('At least one glass layer is required');
    }

    // Check gap configuration
    const gaps = this.layers.filter(l => l.type === 'gap');
    if (glassLayers.length > 1 && gaps.length !== glassLayers.length - 1) {
      errors.push(`Expected ${glassLayers.length - 1} gas gaps for ${glassLayers.length} glass layers`);
    }

    // Check material availability
    this.layers.forEach((layer, index) => {
      if (layer.type === 'glass' && layer.material) {
        const material = this.materialDB.getMaterial(layer.material);
        if (!material) {
          errors.push(`Glass material not found: ${layer.material} (layer ${index + 1})`);
        }
      }
      
      if (layer.type === 'gap' && layer.gasType) {
        const gas = this.materialDB.getGas(layer.gasType);
        if (!gas) {
          errors.push(`Gas not found: ${layer.gasType} (layer ${index + 1})`);
        }
      }
    });

    // Warnings for performance
    if (glassLayers.length === 1) {
      warnings.push('Single glazing has poor thermal performance');
    }

    const hasLowE = this.layers.some(l => l.type === 'coating' && 
      l.material && l.material.includes('low-e'));
    if (glassLayers.length > 1 && !hasLowE) {
      warnings.push('Consider adding Low-E coating for better thermal performance');
    }

    const hasArgon = gaps.some(g => g.gasType === 'argon' || g.gasType === 'krypton');
    if (gaps.length > 0 && !hasArgon) {
      warnings.push('Consider using argon or krypton gas fill for better thermal performance');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Build the complete glazing system
   */
  build(): GlazingSystem | null {
    const validation = this.validate();
    if (!validation.isValid) {
      throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
    }

    const glassLayers = this.layers.filter(l => l.type === 'glass');
    const gaps = this.layers.filter(l => l.type === 'gap');
    const coatings = this.layers.filter(l => l.type === 'coating');

    const layers = glassLayers.map((layer, index) => {
      const material = this.materialDB.getMaterial(layer.material!);
      if (!material) throw new Error(`Material not found: ${layer.material}`);

      // Find associated coating for this layer
      const coating = coatings.find((_, coatingIndex) => {
        // Simple association: coating follows its glass layer
        return coatingIndex === index;
      });

      return {
        id: `layer-${index + 1}`,
        material,
        thickness: layer.thickness || 6,
        position: index + 1,
        coating: coating ? this.getCoatingFromId(coating.material!) : undefined
      };
    });

    const gasGaps = gaps.map((gap, index) => {
      const gas = this.materialDB.getGas(gap.gasType!);
      if (!gas) throw new Error(`Gas not found: ${gap.gasType}`);

      return {
        id: `gap-${index + 1}`,
        gas,
        thickness: gap.thickness!,
        pressure: 101325,
        temperature: 20
      };
    });

    return {
      id: `custom-system-${Date.now()}`,
      name: 'Custom Glazing System',
      layers,
      gaps: gasGaps,
      width: this.windowConfig.width,
      height: this.windowConfig.height
    };
  }

  /**
   * Get estimated performance before building
   */
  estimatePerformance(): { uValue: number; shgc: number; description: string } {
    const glassCount = this.layers.filter(l => l.type === 'glass').length;
    const hasLowE = this.layers.some(l => l.type === 'coating' && 
      l.material && l.material.includes('low-e'));
    const hasArgon = this.layers.some(l => l.type === 'gap' && 
      (l.gasType === 'argon' || l.gasType === 'krypton'));

    let estimatedU = 5.8; // Single glazing baseline
    let estimatedSHGC = 0.81;
    let description = '';

    if (glassCount === 1) {
      description = 'Single glazing - basic thermal performance';
    } else if (glassCount === 2) {
      estimatedU = hasArgon ? 2.6 : 2.8;
      estimatedSHGC = 0.70;
      if (hasLowE) {
        estimatedU = 1.4;
        estimatedSHGC = 0.60;
        description = 'High-performance double glazing with Low-E';
      } else {
        description = 'Standard double glazing';
      }
    } else if (glassCount === 3) {
      estimatedU = hasLowE ? 0.8 : 1.2;
      estimatedSHGC = hasLowE ? 0.50 : 0.60;
      description = 'Triple glazing - excellent thermal performance';
    }

    return {
      uValue: estimatedU,
      shgc: estimatedSHGC,
      description
    };
  }

  /**
   * Get current configuration summary
   */
  getSummary(): {
    layers: number;
    gaps: number;
    coatings: number;
    shading: number;
    dimensions: string;
    estimated: ReturnType<typeof this.estimatePerformance>;
  } {
    return {
      layers: this.layers.filter(l => l.type === 'glass').length,
      gaps: this.layers.filter(l => l.type === 'gap').length,
      coatings: this.layers.filter(l => l.type === 'coating').length,
      shading: this.layers.filter(l => l.type === 'shading').length,
      dimensions: `${this.windowConfig.width}×${this.windowConfig.height}mm`,
      estimated: this.estimatePerformance()
    };
  }

  /**
   * Clear all layers and start over
   */
  clear(): LayerBuilder {
    this.layers = [];
    return this;
  }

  /**
   * Export configuration for saving/loading
   */
  export(): {
    layers: LayerConfig[];
    window: WindowConfig;
    timestamp: string;
  } {
    return {
      layers: [...this.layers],
      window: { ...this.windowConfig },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Import configuration
   */
  import(config: { layers: LayerConfig[]; window: WindowConfig }): LayerBuilder {
    this.layers = [...config.layers];
    this.windowConfig = { ...config.window };
    return this;
  }

  // Helper method to get coating object
  private getCoatingFromId(id: string): any {
    const coatings: { [key: string]: any } = {
      'low-e-soft-coat': {
        id: 'low-e-soft-coat',
        name: 'Low-E Soft Coat',
        type: 'low-e',
        emissivity: 0.04,
        solarReflectance: 0.15,
        visibleReflectance: 0.12,
        position: 'surface3'
      },
      'low-e-hard-coat': {
        id: 'low-e-hard-coat',
        name: 'Low-E Hard Coat',
        type: 'low-e',
        emissivity: 0.15,
        solarReflectance: 0.20,
        visibleReflectance: 0.18,
        position: 'surface2'
      },
      'solar-control-coating': {
        id: 'solar-control-coating',
        name: 'Solar Control Coating',
        type: 'solar-control',
        emissivity: 0.08,
        solarReflectance: 0.45,
        visibleReflectance: 0.25,
        position: 'surface2'
      }
    };
    
    return coatings[id];
  }
}