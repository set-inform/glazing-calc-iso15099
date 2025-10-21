/**
 * Comprehensive Glazing System Database
 * 
 * Provides easy access to pre-configured glazing systems, frames, shading devices,
 * and other components for building complete window assemblies.
 */

import type { 
  GlazingSystem, 
  ShadingDevice, 
  Coating 
} from '../types/index.js';
import { MaterialDatabase } from './database.js';

/**
 * Pre-configured glazing system templates
 */
export interface GlazingSystemTemplate {
  id: string;
  name: string;
  description: string;
  category: 'single' | 'double' | 'triple' | 'quad' | 'custom';
  performance: {
    estimatedUValue: number; // W/m²·K
    estimatedSHGC: number;
    estimatedVT: number; // Visible transmittance
  };
  layers: {
    materialId: string;
    thickness?: number; // mm, override material default
    coatingId?: string;
  }[];
  gaps: {
    gasType: 'air' | 'argon' | 'krypton' | 'xenon' | 'co2';
    thickness: number; // mm
    pressure?: number; // Pa
  }[];
  applications: string[];
  certifications?: string[];
}

/**
 * Frame database for window frames
 */
export interface FrameTemplate {
  id: string;
  name: string;
  description: string;
  material: 'aluminum' | 'vinyl' | 'wood' | 'fiberglass' | 'steel' | 'composite';
  thermalBreak: boolean;
  uValue: number; // W/m²·K
  width: number; // mm
  depth: number; // mm
  color?: string;
  finish?: string;
  manufacturer?: string;
  productCode?: string;
  applications: string[];
}

/**
 * Shading device database
 */
export interface ShadingTemplate {
  id: string;
  name: string;
  description: string;
  type: 'venetian-blind' | 'roller-blind' | 'pleated-shade' | 'insect-screen' | 'exterior-screen';
  position: 'interior' | 'between-glass' | 'exterior';
  material: string;
  color?: string;
  // Optical properties
  solarTransmittance: number;
  solarReflectance: number;
  visibleTransmittance: number;
  // Venetian blind specific
  slatWidth?: number; // mm
  slatAngle?: number; // degrees
  slatSpacing?: number; // mm
  // Performance impact
  shadinCoefficient: number;
  daylightingFactor: number;
  manufacturer?: string;
  productCode?: string;
}

/**
 * Complete glazing system database
 */
export class GlazingSystemDatabase {
  private static instance: GlazingSystemDatabase;
  private materialDB: MaterialDatabase;
  
  // Pre-configured glazing systems
  private glazingSystems: GlazingSystemTemplate[] = [
    // Single Glazing Systems
    {
      id: 'single-clear-6mm',
      name: 'Single Clear Glass 6mm',
      description: 'Basic single glazing for non-thermal applications',
      category: 'single',
      performance: { estimatedUValue: 5.8, estimatedSHGC: 0.81, estimatedVT: 0.88 },
      layers: [{ materialId: 'clear-float-6mm' }],
      gaps: [],
      applications: ['non-thermal', 'greenhouse', 'commercial-display']
    },
    {
      id: 'single-tinted-6mm',
      name: 'Single Tinted Glass 6mm',
      description: 'Single tinted glazing for solar control',
      category: 'single',
      performance: { estimatedUValue: 5.8, estimatedSHGC: 0.65, estimatedVT: 0.65 },
      layers: [{ materialId: 'bronze-tinted-6mm' }],
      gaps: [],
      applications: ['solar-control', 'commercial', 'automotive']
    },
    
    // Double Glazing Systems
    {
      id: 'double-clear-air',
      name: 'Double Clear with Air Gap',
      description: 'Standard double glazing with air-filled cavity',
      category: 'double',
      performance: { estimatedUValue: 2.8, estimatedSHGC: 0.70, estimatedVT: 0.78 },
      layers: [
        { materialId: 'clear-float-6mm' },
        { materialId: 'clear-float-6mm' }
      ],
      gaps: [{ gasType: 'air', thickness: 12 }],
      applications: ['residential', 'commercial', 'standard-efficiency']
    },
    {
      id: 'double-clear-argon',
      name: 'Double Clear with Argon',
      description: 'Enhanced double glazing with argon gas fill',
      category: 'double',
      performance: { estimatedUValue: 2.6, estimatedSHGC: 0.70, estimatedVT: 0.78 },
      layers: [
        { materialId: 'clear-float-6mm' },
        { materialId: 'clear-float-6mm' }
      ],
      gaps: [{ gasType: 'argon', thickness: 16 }],
      applications: ['residential', 'energy-efficient', 'premium']
    },
    {
      id: 'double-lowe-argon',
      name: 'Double Low-E with Argon',
      description: 'High-performance double glazing with low-E coating',
      category: 'double',
      performance: { estimatedUValue: 1.4, estimatedSHGC: 0.60, estimatedVT: 0.70 },
      layers: [
        { materialId: 'clear-float-6mm' },
        { materialId: 'clear-float-6mm', coatingId: 'low-e-soft-coat' }
      ],
      gaps: [{ gasType: 'argon', thickness: 16 }],
      applications: ['energy-efficient', 'residential', 'premium', 'passive-house']
    },
    {
      id: 'double-solar-control',
      name: 'Double Solar Control',
      description: 'Solar control double glazing for hot climates',
      category: 'double',
      performance: { estimatedUValue: 1.6, estimatedSHGC: 0.35, estimatedVT: 0.50 },
      layers: [
        { materialId: 'clear-float-6mm', coatingId: 'solar-control-coating' },
        { materialId: 'clear-float-6mm' }
      ],
      gaps: [{ gasType: 'argon', thickness: 12 }],
      applications: ['solar-control', 'commercial', 'hot-climate', 'office-buildings']
    },
    
    // Triple Glazing Systems
    {
      id: 'triple-lowe-argon',
      name: 'Triple Low-E with Argon',
      description: 'Ultimate thermal performance triple glazing',
      category: 'triple',
      performance: { estimatedUValue: 0.8, estimatedSHGC: 0.50, estimatedVT: 0.65 },
      layers: [
        { materialId: 'clear-float-4mm' },
        { materialId: 'clear-float-4mm', coatingId: 'low-e-soft-coat' },
        { materialId: 'clear-float-4mm' }
      ],
      gaps: [
        { gasType: 'argon', thickness: 12 },
        { gasType: 'argon', thickness: 12 }
      ],
      applications: ['passive-house', 'ultra-efficient', 'cold-climate', 'premium-residential']
    },
    {
      id: 'triple-krypton-premium',
      name: 'Triple with Krypton Premium',
      description: 'Highest performance triple glazing with krypton gas',
      category: 'triple',
      performance: { estimatedUValue: 0.6, estimatedSHGC: 0.48, estimatedVT: 0.60 },
      layers: [
        { materialId: 'clear-float-4mm' },
        { materialId: 'clear-float-4mm', coatingId: 'low-e-soft-coat' },
        { materialId: 'clear-float-4mm', coatingId: 'low-e-hard-coat' }
      ],
      gaps: [
        { gasType: 'krypton', thickness: 10 },
        { gasType: 'krypton', thickness: 10 }
      ],
      applications: ['passive-house', 'extreme-cold', 'research', 'demonstration'],
      certifications: ['ENERGY_STAR_MOST_EFFICIENT', 'PASSIVE_HOUSE_CERTIFIED']
    }
  ];

  // Frame templates
  private frameTemplates: FrameTemplate[] = [
    {
      id: 'aluminum-standard',
      name: 'Standard Aluminum Frame',
      description: 'Basic aluminum frame without thermal break',
      material: 'aluminum',
      thermalBreak: false,
      uValue: 7.0,
      width: 50,
      depth: 60,
      applications: ['commercial', 'budget', 'non-thermal']
    },
    {
      id: 'aluminum-thermal-break',
      name: 'Thermal Break Aluminum',
      description: 'High-performance aluminum frame with thermal break',
      material: 'aluminum',
      thermalBreak: true,
      uValue: 3.2,
      width: 65,
      depth: 75,
      applications: ['commercial', 'residential', 'energy-efficient']
    },
    {
      id: 'vinyl-residential',
      name: 'Residential Vinyl Frame',
      description: 'Multi-chamber vinyl frame for residential use',
      material: 'vinyl',
      thermalBreak: false,
      uValue: 2.8,
      width: 70,
      depth: 80,
      applications: ['residential', 'cost-effective', 'standard-efficiency']
    },
    {
      id: 'vinyl-premium',
      name: 'Premium Vinyl Frame',
      description: 'High-performance vinyl frame with multiple chambers',
      material: 'vinyl',
      thermalBreak: false,
      uValue: 2.2,
      width: 80,
      depth: 90,
      applications: ['residential', 'energy-efficient', 'premium']
    },
    {
      id: 'wood-traditional',
      name: 'Traditional Wood Frame',
      description: 'Solid wood frame for traditional applications',
      material: 'wood',
      thermalBreak: false,
      uValue: 2.0,
      width: 75,
      depth: 85,
      applications: ['residential', 'historic', 'traditional', 'premium']
    },
    {
      id: 'fiberglass-premium',
      name: 'Premium Fiberglass Frame',
      description: 'High-performance fiberglass frame with excellent durability',
      material: 'fiberglass',
      thermalBreak: false,
      uValue: 1.8,
      width: 75,
      depth: 85,
      applications: ['residential', 'premium', 'high-performance', 'coastal']
    }
  ];

  // Shading device templates
  private shadingTemplates: ShadingTemplate[] = [
    {
      id: 'venetian-aluminum-interior',
      name: 'Interior Aluminum Venetian Blinds',
      description: 'Adjustable aluminum slats for interior mounting',
      type: 'venetian-blind',
      position: 'interior',
      material: 'aluminum',
      color: 'white',
      solarTransmittance: 0.15,
      solarReflectance: 0.65,
      visibleTransmittance: 0.20,
      slatWidth: 25,
      slatAngle: 45,
      slatSpacing: 23,
      shadinCoefficient: 0.45,
      daylightingFactor: 0.25
    },
    {
      id: 'roller-fabric-interior',
      name: 'Interior Fabric Roller Blind',
      description: 'Light filtering fabric roller blind',
      type: 'roller-blind',
      position: 'interior',
      material: 'polyester-fabric',
      color: 'beige',
      solarTransmittance: 0.25,
      solarReflectance: 0.45,
      visibleTransmittance: 0.35,
      shadinCoefficient: 0.55,
      daylightingFactor: 0.40
    },
    {
      id: 'screen-exterior-solar',
      name: 'Exterior Solar Screen',
      description: 'High-performance exterior solar screen',
      type: 'exterior-screen',
      position: 'exterior',
      material: 'vinyl-coated-fiberglass',
      color: 'charcoal',
      solarTransmittance: 0.05,
      solarReflectance: 0.75,
      visibleTransmittance: 0.15,
      shadinCoefficient: 0.25,
      daylightingFactor: 0.20
    },
    {
      id: 'between-glass-venetian',
      name: 'Between-Glass Venetian Blinds',
      description: 'Motorized venetian blinds installed between glazing layers',
      type: 'venetian-blind',
      position: 'between-glass',
      material: 'aluminum',
      color: 'silver',
      solarTransmittance: 0.12,
      solarReflectance: 0.68,
      visibleTransmittance: 0.18,
      slatWidth: 16,
      slatAngle: 0,
      slatSpacing: 15,
      shadinCoefficient: 0.35,
      daylightingFactor: 0.22
    },
    {
      id: 'screen-retractable',
      name: 'Retractable Exterior Screen',
      description: 'Exterior retractable screen system',
      type: 'exterior-screen',
      position: 'exterior',
      material: 'acrylic-fabric',
      color: 'sand',
      solarTransmittance: 0.02,
      solarReflectance: 0.85,
      visibleTransmittance: 0.05,
      shadinCoefficient: 0.15,
      daylightingFactor: 0.08
    }
  ];

  private constructor() {
    this.materialDB = MaterialDatabase.getInstance();
  }

  public static getInstance(): GlazingSystemDatabase {
    if (!GlazingSystemDatabase.instance) {
      GlazingSystemDatabase.instance = new GlazingSystemDatabase();
    }
    return GlazingSystemDatabase.instance;
  }

  /**
   * Get all available glazing system templates
   */
  public getGlazingSystems(category?: string, application?: string): GlazingSystemTemplate[] {
    let systems = this.glazingSystems;
    
    if (category) {
      systems = systems.filter(sys => sys.category === category);
    }
    
    if (application) {
      systems = systems.filter(sys => sys.applications.includes(application));
    }
    
    return systems;
  }

  /**
   * Get specific glazing system template by ID
   */
  public getGlazingSystem(id: string): GlazingSystemTemplate | null {
    return this.glazingSystems.find(sys => sys.id === id) || null;
  }

  /**
   * Build complete glazing system from template
   */
  public buildGlazingSystem(templateId: string, customDimensions?: { width: number; height: number }): GlazingSystem | null {
    const template = this.getGlazingSystem(templateId);
    if (!template) return null;

    const layers = template.layers.map((layer, index) => {
      const material = this.materialDB.getMaterial(layer.materialId);
      if (!material) throw new Error(`Material not found: ${layer.materialId}`);

      return {
        id: `layer-${index + 1}`,
        material,
        thickness: layer.thickness || 6, // Default 6mm
        position: index + 1,
        coating: layer.coatingId ? this.getCoating(layer.coatingId) : undefined
      };
    });

    const gaps = template.gaps.map((gap, index) => {
      const gas = this.materialDB.getGas(gap.gasType);
      if (!gas) throw new Error(`Gas not found: ${gap.gasType}`);

      return {
        id: `gap-${index + 1}`,
        gas,
        thickness: gap.thickness,
        pressure: gap.pressure || 101325,
        temperature: 20
      };
    });

    return {
      id: `system-${templateId}`,
      name: template.name,
      layers,
      gaps,
      width: customDimensions?.width || 1000,
      height: customDimensions?.height || 1500
    };
  }

  /**
   * Get all frame templates
   */
  public getFrames(material?: string): FrameTemplate[] {
    if (material) {
      return this.frameTemplates.filter(frame => frame.material === material);
    }
    return this.frameTemplates;
  }

  /**
   * Get specific frame template
   */
  public getFrame(id: string): FrameTemplate | null {
    return this.frameTemplates.find(frame => frame.id === id) || null;
  }

  /**
   * Get all shading templates
   */
  public getShadingDevices(type?: string, position?: string): ShadingTemplate[] {
    let devices = this.shadingTemplates;
    
    if (type) {
      devices = devices.filter(device => device.type === type);
    }
    
    if (position) {
      devices = devices.filter(device => device.position === position);
    }
    
    return devices;
  }

  /**
   * Get specific shading template
   */
  public getShadingDevice(id: string): ShadingTemplate | null {
    return this.shadingTemplates.find(device => device.id === id) || null;
  }

  /**
   * Build complete shading device from template
   */
  public buildShadingDevice(templateId: string): ShadingDevice | null {
    const template = this.getShadingDevice(templateId);
    if (!template) return null;

    return {
      id: template.id,
      name: template.name,
      type: template.type,
      position: template.position,
      slatWidth: template.slatWidth,
      slatSpacing: template.slatSpacing,
      slatAngle: template.slatAngle,
      transmittance: template.solarTransmittance,
      reflectanceFront: template.solarReflectance,
      reflectanceBack: template.solarReflectance * 0.8,
      emissivityFront: 0.9,
      emissivityBack: 0.9
    };
  }

  /**
   * Helper to get coating by ID
   */
  private getCoating(id: string): Coating | undefined {
    // This would typically come from a coating database
    const coatings: { [key: string]: Coating } = {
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

  /**
   * Add custom glazing system template
   */
  public addCustomGlazingSystem(template: GlazingSystemTemplate): void {
    // Validate template
    if (this.glazingSystems.find(sys => sys.id === template.id)) {
      throw new Error(`Glazing system with ID ${template.id} already exists`);
    }
    
    this.glazingSystems.push(template);
  }

  /**
   * Add custom frame template
   */
  public addCustomFrame(template: FrameTemplate): void {
    if (this.frameTemplates.find(frame => frame.id === template.id)) {
      throw new Error(`Frame with ID ${template.id} already exists`);
    }
    
    this.frameTemplates.push(template);
  }

  /**
   * Add custom shading template
   */
  public addCustomShading(template: ShadingTemplate): void {
    if (this.shadingTemplates.find(device => device.id === template.id)) {
      throw new Error(`Shading device with ID ${template.id} already exists`);
    }
    
    this.shadingTemplates.push(template);
  }

  /**
   * Search all components by name or description
   */
  public searchComponents(query: string): {
    glazingSystems: GlazingSystemTemplate[];
    frames: FrameTemplate[];
    shadingDevices: ShadingTemplate[];
  } {
    const lowerQuery = query.toLowerCase();
    
    return {
      glazingSystems: this.glazingSystems.filter(sys => 
        sys.name.toLowerCase().includes(lowerQuery) || 
        sys.description.toLowerCase().includes(lowerQuery)
      ),
      frames: this.frameTemplates.filter(frame => 
        frame.name.toLowerCase().includes(lowerQuery) || 
        frame.description.toLowerCase().includes(lowerQuery)
      ),
      shadingDevices: this.shadingTemplates.filter(device => 
        device.name.toLowerCase().includes(lowerQuery) || 
        device.description.toLowerCase().includes(lowerQuery)
      )
    };
  }

  /**
   * Get recommendations based on application
   */
  public getRecommendations(application: string): {
    glazingSystems: GlazingSystemTemplate[];
    frames: FrameTemplate[];
    shadingDevices: ShadingTemplate[];
  } {
    return {
      glazingSystems: this.getGlazingSystems(undefined, application),
      frames: this.frameTemplates.filter(frame => frame.applications.includes(application)),
      shadingDevices: this.shadingTemplates // Remove filter until applications is added to ShadingTemplate
    };
  }
}