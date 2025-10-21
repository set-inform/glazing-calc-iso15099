/**
 * Utility functions for the glazing calculator
 */

import type { GlazingSystem, Material, ValidationResult } from '../core/types';

/**
 * Temperature conversion utilities
 */
export class TemperatureUtils {
  static celsiusToKelvin(celsius: number): number {
    return celsius + 273.15;
  }

  static kelvinToCelsius(kelvin: number): number {
    return kelvin - 273.15;
  }

  static fahrenheitToCelsius(fahrenheit: number): number {
    return (fahrenheit - 32) * 5 / 9;
  }

  static celsiusToFahrenheit(celsius: number): number {
    return celsius * 9 / 5 + 32;
  }
}

/**
 * Unit conversion utilities
 */
export class UnitUtils {
  static mmToM(mm: number): number {
    return mm / 1000;
  }

  static mToMm(m: number): number {
    return m * 1000;
  }

  static wToKw(watts: number): number {
    return watts / 1000;
  }

  static kwToW(kilowatts: number): number {
    return kilowatts * 1000;
  }

  static paToKpa(pascals: number): number {
    return pascals / 1000;
  }

  static kpaToPa(kilopascals: number): number {
    return kilopascals * 1000;
  }
}

/**
 * Mathematical utilities for thermal calculations
 */
export class MathUtils {
  static readonly STEFAN_BOLTZMANN = 5.67e-8; // W/m²·K⁴
  static readonly BOLTZMANN_CONSTANT = 1.381e-23; // J/K

  /**
   * Linear interpolation between two values
   */
  static lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  /**
   * Clamp a value between min and max
   */
  static clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  /**
   * Check if two numbers are approximately equal
   */
  static approximately(a: number, b: number, tolerance = 1e-6): boolean {
    return Math.abs(a - b) < tolerance;
  }

  /**
   * Calculate radiative heat transfer coefficient
   */
  static radiativeCoefficient(
    emissivity1: number,
    emissivity2: number,
    temp1: number,
    temp2: number
  ): number {
    const t1K = TemperatureUtils.celsiusToKelvin(temp1);
    const t2K = TemperatureUtils.celsiusToKelvin(temp2);
    
    const avgTemp = (t1K + t2K) / 2;
    const tempDiff = Math.abs(t1K - t2K);
    
    if (tempDiff < 1e-6) return 0;
    
    const effectiveEmissivity = 1 / (1/emissivity1 + 1/emissivity2 - 1);
    return 4 * this.STEFAN_BOLTZMANN * effectiveEmissivity * Math.pow(avgTemp, 3);
  }

  /**
   * Calculate dew point temperature using Magnus formula
   */
  static calculateDewPoint(temperature: number, relativeHumidity: number): number {
    const a = 17.27;
    const b = 237.7;
    const alpha = ((a * temperature) / (b + temperature)) + Math.log(relativeHumidity / 100);
    return (b * alpha) / (a - alpha);
  }

  /**
   * Calculate saturation vapor pressure
   */
  static saturationVaporPressure(temperature: number): number {
    // Magnus formula for saturation vapor pressure in Pa
    return 610.78 * Math.exp(17.27 * temperature / (temperature + 237.3));
  }
}

/**
 * Array utilities for data manipulation
 */
export class ArrayUtils {
  /**
   * Calculate average of an array
   */
  static average(arr: number[]): number {
    if (arr.length === 0) return 0;
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
  }

  /**
   * Find maximum value and its index
   */
  static maxWithIndex(arr: number[]): { value: number; index: number } {
    if (arr.length === 0) return { value: 0, index: -1 };
    
    let maxValue = arr[0];
    let maxIndex = 0;
    
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] > maxValue) {
        maxValue = arr[i];
        maxIndex = i;
      }
    }
    
    return { value: maxValue, index: maxIndex };
  }

  /**
   * Find minimum value and its index
   */
  static minWithIndex(arr: number[]): { value: number; index: number } {
    if (arr.length === 0) return { value: 0, index: -1 };
    
    let minValue = arr[0];
    let minIndex = 0;
    
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] < minValue) {
        minValue = arr[i];
        minIndex = i;
      }
    }
    
    return { value: minValue, index: minIndex };
  }

  /**
   * Create array with linearly spaced values
   */
  static linspace(start: number, end: number, num: number): number[] {
    if (num <= 0) return [];
    if (num === 1) return [start];
    
    const step = (end - start) / (num - 1);
    return Array.from({ length: num }, (_, i) => start + i * step);
  }

  /**
   * Calculate moving average with specified window size
   */
  static movingAverage(arr: number[], windowSize: number): number[] {
    if (windowSize <= 0 || windowSize > arr.length) return [...arr];
    
    const result: number[] = [];
    for (let i = 0; i <= arr.length - windowSize; i++) {
      const window = arr.slice(i, i + windowSize);
      result.push(this.average(window));
    }
    
    return result;
  }
}

/**
 * String formatting utilities
 */
export class FormatUtils {
  /**
   * Format number to specified decimal places
   */
  static toFixed(value: number, decimals: number): string {
    return value.toFixed(decimals);
  }

  /**
   * Format as percentage
   */
  static toPercentage(value: number, decimals = 1): string {
    return `${(value * 100).toFixed(decimals)}%`;
  }

  /**
   * Format with units
   */
  static withUnits(value: number, unit: string, decimals = 2): string {
    return `${value.toFixed(decimals)} ${unit}`;
  }

  /**
   * Format scientific notation
   */
  static toScientific(value: number, decimals = 2): string {
    return value.toExponential(decimals);
  }
}

/**
 * Validation utilities
 */
export class ValidationUtils {
  /**
   * Validate that a number is within a specified range
   */
  static isInRange(value: number, min: number, max: number): boolean {
    return value >= min && value <= max;
  }

  /**
   * Validate that a value is positive
   */
  static isPositive(value: number): boolean {
    return value > 0;
  }

  /**
   * Validate that a value is non-negative
   */
  static isNonNegative(value: number): boolean {
    return value >= 0;
  }

  /**
   * Validate material properties
   */
  static validateMaterial(material: Material): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required properties
    if (!material.id || material.id.trim() === '') {
      errors.push('Material ID is required');
    }

    if (!material.name || material.name.trim() === '') {
      errors.push('Material name is required');
    }

    // Thermal properties validation
    if (!this.isPositive(material.thermalConductivity)) {
      errors.push('Thermal conductivity must be positive');
    }

    if (!this.isPositive(material.density)) {
      errors.push('Density must be positive');
    }

    if (!this.isPositive(material.specificHeat)) {
      errors.push('Specific heat must be positive');
    }

    // Optical properties validation
    if (material.solarTransmittance !== undefined) {
      if (!this.isInRange(material.solarTransmittance, 0, 1)) {
        errors.push('Solar transmittance must be between 0 and 1');
      }
    }

    if (material.solarReflectanceFront !== undefined) {
      if (!this.isInRange(material.solarReflectanceFront, 0, 1)) {
        errors.push('Solar reflectance (front) must be between 0 and 1');
      }
    }

    if (material.solarReflectanceBack !== undefined) {
      if (!this.isInRange(material.solarReflectanceBack, 0, 1)) {
        errors.push('Solar reflectance (back) must be between 0 and 1');
      }
    }

    if (material.visibleTransmittance !== undefined) {
      if (!this.isInRange(material.visibleTransmittance, 0, 1)) {
        errors.push('Visible transmittance must be between 0 and 1');
      }
    }

    if (material.emissivityFront !== undefined) {
      if (!this.isInRange(material.emissivityFront, 0, 1)) {
        errors.push('Emissivity (front) must be between 0 and 1');
      }
    }

    if (material.emissivityBack !== undefined) {
      if (!this.isInRange(material.emissivityBack, 0, 1)) {
        errors.push('Emissivity (back) must be between 0 and 1');
      }
    }

    // Consistency checks
    if (material.solarTransmittance !== undefined && 
        material.solarReflectanceFront !== undefined) {
      const sum = material.solarTransmittance + material.solarReflectanceFront;
      if (sum > 1.01) { // Allow small tolerance for rounding
        warnings.push('Solar transmittance + reflectance should not exceed 1.0');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate glazing system
   */
  static validateGlazingSystem(system: GlazingSystem): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic structure validation
    if (!system.layers || system.layers.length === 0) {
      errors.push('Glazing system must have at least one layer');
      return { isValid: false, errors, warnings };
    }

    if (system.layers.length > 1) {
      if (!system.gaps || system.gaps.length !== system.layers.length - 1) {
        errors.push('Number of gas gaps must be one less than number of layers');
      }
    }

    // Validate each layer
    system.layers.forEach((layer, index) => {
      if (!this.isPositive(layer.thickness)) {
        errors.push(`Layer ${index + 1} thickness must be positive`);
      }

      if (layer.thickness < 2) {
        warnings.push(`Layer ${index + 1} thickness (${layer.thickness}mm) is very thin`);
      }

      if (layer.thickness > 25) {
        warnings.push(`Layer ${index + 1} thickness (${layer.thickness}mm) is very thick`);
      }

      // Validate material
      const materialValidation = this.validateMaterial(layer.material);
      if (!materialValidation.isValid) {
        errors.push(`Layer ${index + 1} material: ${materialValidation.errors.join(', ')}`);
      }
      warnings.push(...materialValidation.warnings.map(w => `Layer ${index + 1} material: ${w}`));
    });

    // Validate gas gaps
    if (system.gaps) {
      system.gaps.forEach((gap, index) => {
        if (!this.isPositive(gap.thickness)) {
          errors.push(`Gap ${index + 1} thickness must be positive`);
        }

        if (gap.thickness < 6) {
          warnings.push(`Gap ${index + 1} thickness (${gap.thickness}mm) is below recommended minimum (6mm)`);
        }

        if (gap.thickness > 20) {
          warnings.push(`Gap ${index + 1} thickness (${gap.thickness}mm) may cause convection issues`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

/**
 * Data export utilities
 */
export class ExportUtils {
  /**
   * Convert data to CSV format
   */
  static toCSV(data: Record<string, unknown>[], delimiter = ','): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(delimiter)];

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        if (typeof value === 'string') {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return String(value ?? '');
      });
      csvRows.push(values.join(delimiter));
    }

    return csvRows.join('\n');
  }

  /**
   * Generate timestamp for file names
   */
  static generateTimestamp(): string {
    const now = new Date();
    return now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  }

  /**
   * Generate unique ID
   */
  static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Performance monitoring utilities
 */
export class PerformanceUtils {
  private static timers: Map<string, number> = new Map();

  /**
   * Start a performance timer
   */
  static startTimer(name: string): void {
    this.timers.set(name, performance.now());
  }

  /**
   * Stop a performance timer and return elapsed time
   */
  static stopTimer(name: string): number {
    const startTime = this.timers.get(name);
    if (startTime === undefined) {
      console.warn(`Timer '${name}' was not started`);
      return 0;
    }

    const elapsed = performance.now() - startTime;
    this.timers.delete(name);
    return elapsed;
  }

  /**
   * Measure execution time of a function
   */
  static async measure<T>(name: string, fn: () => T | Promise<T>): Promise<{ result: T; duration: number }> {
    this.startTimer(name);
    const result = await fn();
    const duration = this.stopTimer(name);
    return { result, duration };
  }
}