import type { GasGap, EnvironmentalConditions } from '../types';
import { TemperatureUtils } from '../../utils';
import { GasGapCalculator } from './gas-gap-calculator';

/**
 * Convective heat transfer coefficient calculations according to ISO 15099
 * Based on Windows-CalcEngine implementation patterns
 */
export class ConvectionCalculator {
  private static readonly GRAVITY = 9.81; // m/s²

  /**
   * Calculate exterior convective heat transfer coefficient
   * Based on ISO 15099 Section 8.3.2.1
   */
  static calculateExteriorConvective(windSpeed: number, surfaceTemperature: number, airTemperature: number): number {
    // Wind-driven convection (forced convection)
    const hcForced = 4.0 + 4.0 * windSpeed;

    // Buoyancy-driven convection (natural convection)
    const deltaT = Math.abs(surfaceTemperature - airTemperature);
    const hcNatural = deltaT > 0 ? 1.31 * Math.pow(deltaT, 1/3) : 0;

    // Combined coefficient (max of forced and natural)
    return Math.max(hcForced, hcNatural);
  }

  /**
   * Calculate interior convective heat transfer coefficient
   * Based on ISO 15099 Section 8.3.1.1
   */
  static calculateInteriorConvective(
    surfaceTemperature: number, 
    airTemperature: number, 
    tilt: number = 90
  ): number {
    const deltaT = Math.abs(surfaceTemperature - airTemperature);
    
    if (deltaT < 0.1) return 3.6; // Default minimum value

    // Natural convection correlation based on tilt angle
    if (tilt >= 60) {
      // Vertical or near-vertical surfaces
      return 1.31 * Math.pow(deltaT, 1/3);
    } else {
      // Inclined surfaces - more complex correlation
      const cosTheta = Math.cos((tilt * Math.PI) / 180);
      
      // Enhanced correlation for tilted surfaces
      return 1.31 * Math.pow(deltaT, 1/3) * (1 + 0.1 * cosTheta);
    }
  }

  /**
   * Calculate Nusselt number for gas gaps
   * Based on Windows-CalcEngine NusseltNumber.cpp implementation
   */
  static calculateNusseltNumber(
    tilt: number, 
    rayleighNumber: number, 
    aspectRatio: number
  ): number {
    if (tilt >= 0 && tilt < 60) {
      return this.nusselt0To60(tilt, rayleighNumber);
    } else if (tilt === 60) {
      return this.nusselt60(rayleighNumber, aspectRatio);
    } else if (tilt > 60 && tilt < 90) {
      return this.nusselt60To90(tilt, rayleighNumber, aspectRatio);
    } else if (tilt === 90) {
      return this.nusselt90(rayleighNumber, aspectRatio);
    } else if (tilt > 90 && tilt <= 180) {
      return this.nusselt90To180(tilt, rayleighNumber, aspectRatio);
    }

    return 1.0; // Fallback
  }

  private static nusselt0To60(tilt: number, ra: number): number {
    const tiltRad = (tilt * Math.PI) / 180;
    
    // ISO 15099 correlation for 0° ≤ θ < 60°
    const subNu1 = this.pos((1 - 1708 / ra) * Math.cos(tiltRad));
    const subNu2 = this.pos(1 - 1708 * Math.pow(Math.sin(1.8 * tiltRad), 1.6) / ra);
    const subNu3 = this.pos(Math.pow(ra * Math.cos(tiltRad) / 5830, 1/3) - 1);

    return 1 + 1.44 * subNu1 * subNu2 + subNu3;
  }

  private static nusselt60(ra: number, aspectRatio: number): number {
    // Special case for 60° tilt
    const g = 0.5 / Math.pow(1 + Math.pow(ra / 3160, 20.6), 0.1);
    const nu1 = Math.pow(1 + Math.pow(0.0936 * Math.pow(ra, 0.314) / (1 + g), 7), 0.1429);
    const nu2 = Math.pow(0.104 + 0.175 / aspectRatio, -1) * Math.pow(ra, 0.283);
    
    return Math.max(nu1, nu2);
  }

  private static nusselt60To90(tilt: number, ra: number, aspectRatio: number): number {
    // Interpolation between 60° and 90°
    const nu60 = this.nusselt60(ra, aspectRatio);
    const nu90 = this.nusselt90(ra, aspectRatio);
    
    const factor = (tilt - 60) / 30;
    return nu60 + factor * (nu90 - nu60);
  }

  private static nusselt90(ra: number, aspectRatio: number): number {
    // Vertical surfaces (90°)
    const g = 0.5 / Math.pow(1 + Math.pow(ra / 3160, 20.6), 0.1);
    const nu1 = Math.pow(1 + Math.pow(0.0936 * Math.pow(ra, 0.314) / (1 + g), 7), 0.1429);
    const nu2 = Math.pow(0.104 + 0.175 / aspectRatio, -1) * Math.pow(ra, 0.283);
    
    return Math.max(nu1, nu2);
  }

  private static nusselt90To180(tilt: number, ra: number, aspectRatio: number): number {
    // For tilts > 90° (heated surface facing down)
    const nu90 = this.nusselt90(ra, aspectRatio);
    const factor = Math.cos((tilt - 90) * Math.PI / 180);
    
    return 1 + (nu90 - 1) * factor;
  }

  private static pos(value: number): number {
    return (value + Math.abs(value)) / 2;
  }

  /**
   * Calculate Rayleigh number for gas gap
   */
  static calculateRayleighNumber(
    gap: GasGap,
    hotSurfaceTemp: number,
    coldSurfaceTemp: number,
    tilt: number = 90
  ): number {
    const deltaT = Math.abs(hotSurfaceTemp - coldSurfaceTemp);
    const avgTemp = TemperatureUtils.celsiusToKelvin((hotSurfaceTemp + coldSurfaceTemp) / 2);
    const thickness = gap.thickness / 1000; // Convert mm to m

    // Gas properties at average temperature
    const gasProps = this.getGasPropertiesAtTemperature(gap.gas, avgTemp);
    
    // Rayleigh number calculation
    const beta = 1 / avgTemp; // Thermal expansion coefficient for ideal gas
    const ra = (this.GRAVITY * beta * deltaT * Math.pow(thickness, 3) * gasProps.density * gasProps.specificHeat) /
               (avgTemp * gasProps.viscosity * gasProps.thermalConductivity);

    // Apply tilt correction
    const tiltRad = (tilt * Math.PI) / 180;
    return ra * Math.cos(tiltRad);
  }

  /**
   * Get temperature-dependent gas properties
   */
  private static getGasPropertiesAtTemperature(gas: GasGap['gas'], temperature: number) {
    const tempC = TemperatureUtils.kelvinToCelsius(temperature);
    
    // Temperature dependence for thermal conductivity and viscosity
    let conductivity = gas.thermalConductivity;
    let viscosity = gas.viscosity;

    if (gas.conductivityCoefficients && gas.conductivityCoefficients.length >= 2) {
      conductivity = gas.conductivityCoefficients[0] + gas.conductivityCoefficients[1] * tempC;
    }

    if (gas.viscosityCoefficients && gas.viscosityCoefficients.length >= 2) {
      viscosity = gas.viscosityCoefficients[0] + gas.viscosityCoefficients[1] * tempC;
    }

    return {
      thermalConductivity: conductivity,
      viscosity: viscosity,
      density: gas.density * (273.15 / temperature), // Ideal gas law correction
      specificHeat: gas.specificHeat
    };
  }
}

/**
 * Radiative heat transfer calculations
 */
export class RadiationCalculator {
  private static readonly STEFAN_BOLTZMANN = 5.670374419e-8; // W/m²·K⁴

  /**
   * Calculate radiative heat transfer coefficient between two surfaces
   */
  static calculateRadiativeCoefficient(
    emissivity1: number,
    emissivity2: number,
    temp1: number,
    temp2: number
  ): number {
    const t1K = TemperatureUtils.celsiusToKelvin(temp1);
    const t2K = TemperatureUtils.celsiusToKelvin(temp2);
    
    const avgTemp = (t1K + t2K) / 2;
    
    // Effective emissivity for two parallel surfaces
    const effectiveEmissivity = 1 / (1/emissivity1 + 1/emissivity2 - 1);
    
    // Linearized radiative coefficient
    return 4 * this.STEFAN_BOLTZMANN * effectiveEmissivity * Math.pow(avgTemp, 3);
  }

  /**
   * Calculate radiative heat flux between surfaces
   */
  static calculateRadiativeHeatFlux(
    emissivity1: number,
    emissivity2: number,
    temp1: number,
    temp2: number
  ): number {
    const t1K = TemperatureUtils.celsiusToKelvin(temp1);
    const t2K = TemperatureUtils.celsiusToKelvin(temp2);
    
    const effectiveEmissivity = 1 / (1/emissivity1 + 1/emissivity2 - 1);
    
    return this.STEFAN_BOLTZMANN * effectiveEmissivity * 
           (Math.pow(t1K, 4) - Math.pow(t2K, 4));
  }

  /**
   * Calculate sky temperature for outdoor radiation calculations
   */
  static calculateSkyTemperature(
    airTemperature: number,
    clearnessFactor: number = 1.0
  ): number {
    const tAir = TemperatureUtils.celsiusToKelvin(airTemperature);
    
    // Empirical correlation for sky temperature
    const tSky = tAir * Math.pow(0.711 + 0.0056 * (airTemperature + 273.15) / 100 + 
                                  0.000073 * Math.pow((airTemperature + 273.15) / 100, 2) + 
                                  0.013 * Math.cos(15 * Math.PI / 180), 0.25);
    
    // Apply clearness factor (1.0 = clear sky, 0.0 = overcast)
    return TemperatureUtils.kelvinToCelsius(tAir - clearnessFactor * (tAir - tSky));
  }

  /**
   * Calculate ground temperature for radiation calculations
   */
  static calculateGroundTemperature(airTemperature: number): number {
    // Simplified model - ground temperature typically close to air temperature
    return airTemperature + 2; // Slight offset for thermal mass effect
  }
}

/**
 * Combined heat transfer coefficient calculator
 */
export class HeatTransferCalculator {
  /**
   * Calculate combined convective and radiative coefficient for gas gaps
   */
  static calculateGapHeatTransferCoefficient(
    gap: GasGap,
    hotSurfaceTemp: number,
    coldSurfaceTemp: number,
    hotEmissivity: number = 0.84,
    coldEmissivity: number = 0.84,
    tilt: number = 90
  ): number {
    // Use the comprehensive gas gap calculator
    const heatTransfer = GasGapCalculator.calculateTotalHeatTransferCoefficient(
      gap,
      hotSurfaceTemp,
      coldSurfaceTemp,
      hotEmissivity,
      coldEmissivity,
      tilt
    );

    return heatTransfer.total;
  }

  /**
   * Calculate surface heat transfer coefficients for boundary conditions
   */
  static calculateSurfaceCoefficients(
    conditions: EnvironmentalConditions,
    surfaceTemperature: number,
    isExterior: boolean = false,
    emissivity: number = 0.84
  ): { convective: number; radiative: number; combined: number } {
    if (isExterior) {
      const hConvective = ConvectionCalculator.calculateExteriorConvective(
        conditions.windSpeed,
        surfaceTemperature,
        conditions.outdoorTemperature
      );

      const skyTemp = RadiationCalculator.calculateSkyTemperature(conditions.outdoorTemperature);
      const hRadiative = RadiationCalculator.calculateRadiativeCoefficient(
        emissivity, 1.0, surfaceTemperature, skyTemp
      );

      return {
        convective: hConvective,
        radiative: hRadiative,
        combined: hConvective + hRadiative
      };
    } else {
      const hConvective = ConvectionCalculator.calculateInteriorConvective(
        surfaceTemperature,
        conditions.indoorTemperature
      );

      const hRadiative = RadiationCalculator.calculateRadiativeCoefficient(
        emissivity, 0.9, surfaceTemperature, conditions.indoorTemperature
      );

      return {
        convective: hConvective,
        radiative: hRadiative,
        combined: hConvective + hRadiative
      };
    }
  }
}