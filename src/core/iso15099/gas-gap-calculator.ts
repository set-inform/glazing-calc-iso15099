import type { GasGap, Gas } from '../types';
import { memoize, PerformanceMonitor, PerformanceOptimizer } from '../performance/optimization.js';

/**
 * Advanced gas gap thermal calculations following ISO 15099
 * Based on Windows-CalcEngine CIGUGapLayer and CIGUSolidLayer patterns
 * Enhanced with performance optimizations
 */
export class GasGapCalculator {
  /**
   * Calculate convective heat transfer coefficient for gas gap
   * Using ISO 15099 correlations for different gap widths and orientations
   * Optimized with caching for repeated calculations
   */
  public static calculateConvectiveCoefficient(
    gap: GasGap,
    hotSurfaceTemp: number,
    coldSurfaceTemp: number,
    tiltAngle: number = 90 // degrees from horizontal (90 = vertical)
  ): number {
    return PerformanceMonitor.measure('gas-gap-convective', () => {
      const meanTemp = (hotSurfaceTemp + coldSurfaceTemp) / 2;
      const deltaT = Math.abs(hotSurfaceTemp - coldSurfaceTemp);
      const gapWidth = gap.thickness / 1000; // Convert mm to m
      
      if (deltaT < 0.1) {
        return 1.0; // Minimal convection for very small temperature differences
      }

      // Use cached calculations for expensive operations
      const cache = PerformanceOptimizer.getCache<string, number>('gas-gap-calculations');
      const cacheKey = `${gap.gas.type}-${meanTemp.toFixed(1)}-${deltaT.toFixed(2)}-${gapWidth.toFixed(4)}-${tiltAngle}`;
      
      let result = cache.get(cacheKey);
      if (result !== undefined) {
        return result;
      }

      // Calculate Rayleigh number
      const rayleigh = this.calculateRayleighNumber(
        gap.gas,
        deltaT,
        gapWidth,
        meanTemp,
        gap.pressure
      );

      // Calculate Nusselt number based on gap orientation and Rayleigh number
      const nusselt = this.calculateNusseltNumber(rayleigh, tiltAngle, gapWidth);

      // Calculate thermal conductivity at mean temperature
      const thermalConductivity = this.getGasThermalConductivity(gap.gas, meanTemp);

      // Convective heat transfer coefficient
      result = nusselt * thermalConductivity / gapWidth;
      cache.set(cacheKey, result);
      
      return result;
    });
  }

  /**
   * Calculate Rayleigh number for natural convection in gas gap
   * Ra = g * β * ΔT * L³ / (ν * α)
   */
  private static calculateRayleighNumber(
    gas: Gas,
    deltaT: number,
    gapWidth: number,
    meanTemp: number,
    pressure: number
  ): number {
    const tempK = meanTemp + 273.15;
    const gravity = 9.81; // m/s²
    
    // Thermal expansion coefficient (β = 1/T for ideal gas)
    const expansionCoeff = 1 / tempK;
    
    // Gas properties at mean temperature and pressure
    const density = this.getGasDensity(gas, tempK, pressure);
    const dynamicViscosity = this.getGasDynamicViscosity(gas, tempK);
    const kinematicViscosity = dynamicViscosity / density;
    const thermalConductivity = this.getGasThermalConductivity(gas, meanTemp);
    const specificHeat = this.getGasSpecificHeat(gas, tempK);
    const thermalDiffusivity = thermalConductivity / (density * specificHeat);

    // Rayleigh number
    const rayleigh = (gravity * expansionCoeff * deltaT * Math.pow(gapWidth, 3)) / 
                     (kinematicViscosity * thermalDiffusivity);

    return Math.max(rayleigh, 0);
  }

  /**
   * Calculate Nusselt number using ISO 15099 correlations
   */
  private static calculateNusseltNumber(
    rayleigh: number,
    tiltAngle: number,
    gapWidth: number
  ): number {
    const aspectRatio = this.calculateAspectRatio(gapWidth);
    
    // Convert tilt angle to radians
    const tiltRad = (tiltAngle * Math.PI) / 180;
    
    if (rayleigh < 1000) {
      // Conduction dominated regime
      return 1.0;
    }
    
    // ISO 15099 correlations based on orientation
    if (Math.abs(tiltAngle - 90) < 5) {
      // Vertical gap (most common case)
      return this.calculateVerticalNusselt(rayleigh, aspectRatio);
    } else if (tiltAngle < 45) {
      // Horizontal gap - hot surface above
      return this.calculateHorizontalNusseltHotAbove(rayleigh, aspectRatio);
    } else if (tiltAngle > 135) {
      // Horizontal gap - hot surface below
      return this.calculateHorizontalNusseltHotBelow(rayleigh, aspectRatio);
    } else {
      // Tilted gap - interpolation between vertical and horizontal
      const verticalNu = this.calculateVerticalNusselt(rayleigh, aspectRatio);
      const horizontalNu = tiltAngle < 90 
        ? this.calculateHorizontalNusseltHotAbove(rayleigh, aspectRatio)
        : this.calculateHorizontalNusseltHotBelow(rayleigh, aspectRatio);
      
      const weight = Math.abs(Math.sin(tiltRad));
      return verticalNu * (1 - weight) + horizontalNu * weight;
    }
  }

  /**
   * Nusselt number for vertical gaps (ISO 15099)
   */
  private static calculateVerticalNusselt(rayleigh: number, _aspectRatio: number): number {
    if (rayleigh < 5000) {
      return 1.0 + 1.75e-10 * Math.pow(rayleigh, 2.2);
    } else if (rayleigh < 10000) {
      return 0.028 * Math.pow(rayleigh, 0.4);
    } else if (rayleigh < 1e6) {
      return 0.0673838 * Math.pow(rayleigh, 1/3);
    } else {
      // High Rayleigh number regime
      const nu1 = 0.0673838 * Math.pow(rayleigh, 1/3);
      const nu2 = 0.076 * Math.pow(rayleigh, 0.285);
      return Math.max(nu1, nu2);
    }
  }

  /**
   * Nusselt number for horizontal gaps - hot surface above (stable)
   */
  private static calculateHorizontalNusseltHotAbove(rayleigh: number, _aspectRatio: number): number {
    if (rayleigh < 1708) {
      return 1.0;
    } else if (rayleigh < 5000) {
      return 0.059 * Math.pow(rayleigh, 0.4);
    } else {
      return 0.212 * Math.pow(rayleigh, 0.25);
    }
  }

  /**
   * Nusselt number for horizontal gaps - hot surface below (unstable)
   */
  private static calculateHorizontalNusseltHotBelow(rayleigh: number, _aspectRatio: number): number {
    if (rayleigh < 1708) {
      return 1.0;
    } else {
      return 0.104 * Math.pow(rayleigh, 0.352);
    }
  }

  /**
   * Calculate aspect ratio (height/width) for gap
   * For simplicity, assume square cavity for now
   */
  private static calculateAspectRatio(gapWidth: number): number {
    // For window applications, typically aspect ratio >> 1
    // Assume height of 1000mm (1m) for standard window
    const assumedHeight = 1.0; // m
    return assumedHeight / gapWidth;
  }

  /**
   * Get gas density using ideal gas law
   * ρ = PM / (RT)
   */
  private static getGasDensity(gas: Gas, temperature: number, pressure: number): number {
    const gasConstant = 8314.462; // J/(kmol·K)
    // Default molar masses for common gases (kg/kmol)
    const molarMasses: Record<string, number> = {
      'air': 28.97,
      'argon': 39.95,
      'krypton': 83.80,
      'xenon': 131.29,
      'nitrogen': 28.01,
      'oxygen': 32.00,
      'carbon-dioxide': 44.01
    };
    const molarMass = molarMasses[gas.name.toLowerCase()] || 28.97;
    
    return (pressure * molarMass) / (gasConstant * temperature);
  }

  /**
   * Get gas dynamic viscosity using Sutherland's law
   * Optimized with memoization
   */
  private static getGasDynamicViscosity = memoize(
    (gas: Gas, temperature: number): number => {
      // Sutherland's formula: μ = μ₀ * (T/T₀)^(3/2) * (T₀ + S)/(T + S)
      const refTemp = 273.15; // K
      const sutherlandConstant = this.getSutherlandConstant(gas);
      const refViscosity = this.getReferenceViscosity(gas);
      
      return refViscosity * Math.pow(temperature / refTemp, 1.5) * 
             (refTemp + sutherlandConstant) / (temperature + sutherlandConstant);
    },
    200,
    60000
  );

  /**
   * Get gas thermal conductivity using temperature-dependent correlations
   * Optimized with memoization for repeated calculations
   */
  private static getGasThermalConductivity = memoize(
    (gas: Gas, temperatureCelsius: number): number => {
      const baseValue = gas.thermalConductivity;
      
      // Temperature correction (linear approximation)
      // k(T) = k₀ * (1 + α * (T - T₀))
      const tempCoeff = this.getThermalConductivityTempCoeff(gas);
      const refTemp = 20; // °C
      
      return baseValue * (1 + tempCoeff * (temperatureCelsius - refTemp));
    },
    200, // cache size
    60000 // 1 minute TTL
  );

  /**
   * Get gas specific heat at constant pressure
   */
  private static getGasSpecificHeat(gas: Gas, temperature: number): number {
    const baseValue = gas.specificHeat || 1005; // J/(kg·K) default to air
    
    // Temperature correction for specific heat (usually small for common gases)
    const tempCoeff = 0.001; // 1/K (typical value)
    const refTemp = 293.15; // K (20°C)
    
    return baseValue * (1 + tempCoeff * (temperature - refTemp));
  }

  /**
   * Get Sutherland constant for different gases
   */
  private static getSutherlandConstant(gas: Gas): number {
    const constants: Record<string, number> = {
      'air': 110.4,
      'argon': 142.4,
      'krypton': 188.0,
      'xenon': 252.0,
      'nitrogen': 111.0,
      'oxygen': 127.0,
      'carbon-dioxide': 240.0
    };
    
    return constants[gas.name.toLowerCase()] || constants['air'];
  }

  /**
   * Get reference viscosity at 273.15K
   */
  private static getReferenceViscosity(gas: Gas): number {
    const viscosities: Record<string, number> = {
      'air': 1.716e-5,
      'argon': 2.125e-5,
      'krypton': 2.290e-5,
      'xenon': 2.129e-5,
      'nitrogen': 1.663e-5,
      'oxygen': 1.919e-5,
      'carbon-dioxide': 1.370e-5
    };
    
    return viscosities[gas.name.toLowerCase()] || viscosities['air'];
  }

  /**
   * Get thermal conductivity temperature coefficient
   */
  private static getThermalConductivityTempCoeff(gas: Gas): number {
    const coefficients: Record<string, number> = {
      'air': 0.0024,
      'argon': 0.0019,
      'krypton': 0.0016,
      'xenon': 0.0013,
      'nitrogen': 0.0025,
      'oxygen': 0.0026,
      'carbon-dioxide': 0.0020
    };
    
    return coefficients[gas.name.toLowerCase()] || coefficients['air'];
  }

  /**
   * Calculate total heat transfer coefficient for gas gap
   * Combines convective and radiative components
   */
  public static calculateTotalHeatTransferCoefficient(
    gap: GasGap,
    hotSurfaceTemp: number,
    coldSurfaceTemp: number,
    hotEmissivity: number = 0.84,
    coldEmissivity: number = 0.84,
    tiltAngle: number = 90
  ): { convective: number; radiative: number; total: number } {
    // Convective component
    const convective = this.calculateConvectiveCoefficient(
      gap, hotSurfaceTemp, coldSurfaceTemp, tiltAngle
    );

    // Radiative component
    const radiative = this.calculateRadiativeCoefficient(
      hotSurfaceTemp, coldSurfaceTemp, hotEmissivity, coldEmissivity
    );

    return {
      convective,
      radiative,
      total: convective + radiative
    };
  }

  /**
   * Calculate radiative heat transfer coefficient between surfaces
   */
  private static calculateRadiativeCoefficient(
    hotTemp: number,
    coldTemp: number,
    hotEmissivity: number,
    coldEmissivity: number
  ): number {
    const stefanBoltzmann = 5.670374419e-8; // W/(m²·K⁴)
    
    const hotTempK = hotTemp + 273.15;
    const coldTempK = coldTemp + 273.15;
    
    // Combined emissivity for parallel surfaces
    const combinedEmissivity = 1 / (1/hotEmissivity + 1/coldEmissivity - 1);
    
    // Linearized radiative coefficient
    const tempSum = hotTempK + coldTempK;
    
    return combinedEmissivity * stefanBoltzmann * 
           (Math.pow(hotTempK, 2) + Math.pow(coldTempK, 2)) * tempSum;
  }

  /**
   * Calculate effective thermal conductivity of gas gap
   * Includes both conductive and convective effects
   */
  public static calculateEffectiveConductivity(
    gap: GasGap,
    hotSurfaceTemp: number,
    coldSurfaceTemp: number,
    tiltAngle: number = 90
  ): number {
    const meanTemp = (hotSurfaceTemp + coldSurfaceTemp) / 2;
    const gapWidth = gap.thickness / 1000; // Convert mm to m
    
    // Base thermal conductivity of gas
    const baseConductivity = this.getGasThermalConductivity(gap.gas, meanTemp);
    
    // Convective enhancement factor (Nusselt number)
    const deltaT = Math.abs(hotSurfaceTemp - coldSurfaceTemp);
    const rayleigh = this.calculateRayleighNumber(
      gap.gas, deltaT, gapWidth, meanTemp, gap.pressure
    );
    const nusselt = this.calculateNusseltNumber(rayleigh, tiltAngle, gapWidth);
    
    return baseConductivity * nusselt;
  }

  /**
   * Calculate pressure effects on gas properties
   */
  public static calculatePressureEffects(
    gap: GasGap,
    standardPressure: number = 101325 // Pa
  ): { densityRatio: number; viscosityRatio: number; conductivityRatio: number } {
    const pressureRatio = gap.pressure / standardPressure;
    
    // For ideal gases:
    // - Density is proportional to pressure
    // - Viscosity is independent of pressure (at moderate pressures)
    // - Thermal conductivity is independent of pressure
    
    return {
      densityRatio: pressureRatio,
      viscosityRatio: 1.0, // Independent of pressure
      conductivityRatio: 1.0 // Independent of pressure
    };
  }

  /**
   * Validate gas gap configuration
   */
  public static validateGapConfiguration(gap: GasGap): {
    isValid: boolean;
    warnings: string[];
    errors: string[];
  } {
    const warnings: string[] = [];
    const errors: string[] = [];

    // Check gap thickness
    if (gap.thickness < 3) {
      errors.push(`Gap thickness ${gap.thickness}mm is below minimum (3mm)`);
    } else if (gap.thickness < 6) {
      warnings.push(`Gap thickness ${gap.thickness}mm is below recommended minimum (6mm)`);
    } else if (gap.thickness > 20) {
      warnings.push(`Gap thickness ${gap.thickness}mm may cause convection patterns`);
    }

    // Check pressure
    if (gap.pressure < 50000) {
      warnings.push(`Low pressure ${gap.pressure}Pa may affect gas properties`);
    } else if (gap.pressure > 200000) {
      warnings.push(`High pressure ${gap.pressure}Pa may affect gas properties`);
    }

    // Check temperature
    if (gap.temperature < 200 || gap.temperature > 350) {
      warnings.push(`Gap temperature ${gap.temperature}K is outside typical range`);
    }

    return {
      isValid: errors.length === 0,
      warnings,
      errors
    };
  }
}