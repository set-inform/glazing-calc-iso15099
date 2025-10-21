import type { Material, Gas, Coating } from '../types';

// Standard glass materials based on common industry specifications
export const STANDARD_GLASS_MATERIALS: Material[] = [
  {
    id: 'clear-float-3mm',
    name: 'Clear Float Glass 3mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.87,
    solarReflectanceFront: 0.08,
    solarReflectanceBack: 0.08,
    visibleTransmittance: 0.91,
    visibleReflectanceFront: 0.08,
    visibleReflectanceBack: 0.08,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.0036,
    refractiveIndex: 1.52,
  },
  {
    id: 'clear-float-4mm',
    name: 'Clear Float Glass 4mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.85,
    solarReflectanceFront: 0.08,
    solarReflectanceBack: 0.08,
    visibleTransmittance: 0.90,
    visibleReflectanceFront: 0.08,
    visibleReflectanceBack: 0.08,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.0036,
    refractiveIndex: 1.52,
  },
  {
    id: 'clear-float-6mm',
    name: 'Clear Float Glass 6mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.80,
    solarReflectanceFront: 0.08,
    solarReflectanceBack: 0.08,
    visibleTransmittance: 0.88,
    visibleReflectanceFront: 0.08,
    visibleReflectanceBack: 0.08,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.0036,
    refractiveIndex: 1.52,
  },
  {
    id: 'clear-float-8mm',
    name: 'Clear Float Glass 8mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.75,
    solarReflectanceFront: 0.08,
    solarReflectanceBack: 0.08,
    visibleTransmittance: 0.85,
    visibleReflectanceFront: 0.08,
    visibleReflectanceBack: 0.08,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.0036,
    refractiveIndex: 1.52,
  },
  {
    id: 'low-iron-4mm',
    name: 'Low Iron Glass 4mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.91,
    solarReflectanceFront: 0.08,
    solarReflectanceBack: 0.08,
    visibleTransmittance: 0.94,
    visibleReflectanceFront: 0.08,
    visibleReflectanceBack: 0.08,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.0015,
    refractiveIndex: 1.52,
  },
  {
    id: 'bronze-tinted-6mm',
    name: 'Bronze Tinted Glass 6mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.54,
    solarReflectanceFront: 0.06,
    solarReflectanceBack: 0.06,
    visibleTransmittance: 0.65,
    visibleReflectanceFront: 0.07,
    visibleReflectanceBack: 0.07,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.095,
    refractiveIndex: 1.52,
  },
  {
    id: 'grey-tinted-6mm',
    name: 'Grey Tinted Glass 6mm',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.59,
    solarReflectanceFront: 0.06,
    solarReflectanceBack: 0.06,
    visibleTransmittance: 0.70,
    visibleReflectanceFront: 0.07,
    visibleReflectanceBack: 0.07,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
    extinctionCoefficient: 0.075,
    refractiveIndex: 1.52,
  },
];

// Standard gas fills for insulated glazing units
export const STANDARD_GASES: Gas[] = [
  {
    type: 'air',
    name: 'Dry Air',
    thermalConductivity: 0.024, // W/m·K at 20°C
    viscosity: 1.8e-5, // kg/m·s at 20°C
    density: 1.225, // kg/m³ at 20°C, 1 atm
    specificHeat: 1005, // J/kg·K
    conductivityCoefficients: [0.024, 7.6e-5], // Linear temperature dependence
    viscosityCoefficients: [1.8e-5, 4.5e-8], // Linear temperature dependence
  },
  {
    type: 'argon',
    name: 'Argon',
    thermalConductivity: 0.016, // W/m·K at 20°C
    viscosity: 2.2e-5, // kg/m·s at 20°C
    density: 1.784, // kg/m³ at 20°C, 1 atm
    specificHeat: 520, // J/kg·K
    conductivityCoefficients: [0.016, 5.2e-5],
    viscosityCoefficients: [2.2e-5, 5.1e-8],
  },
  {
    type: 'krypton',
    name: 'Krypton',
    thermalConductivity: 0.0088, // W/m·K at 20°C
    viscosity: 2.4e-5, // kg/m·s at 20°C
    density: 3.708, // kg/m³ at 20°C, 1 atm
    specificHeat: 248, // J/kg·K
    conductivityCoefficients: [0.0088, 2.7e-5],
    viscosityCoefficients: [2.4e-5, 5.8e-8],
  },
  {
    type: 'xenon',
    name: 'Xenon',
    thermalConductivity: 0.0051, // W/m·K at 20°C
    viscosity: 2.1e-5, // kg/m·s at 20°C
    density: 5.887, // kg/m³ at 20°C, 1 atm
    specificHeat: 158, // J/kg·K
    conductivityCoefficients: [0.0051, 1.8e-5],
    viscosityCoefficients: [2.1e-5, 4.9e-8],
  },
  {
    type: 'co2',
    name: 'Carbon Dioxide',
    thermalConductivity: 0.015, // W/m·K at 20°C
    viscosity: 1.4e-5, // kg/m·s at 20°C
    density: 1.977, // kg/m³ at 20°C, 1 atm
    specificHeat: 844, // J/kg·K
    conductivityCoefficients: [0.015, 4.2e-5],
    viscosityCoefficients: [1.4e-5, 3.8e-8],
  },
];

// Standard low-emissivity coatings
export const STANDARD_COATINGS: Coating[] = [
  {
    id: 'low-e-soft-coat',
    name: 'Soft Coat Low-E',
    type: 'low-e',
    emissivity: 0.04,
    solarReflectance: 0.25,
    visibleReflectance: 0.12,
    position: 'surface3', // Typically on surface 3 in double glazing
  },
  {
    id: 'low-e-hard-coat',
    name: 'Hard Coat Low-E',
    type: 'low-e',
    emissivity: 0.15,
    solarReflectance: 0.15,
    visibleReflectance: 0.08,
    position: 'surface2', // Can be on surface 2 or 3
  },
  {
    id: 'solar-control-coating',
    name: 'Solar Control Coating',
    type: 'solar-control',
    emissivity: 0.03,
    solarReflectance: 0.45,
    visibleReflectance: 0.20,
    position: 'surface2',
  },
  {
    id: 'reflective-coating',
    name: 'Reflective Coating',
    type: 'reflective',
    emissivity: 0.02,
    solarReflectance: 0.65,
    visibleReflectance: 0.55,
    position: 'surface2',
  },
];

/**
 * Material Database class for managing glazing materials
 */
export class MaterialDatabase {
  private static instance: MaterialDatabase;
  private materials: Map<string, Material> = new Map();
  private gases: Map<string, Gas> = new Map();
  private coatings: Map<string, Coating> = new Map();

  private constructor() {
    this.initializeDatabase();
  }

  public static getInstance(): MaterialDatabase {
    if (!MaterialDatabase.instance) {
      MaterialDatabase.instance = new MaterialDatabase();
    }
    return MaterialDatabase.instance;
  }

  private initializeDatabase(): void {
    // Load standard materials
    STANDARD_GLASS_MATERIALS.forEach(material => {
      this.materials.set(material.id, material);
    });

    // Load standard gases
    STANDARD_GASES.forEach(gas => {
      this.gases.set(gas.type, gas);
    });

    // Load standard coatings
    STANDARD_COATINGS.forEach(coating => {
      this.coatings.set(coating.id, coating);
    });
  }

  // Material methods
  public getMaterial(id: string): Material | undefined {
    return this.materials.get(id);
  }

  public getAllMaterials(): Material[] {
    return Array.from(this.materials.values());
  }

  public getMaterialsByType(type: Material['type']): Material[] {
    return this.getAllMaterials().filter(material => material.type === type);
  }

  public addMaterial(material: Material): void {
    this.materials.set(material.id, material);
  }

  public removeMaterial(id: string): boolean {
    return this.materials.delete(id);
  }

  // Gas methods
  public getGas(type: Gas['type']): Gas | undefined {
    return this.gases.get(type);
  }

  public getAllGases(): Gas[] {
    return Array.from(this.gases.values());
  }

  public addGas(gas: Gas): void {
    this.gases.set(gas.type, gas);
  }

  // Coating methods
  public getCoating(id: string): Coating | undefined {
    return this.coatings.get(id);
  }

  public getAllCoatings(): Coating[] {
    return Array.from(this.coatings.values());
  }

  public getCoatingsByType(type: Coating['type']): Coating[] {
    return this.getAllCoatings().filter(coating => coating.type === type);
  }

  public addCoating(coating: Coating): void {
    this.coatings.set(coating.id, coating);
  }

  public removeCoating(id: string): boolean {
    return this.coatings.delete(id);
  }

  // Utility methods
  public searchMaterials(query: string): Material[] {
    const lowercaseQuery = query.toLowerCase();
    return this.getAllMaterials().filter(material =>
      material.name.toLowerCase().includes(lowercaseQuery) ||
      material.id.toLowerCase().includes(lowercaseQuery)
    );
  }

  public validateMaterial(material: Material): string[] {
    const errors: string[] = [];

    if (!material.id || material.id.trim() === '') {
      errors.push('Material ID is required');
    }

    if (!material.name || material.name.trim() === '') {
      errors.push('Material name is required');
    }

    if (material.thermalConductivity <= 0) {
      errors.push('Thermal conductivity must be positive');
    }

    if (material.density <= 0) {
      errors.push('Density must be positive');
    }

    if (material.specificHeat <= 0) {
      errors.push('Specific heat must be positive');
    }

    // Validate optical properties if present
    if (material.solarTransmittance !== undefined) {
      if (material.solarTransmittance < 0 || material.solarTransmittance > 1) {
        errors.push('Solar transmittance must be between 0 and 1');
      }
    }

    if (material.emissivityFront !== undefined) {
      if (material.emissivityFront < 0 || material.emissivityFront > 1) {
        errors.push('Front emissivity must be between 0 and 1');
      }
    }

    if (material.emissivityBack !== undefined) {
      if (material.emissivityBack < 0 || material.emissivityBack > 1) {
        errors.push('Back emissivity must be between 0 and 1');
      }
    }

    return errors;
  }

  public exportDatabase(): { materials: Material[]; gases: Gas[]; coatings: Coating[] } {
    return {
      materials: this.getAllMaterials(),
      gases: this.getAllGases(),
      coatings: this.getAllCoatings(),
    };
  }

  public importDatabase(data: { materials?: Material[]; gases?: Gas[]; coatings?: Coating[] }): void {
    if (data.materials) {
      data.materials.forEach(material => this.addMaterial(material));
    }

    if (data.gases) {
      data.gases.forEach(gas => this.addGas(gas));
    }

    if (data.coatings) {
      data.coatings.forEach(coating => this.addCoating(coating));
    }
  }

  public clearDatabase(): void {
    this.materials.clear();
    this.gases.clear();
    this.coatings.clear();
  }

  public resetToDefaults(): void {
    this.clearDatabase();
    this.initializeDatabase();
  }
}

// Default export for easy access
export default MaterialDatabase.getInstance();