import type { 
  GlazingSystem, 
  EnvironmentalConditions, 
  ThermalResults, 
  CalculationOptions,
  CalculationResult,
  ValidationResult
} from '../types';
import { ThermalSolver } from './thermal-solver';

/**
 * ISO 15099 Calculation Engine
 * Implements thermal performance calculations according to ISO 15099 standard
 */
export class ISO15099Calculator {
  private static readonly DEFAULT_OPTIONS: CalculationOptions = {
    maxIterations: 100,
    convergenceTolerance: 0.01,
    relaxationParameter: 0.8,
    includeDeflection: false,
    includeVentilation: false,
    includeNonlinearEffects: true,
    radiationModel: 'detailed',
    convectionModel: 'iso15099',
  };

  /**
   * Main calculation method - computes thermal performance of glazing system
   */
  public static calculate(
    system: GlazingSystem,
    conditions: EnvironmentalConditions,
    options: Partial<CalculationOptions> = {}
  ): CalculationResult {
    const startTime = performance.now();
    const calcOptions = { ...this.DEFAULT_OPTIONS, ...options };

    // Validate inputs
    const validation = this.validateInputs(system, conditions);
    if (!validation.isValid) {
      return {
        system,
        conditions,
        options: calcOptions,
        results: this.getDefaultResults(system),
        validation,
        calculationTime: performance.now() - startTime,
        iterations: 0,
      };
    }

    try {
      // Perform thermal calculation
      const { results, iterations } = this.performThermalCalculation(
        system,
        conditions,
        calcOptions
      );

      return {
        system,
        conditions,
        options: calcOptions,
        results,
        validation: { isValid: true, errors: [], warnings: [] },
        calculationTime: performance.now() - startTime,
        iterations,
      };
    } catch (error) {
      return {
        system,
        conditions,
        options: calcOptions,
        results: this.getDefaultResults(system),
        validation: {
          isValid: false,
          errors: [`Calculation failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
          warnings: [],
        },
        calculationTime: performance.now() - startTime,
        iterations: 0,
      };
    }
  }

  /**
   * Validate input parameters
   */
  private static validateInputs(
    system: GlazingSystem,
    conditions: EnvironmentalConditions
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate system
    if (!system.layers || system.layers.length === 0) {
      errors.push('Glazing system must have at least one layer');
    }

    if (system.layers.length > 1 && system.gaps.length !== system.layers.length - 1) {
      errors.push('Number of gas gaps must be one less than number of layers');
    }

    // Validate layer thicknesses
    system.layers.forEach((layer, index) => {
      if (layer.thickness <= 0) {
        errors.push(`Layer ${index + 1} thickness must be positive`);
      }
      if (layer.thickness < 2) {
        warnings.push(`Layer ${index + 1} thickness (${layer.thickness}mm) is very thin`);
      }
      if (layer.thickness > 25) {
        warnings.push(`Layer ${index + 1} thickness (${layer.thickness}mm) is very thick`);
      }
    });

    // Validate gap thicknesses
    system.gaps.forEach((gap, index) => {
      if (gap.thickness <= 0) {
        errors.push(`Gap ${index + 1} thickness must be positive`);
      }
      if (gap.thickness < 6) {
        warnings.push(`Gap ${index + 1} thickness (${gap.thickness}mm) is below minimum recommended (6mm)`);
      }
      if (gap.thickness > 20) {
        warnings.push(`Gap ${index + 1} thickness (${gap.thickness}mm) may cause convection issues`);
      }
    });

    // Validate environmental conditions
    if (Math.abs(conditions.indoorTemperature - conditions.outdoorTemperature) < 1) {
      warnings.push('Small temperature difference may affect calculation accuracy');
    }

    if (conditions.windSpeed < 0) {
      errors.push('Wind speed cannot be negative');
    }

    if (conditions.solarIrradiance < 0) {
      errors.push('Solar irradiance cannot be negative');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Main thermal calculation using advanced iterative solver
   */
  private static performThermalCalculation(
    system: GlazingSystem,
    conditions: EnvironmentalConditions,
    options: CalculationOptions
  ): { results: ThermalResults; iterations: number } {
    // Use the advanced thermal solver
    const solver = new ThermalSolver(system, conditions, options);
    const results = solver.solve();

    // Extract iteration count from solver (simplified for now)
    const iterations = options.maxIterations; // Placeholder - solver should expose this

    return {
      results,
      iterations,
    };
  }

  /**
   * Get default thermal results for error cases
   */
  private static getDefaultResults(system: GlazingSystem): ThermalResults {
    const numSurfaces = system.layers.length * 2;
    return {
      uValue: 0,
      gValue: 0,
      shgc: 0,
      ltValue: 0,
      surfaceTemperatures: new Array(numSurfaces).fill(20),
      layerTemperatures: new Array(system.layers.length).fill(20),
      heatFlowRates: new Array(system.layers.length).fill(0),
      radiativeHeatFlowRates: new Array(system.layers.length).fill(0),
      convectiveHeatFlowRates: new Array(system.layers.length).fill(0),
      condensationRisk: false,
      condensationTemperature: 10,
      thermalStress: new Array(system.layers.length).fill(0),
      solarGain: 0,
      conductiveGain: 0,
      totalHeatGain: 0,
    };
  }
}