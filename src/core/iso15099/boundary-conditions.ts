/**
 * ISO 15099 Boundary Conditions Calculator
 * 
 * Implements environmental boundary conditions for glazing thermal calculations
 * including surface heat transfer coefficients, wind effects, and orientations.
 * 
 * Based on ISO 15099 standards and Windows-CalcEngine implementation patterns.
 */

/**
 * Environmental conditions for boundary calculations
 */
export interface EnvironmentalConditions {
  /** Outdoor air temperature (K) */
  outdoorTemperature: number;
  /** Indoor air temperature (K) */
  indoorTemperature: number;
  /** Wind speed (m/s) */
  windSpeed: number;
  /** Wind direction relative to surface normal (degrees, 0 = perpendicular) */
  windDirection: number;
  /** Solar irradiance (W/m²) */
  solarIrradiance: number;
  /** Sky temperature for radiation (K) */
  skyTemperature: number;
  /** Ground temperature for radiation (K) */
  groundTemperature: number;
}

/**
 * Surface orientation and tilt parameters
 */
export interface SurfaceOrientation {
  /** Tilt angle from horizontal (degrees, 0 = horizontal, 90 = vertical) */
  tilt: number;
  /** Azimuth angle (degrees, 0 = south, 90 = west, 180 = north, 270 = east) */
  azimuth: number;
  /** Surface height above ground (m) */
  height: number;
}

/**
 * Calculated surface heat transfer coefficients
 */
export interface SurfaceCoefficients {
  /** Convective heat transfer coefficient (W/m²·K) */
  convective: number;
  /** Radiative heat transfer coefficient (W/m²·K) */
  radiative: number;
  /** Combined total heat transfer coefficient (W/m²·K) */
  total: number;
}

/**
 * Complete boundary conditions for thermal analysis
 */
export interface BoundaryConditions {
  /** Exterior surface coefficients */
  exterior: SurfaceCoefficients;
  /** Interior surface coefficients */
  interior: SurfaceCoefficients;
  /** Effective outdoor temperature accounting for solar gain (K) */
  effectiveOutdoorTemperature: number;
  /** Effective sky temperature for longwave radiation (K) */
  effectiveSkyTemperature: number;
}

/**
 * ISO 15099 Boundary Conditions Calculator
 * 
 * Calculates surface heat transfer coefficients and effective temperatures
 * for accurate glazing thermal analysis following ISO 15099 standards.
 */
export class BoundaryConditionsCalculator {
  
  /**
   * Calculate complete boundary conditions for glazing thermal analysis
   */
  static calculateBoundaryConditions(
    environmental: EnvironmentalConditions,
    orientation: SurfaceOrientation,
    absorptance: number = 0.1
  ): BoundaryConditions {
    
    // Calculate exterior surface coefficients
    const exterior = this.calculateExteriorCoefficients(
      environmental,
      orientation
    );
    
    // Calculate interior surface coefficients
    const interior = this.calculateInteriorCoefficients(
      environmental.indoorTemperature,
      orientation
    );
    
    // Calculate effective temperatures
    const effectiveOutdoorTemperature = this.calculateEffectiveOutdoorTemperature(
      environmental,
      absorptance
    );
    
    const effectiveSkyTemperature = this.calculateEffectiveSkyTemperature(
      environmental,
      orientation
    );
    
    return {
      exterior,
      interior,
      effectiveOutdoorTemperature,
      effectiveSkyTemperature
    };
  }
  
  /**
   * Calculate exterior surface heat transfer coefficients
   * Following ISO 15099 Section 8.3.2
   */
  private static calculateExteriorCoefficients(
    environmental: EnvironmentalConditions,
    orientation: SurfaceOrientation
  ): SurfaceCoefficients {
    
    // Wind-driven convective coefficient
    const convective = this.calculateWindConvectiveCoefficient(
      environmental.windSpeed,
      environmental.windDirection,
      orientation
    );
    
    // Radiative coefficient to sky and ground
    const radiative = this.calculateExteriorRadiativeCoefficient(
      environmental.outdoorTemperature,
      environmental.skyTemperature,
      environmental.groundTemperature,
      orientation
    );
    
    return {
      convective,
      radiative,
      total: convective + radiative
    };
  }
  
  /**
   * Calculate interior surface heat transfer coefficients
   * Following ISO 15099 Section 8.3.1
   */
  private static calculateInteriorCoefficients(
    indoorTemperature: number,
    orientation: SurfaceOrientation
  ): SurfaceCoefficients {
    
    // Natural convection coefficient based on surface orientation
    const convective = this.calculateNaturalConvectiveCoefficient(
      orientation.tilt,
      indoorTemperature
    );
    
    // Interior radiative coefficient (simplified room model)
    const radiative = this.calculateInteriorRadiativeCoefficient(
      indoorTemperature
    );
    
    return {
      convective,
      radiative,
      total: convective + radiative
    };
  }
  
  /**
   * Calculate wind-driven convective heat transfer coefficient
   * Based on ISO 15099 correlations and empirical data
   */
  private static calculateWindConvectiveCoefficient(
    windSpeed: number,
    windDirection: number,
    orientation: SurfaceOrientation
  ): number {
    
    // Wind speed correction for direction and surface orientation
    const windDirectionFactor = Math.cos(windDirection * Math.PI / 180);
    const effectiveWindSpeed = windSpeed * Math.max(0.25, Math.abs(windDirectionFactor));
    
    // Height correction factor (roughness effects)
    const heightFactor = Math.pow(orientation.height / 10, 0.2);
    const correctedWindSpeed = effectiveWindSpeed * heightFactor;
    
    // ISO 15099 correlation for forced convection
    // hc = 4.0 + 4.0 * v  (simplified form)
    // More accurate: hc = 3.26 * v^0.89 + 3.55 (ASHRAE correlation)
    const baseCoefficient = 3.26 * Math.pow(correctedWindSpeed, 0.89) + 3.55;
    
    // Surface orientation factor (vertical vs horizontal)
    const orientationFactor = 1.0 + 0.1 * Math.cos(orientation.tilt * Math.PI / 180);
    
    return baseCoefficient * orientationFactor;
  }
  
  /**
   * Calculate natural convection coefficient for interior surfaces
   * Based on surface orientation and temperature difference
   */
  private static calculateNaturalConvectiveCoefficient(
    tilt: number,
    temperature: number
  ): number {
    
    // Characteristic length (assume 1m for glazing)
    const characteristicLength = 1.0;
    
    // Air properties at film temperature
    const airProperties = this.getAirProperties(temperature);
    
    // Rayleigh number for natural convection
    const deltaT = 5.0; // Assumed temperature difference for coefficient calculation
    const rayleigh = (9.81 * airProperties.beta * deltaT * Math.pow(characteristicLength, 3)) /
                    (airProperties.kinematicViscosity * airProperties.thermalDiffusivity);
    
    // Nusselt number correlation based on surface orientation
    let nusselt: number;
    
    if (tilt >= 0 && tilt <= 15) {
      // Horizontal surface (heated from below)
      nusselt = 0.54 * Math.pow(rayleigh, 0.25);
    } else if (tilt >= 75 && tilt <= 90) {
      // Vertical surface
      nusselt = 0.59 * Math.pow(rayleigh, 0.25);
    } else {
      // Inclined surface (interpolation)
      const horizontalNu = 0.54 * Math.pow(rayleigh, 0.25);
      const verticalNu = 0.59 * Math.pow(rayleigh, 0.25);
      const factor = Math.sin(tilt * Math.PI / 180);
      nusselt = horizontalNu + factor * (verticalNu - horizontalNu);
    }
    
    // Calculate convective coefficient
    const convectiveCoefficient = (nusselt * airProperties.thermalConductivity) / characteristicLength;
    
    // Apply minimum values per ISO 15099
    return Math.max(convectiveCoefficient, 2.5);
  }
  
  /**
   * Calculate exterior radiative heat transfer coefficient
   * Includes radiation to sky and ground with view factors
   */
  private static calculateExteriorRadiativeCoefficient(
    surfaceTemperature: number,
    skyTemperature: number,
    groundTemperature: number,
    orientation: SurfaceOrientation
  ): number {
    
    const stefanBoltzmann = 5.67e-8; // W/m²·K⁴
    const emissivity = 0.84; // Typical glass emissivity
    
    // View factors based on surface tilt
    const tiltRad = orientation.tilt * Math.PI / 180;
    const skyViewFactor = (1 + Math.cos(tiltRad)) / 2;
    const groundViewFactor = (1 - Math.cos(tiltRad)) / 2;
    
    // Linearized radiative coefficients
    const T_surf = surfaceTemperature;
    const T_sky = skyTemperature;
    const T_ground = groundTemperature;
    
    // Sky radiation coefficient
    const hr_sky = 4 * stefanBoltzmann * emissivity * skyViewFactor *
                   Math.pow((T_surf + T_sky) / 2, 3);
    
    // Ground radiation coefficient
    const hr_ground = 4 * stefanBoltzmann * emissivity * groundViewFactor *
                      Math.pow((T_surf + T_ground) / 2, 3);
    
    return hr_sky + hr_ground;
  }
  
  /**
   * Calculate interior radiative heat transfer coefficient
   * Simplified room model with average room temperature
   */
  private static calculateInteriorRadiativeCoefficient(
    roomTemperature: number
  ): number {
    
    const stefanBoltzmann = 5.67e-8; // W/m²·K⁴
    const emissivity = 0.84; // Glass emissivity
    
    // Linearized coefficient for small temperature differences
    const hr = 4 * stefanBoltzmann * emissivity * Math.pow(roomTemperature, 3);
    
    return hr;
  }
  
  /**
   * Calculate effective outdoor temperature including solar effects
   */
  private static calculateEffectiveOutdoorTemperature(
    environmental: EnvironmentalConditions,
    absorptance: number
  ): number {
    
    // Solar heat gain factor
    const solarGain = (absorptance * environmental.solarIrradiance) / 
                     (4.0 + 4.0 * environmental.windSpeed); // Simplified heat transfer coefficient
    
    return environmental.outdoorTemperature + solarGain;
  }
  
  /**
   * Calculate effective sky temperature for longwave radiation
   */
  private static calculateEffectiveSkyTemperature(
    environmental: EnvironmentalConditions,
    orientation: SurfaceOrientation
  ): number {
    
    // View factor to sky
    const tiltRad = orientation.tilt * Math.PI / 180;
    const skyViewFactor = (1 + Math.cos(tiltRad)) / 2;
    
    // Effective sky temperature considering view factors
    return environmental.skyTemperature * skyViewFactor + 
           environmental.groundTemperature * (1 - skyViewFactor);
  }
  
  /**
   * Get air properties at specified temperature
   */
  private static getAirProperties(temperature: number) {
    // Air properties at standard pressure (correlations)
    const T = temperature;
    
    return {
      density: 101325 / (287.058 * T), // kg/m³
      kinematicViscosity: 1.48e-6 * Math.pow(T / 273.15, 1.5) * (383.55 / (T + 110.4)), // m²/s
      thermalConductivity: 0.0241 * Math.pow(T / 273.15, 0.9), // W/m·K
      thermalDiffusivity: 2.0e-5 * Math.pow(T / 273.15, 1.8), // m²/s
      beta: 1 / T, // K⁻¹ (thermal expansion coefficient for ideal gas)
      prandtl: 0.71 // Dimensionless
    };
  }
  
  /**
   * Validate environmental conditions
   */
  static validateConditions(environmental: EnvironmentalConditions): boolean {
    return (
      environmental.outdoorTemperature > 0 &&
      environmental.indoorTemperature > 0 &&
      environmental.windSpeed >= 0 &&
      environmental.windDirection >= 0 && environmental.windDirection <= 360 &&
      environmental.solarIrradiance >= 0 &&
      environmental.skyTemperature > 0 &&
      environmental.groundTemperature > 0
    );
  }
  
  /**
   * Get standard boundary conditions for common scenarios
   */
  static getStandardConditions(): {
    winter: EnvironmentalConditions;
    summer: EnvironmentalConditions;
    mild: EnvironmentalConditions;
  } {
    return {
      winter: {
        outdoorTemperature: 255.15, // -18°C
        indoorTemperature: 293.15,  // 20°C
        windSpeed: 5.5,             // m/s
        windDirection: 0,           // perpendicular
        solarIrradiance: 300,       // W/m²
        skyTemperature: 240.15,     // Clear winter sky
        groundTemperature: 273.15   // 0°C
      },
      summer: {
        outdoorTemperature: 305.15, // 32°C
        indoorTemperature: 297.15,  // 24°C
        windSpeed: 2.8,             // m/s
        windDirection: 0,           // perpendicular
        solarIrradiance: 800,       // W/m²
        skyTemperature: 295.15,     // Summer sky
        groundTemperature: 308.15   // 35°C
      },
      mild: {
        outdoorTemperature: 283.15, // 10°C
        indoorTemperature: 293.15,  // 20°C
        windSpeed: 3.5,             // m/s
        windDirection: 0,           // perpendicular
        solarIrradiance: 500,       // W/m²
        skyTemperature: 275.15,     // Mild sky
        groundTemperature: 285.15   // 12°C
      }
    };
  }
}