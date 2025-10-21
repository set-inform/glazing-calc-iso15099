import type { Material } from '../types';
import { memoize, PerformanceMonitor, OptimizedIntegration, BatchProcessor } from '../performance/optimization.js';

/**
 * Spectral data point for wavelength-dependent properties
 */
export interface SpectralDataPoint {
  wavelength: number; // nanometers
  transmittance: number; // 0-1
  reflectanceFront: number; // 0-1
  reflectanceBack: number; // 0-1
  absorptance: number; // 0-1 (calculated)
}

/**
 * Solar spectrum data for accurate solar calculations
 */
export interface SolarSpectrum {
  directNormal: SpectralDataPoint[];
  diffuse: SpectralDataPoint[];
  globalHorizontal: SpectralDataPoint[];
}

/**
 * Spectral radiation calculator for accurate g-value computation
 * Based on ISO 15099 and NFRC standards for wavelength-dependent calculations
 * Enhanced with performance optimizations
 */
export class SpectralRadiationCalculator {
  // Standard solar spectrum data (simplified CIE standard illuminant)
  private static readonly STANDARD_SOLAR_SPECTRUM: SpectralDataPoint[] = [
    // UV range (300-400 nm) - ~5% of solar energy
    { wavelength: 300, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 350, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 400, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    
    // Visible range (400-700 nm) - ~45% of solar energy
    { wavelength: 450, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 500, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 550, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 600, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 650, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 700, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    
    // Near-infrared range (700-2500 nm) - ~50% of solar energy
    { wavelength: 780, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 900, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 1000, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 1200, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 1500, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 1800, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 2100, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 },
    { wavelength: 2500, transmittance: 1.0, reflectanceFront: 0.0, reflectanceBack: 0.0, absorptance: 0.0 }
  ];

  // Solar irradiance weights for each wavelength band (W/m² per nm)
  private static readonly SOLAR_IRRADIANCE_WEIGHTS = new Map<number, number>([
    [300, 0.5],   // UV
    [350, 1.2],
    [400, 1.8],
    [450, 2.1],   // Visible
    [500, 2.3],   // Peak solar
    [550, 2.2],
    [600, 2.0],
    [650, 1.8],
    [700, 1.6],
    [780, 1.4],   // Near-IR
    [900, 1.2],
    [1000, 1.0],
    [1200, 0.8],
    [1500, 0.6],
    [1800, 0.4],
    [2100, 0.3],
    [2500, 0.2]
  ]);

  /**
   * Calculate spectral solar transmittance for a glazing system
   * Optimized with batch processing and caching
   */
  public static calculateSpectralSolarTransmittance(
    materials: Material[],
    incidenceAngle: number = 0
  ): SpectralDataPoint[] {
    return PerformanceMonitor.measure('spectral-transmittance', () => {
      // Use batch processing for better performance
      const batchProcessor = new BatchProcessor<SpectralDataPoint, SpectralDataPoint>(
        (batch) => this.processSpectralBatch(batch, materials, incidenceAngle),
        50 // Process 50 wavelengths at a time
      );
      
      return batchProcessor.process([...this.STANDARD_SOLAR_SPECTRUM]);
    });
  }

  /**
   * Process a batch of spectral data points for better performance
   */
  private static processSpectralBatch(
    solarPoints: SpectralDataPoint[],
    materials: Material[],
    incidenceAngle: number
  ): SpectralDataPoint[] {
    return solarPoints.map(solarPoint => {
      let systemTransmittance = 1.0;
      let systemReflectanceFront = 0.0;
      let systemAbsorptance = 0.0;

      // Calculate combined optical properties for all layers
      for (let layerIndex = 0; layerIndex < materials.length; layerIndex++) {
        const material = materials[layerIndex];
        
        // Get wavelength-dependent properties for this material
        const layerSpectral = this.getMaterialSpectralProperties(
          material, solarPoint.wavelength, incidenceAngle
        );

        // Apply layer properties to system (simplified matrix method)
        const prevTransmittance = systemTransmittance;
        
        systemTransmittance *= layerSpectral.transmittance;
        
        // Front reflection (first layer dominates)
        if (layerIndex === 0) {
          systemReflectanceFront = layerSpectral.reflectanceFront;
        } else {
          // Multiple reflection between layers (simplified)
          systemReflectanceFront += prevTransmittance * layerSpectral.reflectanceFront * 
                                   prevTransmittance / (1 - systemReflectanceFront * layerSpectral.reflectanceFront);
        }

        // Absorption calculation
        systemAbsorptance += prevTransmittance * layerSpectral.absorptance;
      }

      return {
        wavelength: solarPoint.wavelength,
        transmittance: systemTransmittance,
        reflectanceFront: systemReflectanceFront,
        reflectanceBack: systemReflectanceFront, // Simplified
        absorptance: systemAbsorptance
      };
    });
  }

  /**
   * Calculate integrated solar properties from spectral data
   */
  public static calculateIntegratedSolarProperties(
    spectralData: SpectralDataPoint[]
  ): {
    solarTransmittance: number;
    solarReflectance: number;
    solarAbsorptance: number;
    visibleTransmittance: number;
    visibleReflectance: number;
  } {
    let totalSolarEnergy = 0;
    let totalVisibleEnergy = 0;
    let weightedSolarTransmittance = 0;
    let weightedSolarReflectance = 0;
    let weightedSolarAbsorptance = 0;
    let weightedVisibleTransmittance = 0;
    let weightedVisibleReflectance = 0;

    for (const point of spectralData) {
      const solarWeight = this.SOLAR_IRRADIANCE_WEIGHTS.get(point.wavelength) || 0;
      const isVisible = point.wavelength >= 380 && point.wavelength <= 780;
      
      // Solar calculations (280-2500 nm)
      totalSolarEnergy += solarWeight;
      weightedSolarTransmittance += point.transmittance * solarWeight;
      weightedSolarReflectance += point.reflectanceFront * solarWeight;
      weightedSolarAbsorptance += point.absorptance * solarWeight;

      // Visible calculations (380-780 nm)
      if (isVisible) {
        const visibleWeight = this.getVisibleLuminousEfficacy(point.wavelength) * solarWeight;
        totalVisibleEnergy += visibleWeight;
        weightedVisibleTransmittance += point.transmittance * visibleWeight;
        weightedVisibleReflectance += point.reflectanceFront * visibleWeight;
      }
    }

    return {
      solarTransmittance: totalSolarEnergy > 0 ? weightedSolarTransmittance / totalSolarEnergy : 0,
      solarReflectance: totalSolarEnergy > 0 ? weightedSolarReflectance / totalSolarEnergy : 0,
      solarAbsorptance: totalSolarEnergy > 0 ? weightedSolarAbsorptance / totalSolarEnergy : 0,
      visibleTransmittance: totalVisibleEnergy > 0 ? weightedVisibleTransmittance / totalVisibleEnergy : 0,
      visibleReflectance: totalVisibleEnergy > 0 ? weightedVisibleReflectance / totalVisibleEnergy : 0
    };
  }

  /**
   * Calculate accurate g-value using spectral solar heat gain
   */
  public static calculateSpectralGValue(
    materials: Material[],
    layerTemperatures: number[],
    indoorTemperature: number,
    incidenceAngle: number = 0
  ): {
    gValue: number;
    directTransmittance: number;
    secondaryHeatTransfer: number;
    absorptanceBreakdown: number[];
  } {
    // Get spectral transmittance data
    const spectralData = this.calculateSpectralSolarTransmittance(materials, incidenceAngle);
    const integratedProps = this.calculateIntegratedSolarProperties(spectralData);

    // Direct solar transmittance component
    const directTransmittance = integratedProps.solarTransmittance;

    // Calculate secondary heat transfer from absorbed solar radiation
    const absorptanceBreakdown: number[] = [];
    let totalSecondaryHeatTransfer = 0;

    for (let layerIndex = 0; layerIndex < materials.length; layerIndex++) {
      // Calculate layer-specific solar absorptance
      const layerAbsorptance = this.calculateLayerAbsorptance(
        materials, layerIndex, spectralData
      );
      absorptanceBreakdown.push(layerAbsorptance);

      // Calculate inward flowing fraction of absorbed energy
      const inwardFlowingFraction = this.calculateInwardFlowingFraction(
        layerIndex, materials.length, layerTemperatures, indoorTemperature
      );

      totalSecondaryHeatTransfer += layerAbsorptance * inwardFlowingFraction;
    }

    const gValue = directTransmittance + totalSecondaryHeatTransfer;

    return {
      gValue: Math.min(gValue, 1.0), // Ensure physical bounds
      directTransmittance,
      secondaryHeatTransfer: totalSecondaryHeatTransfer,
      absorptanceBreakdown
    };
  }

  /**
   * Get material spectral properties for a specific wavelength
   * Optimized with memoization for repeated calculations
   */
  private static getMaterialSpectralProperties = memoize(
    (material: Material, wavelength: number, incidenceAngle: number): SpectralDataPoint => {
      // For clear glass, use wavelength-dependent approximations
      if (material.name.toLowerCase().includes('clear')) {
        return this.getClearGlassSpectralProperties(wavelength, incidenceAngle, 6); // Default 6mm thickness
      }
      
      // For coated glass, modify base glass properties
      // Note: Coating property not in current Material type, using default behavior
      const hasCoating = material.name.toLowerCase().includes('coated') || 
                        material.name.toLowerCase().includes('low-e');
    
      if (hasCoating) {
        return this.getCoatedGlassSpectralProperties(
          wavelength, incidenceAngle, 6, { type: 'low-e' }
        );
      }

      // Default: use broad-band properties
      return {
        wavelength,
        transmittance: material.solarTransmittance || 0.8,
        reflectanceFront: material.solarReflectanceFront || 0.1,
        reflectanceBack: material.solarReflectanceBack || material.solarReflectanceFront || 0.1,
        absorptance: 1 - (material.solarTransmittance || 0.8) - (material.solarReflectanceFront || 0.1)
      };
    },
    500, // Large cache for spectral calculations
    300000 // 5 minute TTL
  );

  /**
   * Clear glass spectral properties based on iron content and thickness
   */
  private static getClearGlassSpectralProperties(
    wavelength: number,
    incidenceAngle: number,
    thickness: number
  ): SpectralDataPoint {
    // Fresnel reflection at air-glass interface
    const n = 1.52; // Refractive index of glass
    const cosTheta = Math.cos(incidenceAngle * Math.PI / 180);
    const sinTheta = Math.sin(incidenceAngle * Math.PI / 180);
    const cosThetaT = Math.sqrt(1 - (sinTheta / n) ** 2);
    
    const rs = ((cosTheta - n * cosThetaT) / (cosTheta + n * cosThetaT)) ** 2;
    const rp = ((n * cosTheta - cosThetaT) / (n * cosTheta + cosThetaT)) ** 2;
    const reflectance = (rs + rp) / 2;

    // Iron absorption (wavelength dependent)
    let absorptionCoeff = 0;
    if (wavelength < 400) {
      absorptionCoeff = 0.02; // UV absorption
    } else if (wavelength > 1000) {
      absorptionCoeff = 0.001 + (wavelength - 1000) * 1e-6; // IR absorption
    } else {
      absorptionCoeff = 0.0005; // Minimal visible absorption
    }

    const absorption = 1 - Math.exp(-absorptionCoeff * thickness / 1000);
    const transmittance = (1 - reflectance) * (1 - absorption) * (1 - reflectance);

    return {
      wavelength,
      transmittance,
      reflectanceFront: reflectance,
      reflectanceBack: reflectance,
      absorptance: absorption
    };
  }

  /**
   * Coated glass spectral properties
   */
  private static getCoatedGlassSpectralProperties(
    wavelength: number,
    incidenceAngle: number,
    thickness: number,
    coating: { type: string; [key: string]: unknown }
  ): SpectralDataPoint {
    // Start with base glass properties
    const baseGlass = this.getClearGlassSpectralProperties(wavelength, incidenceAngle, thickness);

    // Modify based on coating type
    let transmittance = baseGlass.transmittance;
    let reflectanceFront = baseGlass.reflectanceFront;
    let absorptance = baseGlass.absorptance;

    if (coating.type === 'low-e') {
      // Low-E coatings have wavelength-selective properties
      if (wavelength > 2500) {
        // High IR reflection
        reflectanceFront = 0.8;
        transmittance = 0.1;
        absorptance = 0.1;
      } else if (wavelength < 780) {
        // High visible transmittance
        transmittance *= 0.95;
        reflectanceFront *= 1.1;
      }
    } else if (coating.type === 'solar-control') {
      // Solar control coatings reduce solar transmittance
      if (wavelength > 700) {
        transmittance *= 0.5;
        reflectanceFront += 0.3;
        absorptance += 0.2;
      }
    }

    return {
      wavelength,
      transmittance: Math.max(0, Math.min(1, transmittance)),
      reflectanceFront: Math.max(0, Math.min(1, reflectanceFront)),
      reflectanceBack: Math.max(0, Math.min(1, reflectanceFront)),
      absorptance: Math.max(0, Math.min(1, absorptance))
    };
  }

  /**
   * Calculate visible luminous efficacy for photopic vision
   */
  private static getVisibleLuminousEfficacy(wavelength: number): number {
    // CIE photopic luminosity function (simplified)
    const luminosityData = new Map<number, number>([
      [380, 0.000039],
      [400, 0.0004],
      [420, 0.0116],
      [440, 0.023],
      [460, 0.038],
      [480, 0.060],
      [500, 0.323],
      [520, 0.710],
      [540, 0.954],
      [555, 1.000], // Peak sensitivity
      [560, 0.995],
      [580, 0.870],
      [600, 0.631],
      [620, 0.381],
      [640, 0.175],
      [660, 0.061],
      [680, 0.017],
      [700, 0.0041],
      [720, 0.00105],
      [740, 0.00025],
      [760, 0.00006],
      [780, 0.000015]
    ]);

    // Linear interpolation
    const wavelengths = Array.from(luminosityData.keys()).sort((a, b) => a - b);
    
    if (wavelength <= wavelengths[0]) return luminosityData.get(wavelengths[0]) || 0;
    if (wavelength >= wavelengths[wavelengths.length - 1]) return luminosityData.get(wavelengths[wavelengths.length - 1]) || 0;

    for (let i = 0; i < wavelengths.length - 1; i++) {
      const w1 = wavelengths[i];
      const w2 = wavelengths[i + 1];
      
      if (wavelength >= w1 && wavelength <= w2) {
        const v1 = luminosityData.get(w1) || 0;
        const v2 = luminosityData.get(w2) || 0;
        const factor = (wavelength - w1) / (w2 - w1);
        return v1 + factor * (v2 - v1);
      }
    }

    return 0;
  }

  /**
   * Calculate layer-specific solar absorptance from spectral data
   */
  private static calculateLayerAbsorptance(
    materials: Material[],
    _layerIndex: number,
    spectralData: SpectralDataPoint[]
  ): number {
    // For now, use simplified approach - equal distribution
    // In practice, this would require detailed layer-by-layer spectral analysis
    const totalSystemAbsorptance = spectralData.reduce(
      (sum, point) => sum + point.absorptance * (this.SOLAR_IRRADIANCE_WEIGHTS.get(point.wavelength) || 0),
      0
    ) / spectralData.reduce(
      (sum, point) => sum + (this.SOLAR_IRRADIANCE_WEIGHTS.get(point.wavelength) || 0),
      0
    );

    // Distribute absorption among layers based on thickness and material properties
    return totalSystemAbsorptance / materials.length;
  }

  /**
   * Calculate inward flowing fraction of absorbed solar energy
   */
  private static calculateInwardFlowingFraction(
    layerIndex: number,
    totalLayers: number,
    layerTemperatures: number[],
    indoorTemperature: number
  ): number {
    // Simplified heat flow analysis
    // In practice, this requires detailed thermal network analysis
    
    if (totalLayers === 1) {
      return 0.5; // Half flows inward for single layer
    }

    // For multiple layers, consider position and temperature gradients
    const layerPosition = layerIndex / (totalLayers - 1); // 0 = exterior, 1 = interior
    const baseInwardFraction = 0.2 + 0.6 * layerPosition; // 20% to 80% based on position

    // Adjust based on temperature gradient (simplified)
    if (layerTemperatures.length > layerIndex) {
      const layerTemp = layerTemperatures[layerIndex];
      const tempGradientFactor = Math.min(1.0, (indoorTemperature - layerTemp) / 10.0 + 0.5);
      return baseInwardFraction * tempGradientFactor;
    }

    return baseInwardFraction;
  }

  /**
   * Calculate spectral properties for different solar irradiance conditions
   */
  public static calculateConditionSpecificGValue(
    materials: Material[],
    layerTemperatures: number[],
    indoorTemperature: number,
    solarIrradiance: number,
    incidenceAngle: number = 0
  ): {
    gValue: number;
    directComponent: number;
    absorbedComponent: number;
    effectiveSolarTransmittance: number;
    spectralAnalysis: SpectralDataPoint[];
  } {
    const spectralResults = this.calculateSpectralGValue(
      materials, layerTemperatures, indoorTemperature, incidenceAngle
    );

    const spectralData = this.calculateSpectralSolarTransmittance(materials, incidenceAngle);
    
    // Apply solar irradiance scaling
    const scalingFactor = Math.min(1.0, solarIrradiance / 1000); // Normalize to 1000 W/m²

    return {
      gValue: spectralResults.gValue * scalingFactor,
      directComponent: spectralResults.directTransmittance * scalingFactor,
      absorbedComponent: spectralResults.secondaryHeatTransfer * scalingFactor,
      effectiveSolarTransmittance: spectralResults.directTransmittance,
      spectralAnalysis: spectralData
    };
  }
}