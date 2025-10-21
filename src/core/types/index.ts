// Core types for the ISO 15099 glazing calculator

export interface GlazingSystem {
  id: string;
  name: string;
  layers: GlazingLayer[];
  gaps: GasGap[];
  frame?: Frame;
  width: number; // mm
  height: number; // mm
}

export interface GlazingLayer {
  id: string;
  material: Material;
  thickness: number; // in mm
  coating?: Coating;
  position: number; // Layer position from outside (1-based)
}

export interface Material {
  id: string;
  name: string;
  type: 'glass' | 'plastic' | 'film';
  thermalConductivity: number; // W/m·K
  density: number; // kg/m³
  specificHeat: number; // J/kg·K
  // Optical properties
  solarTransmittance?: number;
  solarReflectanceFront?: number;
  solarReflectanceBack?: number;
  visibleTransmittance?: number;
  visibleReflectanceFront?: number;
  visibleReflectanceBack?: number;
  // Thermal properties
  emissivityFront?: number;
  emissivityBack?: number;
  // Additional properties for advanced calculations
  extinctionCoefficient?: number;
  refractiveIndex?: number;
}

export interface GasGap {
  id: string;
  gas: Gas;
  thickness: number; // in mm
  pressure: number; // Pa (atmospheric = 101325)
  temperature: number; // °C (reference temperature)
}

export interface Gas {
  type: 'air' | 'argon' | 'krypton' | 'xenon' | 'co2';
  name: string;
  // Thermal properties at reference conditions
  thermalConductivity: number; // W/m·K
  viscosity: number; // kg/m·s
  density: number; // kg/m³
  specificHeat: number; // J/kg·K
  // Temperature coefficients for property variations
  conductivityCoefficients?: number[]; // For temperature dependence
  viscosityCoefficients?: number[]; // For temperature dependence
}

export interface Coating {
  id: string;
  name: string;
  type: 'low-e' | 'solar-control' | 'reflective';
  emissivity: number;
  solarReflectance: number;
  visibleReflectance: number;
  position: SurfacePosition;
}

export type SurfacePosition = 'surface1' | 'surface2' | 'surface3' | 'surface4' | 'surface5' | 'surface6';

export interface Frame {
  id: string;
  name: string;
  material: string;
  uValue: number; // W/m²·K
  width: number; // mm
  depth: number; // mm
  conductivity: number; // W/m·K
}

export interface ShadingDevice {
  id: string;
  name: string;
  type: 'venetian-blind' | 'roller-blind' | 'pleated-shade' | 'insect-screen' | 'exterior-screen';
  position: 'interior' | 'between-glass' | 'exterior';
  // Venetian blind specific properties
  slatWidth?: number; // mm
  slatSpacing?: number; // mm
  slatAngle?: number; // degrees
  slatThickness?: number; // mm
  slatConductivity?: number; // W/m·K
  // General optical properties
  transmittance?: number;
  reflectanceFront?: number;
  reflectanceBack?: number;
  emissivityFront?: number;
  emissivityBack?: number;
  // Airflow properties
  permeability?: number; // For screens and perforated blinds
}

export interface EnvironmentalConditions {
  indoorTemperature: number; // °C
  outdoorTemperature: number; // °C
  windSpeed: number; // m/s
  solarIrradiance: number; // W/m²
  skyTemperature?: number; // °C
  groundTemperature?: number; // °C
  indoorConvectiveCoefficient?: number; // W/m²·K
  outdoorConvectiveCoefficient?: number; // W/m²·K
  // Humidity conditions
  indoorRelativeHumidity?: number; // %
  outdoorRelativeHumidity?: number; // %
}

export interface ThermalResults {
  // Overall system performance
  uValue: number; // W/m²·K
  gValue: number; // Solar heat gain coefficient (g-value)
  shgc: number; // Solar heat gain coefficient (US terminology)
  ltValue: number; // Light transmittance
  
  // Detailed results
  surfaceTemperatures: number[]; // °C for each surface
  layerTemperatures: number[]; // °C for each layer center
  heatFlowRates: number[]; // W/m² through each layer
  radiativeHeatFlowRates: number[]; // W/m² radiative component
  convectiveHeatFlowRates: number[]; // W/m² convective component
  
  // Risk assessments
  condensationRisk: boolean;
  condensationTemperature?: number; // °C
  thermalStress: number[]; // Pa for each layer
  
  // Energy performance
  solarGain: number; // W/m²
  conductiveGain: number; // W/m²
  totalHeatGain: number; // W/m²
}

export interface CalculationOptions {
  // Calculation parameters
  maxIterations: number;
  convergenceTolerance: number;
  relaxationParameter: number;
  
  // Physical modeling options
  includeDeflection: boolean;
  includeVentilation: boolean;
  includeNonlinearEffects: boolean;
  
  // Radiation calculation method
  radiationModel: 'simplified' | 'detailed' | 'spectral';
  
  // Convection correlation
  convectionModel: 'iso15099' | 'ashrae' | 'custom';
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CalculationResult {
  system: GlazingSystem;
  conditions: EnvironmentalConditions;
  options: CalculationOptions;
  results: ThermalResults;
  validation: ValidationResult;
  calculationTime: number; // ms
  iterations: number;
}

// Utility types for API responses and data management
export interface ApiResponse<T> {
  data: T;
  status: 'success' | 'error';
  message?: string;
  timestamp: string;
}

export interface MaterialLibraryEntry {
  material: Material;
  category: string;
  manufacturer?: string;
  productCode?: string;
  dateAdded: string;
  lastModified: string;
}

export interface ProjectData {
  id: string;
  name: string;
  description?: string;
  systems: GlazingSystem[];
  defaultConditions: EnvironmentalConditions;
  createdAt: string;
  updatedAt: string;
  version: string;
}

// Export format types for visualization app integration
export interface ExportData {
  project: ProjectData;
  results: CalculationResult[];
  exportFormat: 'json' | 'csv' | 'xml';
  exportTimestamp: string;
}