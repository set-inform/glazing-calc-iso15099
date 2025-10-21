import { describe, it, expect } from 'vitest';
import { ISO15099Calculator } from '@/core/iso15099/calculator';
import type { GlazingSystem, EnvironmentalConditions } from '@/core/types';

describe('ISO15099Calculator', () => {
  const mockGlazingSystem: GlazingSystem = {
    id: 'test-system',
    name: 'Test Double Glazing',
    width: 1000,
    height: 1500,
    layers: [
      {
        id: 'layer1',
        position: 1,
        thickness: 4,
        material: {
          id: 'clear-4mm',
          name: 'Clear Glass 4mm',
          type: 'glass',
          thermalConductivity: 1.0,
          density: 2500,
          specificHeat: 750,
          solarTransmittance: 0.85,
          emissivityFront: 0.84,
          emissivityBack: 0.84,
        }
      },
      {
        id: 'layer2',
        position: 2,
        thickness: 4,
        material: {
          id: 'clear-4mm',
          name: 'Clear Glass 4mm',
          type: 'glass',
          thermalConductivity: 1.0,
          density: 2500,
          specificHeat: 750,
          solarTransmittance: 0.85,
          emissivityFront: 0.84,
          emissivityBack: 0.84,
        }
      }
    ],
    gaps: [
      {
        id: 'gap1',
        thickness: 12,
        pressure: 101325,
        temperature: 20,
        gas: {
          type: 'air',
          name: 'Air',
          thermalConductivity: 0.024,
          viscosity: 1.8e-5,
          density: 1.225,
          specificHeat: 1005,
        }
      }
    ]
  };

  const mockEnvironmentalConditions: EnvironmentalConditions = {
    indoorTemperature: 20,
    outdoorTemperature: -10,
    windSpeed: 4,
    solarIrradiance: 500,
    indoorRelativeHumidity: 50,
    outdoorRelativeHumidity: 80,
  };

  it('should calculate basic thermal performance', () => {
    const result = ISO15099Calculator.calculate(
      mockGlazingSystem,
      mockEnvironmentalConditions
    );

    expect(result).toBeDefined();
    expect(result.validation.isValid).toBe(true);
    expect(result.results.uValue).toBeGreaterThan(0);
    expect(result.results.gValue).toBeGreaterThan(0);
    expect(result.results.gValue).toBeLessThanOrEqual(1);
    expect(result.results.surfaceTemperatures).toHaveLength(4); // 2 layers × 2 surfaces
  });

  it('should validate invalid glazing system', () => {
    const invalidSystem: GlazingSystem = {
      ...mockGlazingSystem,
      layers: [] // No layers
    };

    const result = ISO15099Calculator.calculate(
      invalidSystem,
      mockEnvironmentalConditions
    );

    expect(result.validation.isValid).toBe(false);
    expect(result.validation.errors).toContain('Glazing system must have at least one layer');
  });

  it('should handle single glazing calculation', () => {
    const singleGlazing: GlazingSystem = {
      ...mockGlazingSystem,
      layers: [mockGlazingSystem.layers[0]],
      gaps: []
    };

    const result = ISO15099Calculator.calculate(
      singleGlazing,
      mockEnvironmentalConditions
    );

    expect(result.validation.isValid).toBe(true);
    expect(result.results.surfaceTemperatures).toHaveLength(2); // 1 layer × 2 surfaces
  });

  it('should calculate different results for different conditions', () => {
    const winterConditions: EnvironmentalConditions = {
      ...mockEnvironmentalConditions,
      outdoorTemperature: -20,
      windSpeed: 6,
    };

    const summerConditions: EnvironmentalConditions = {
      ...mockEnvironmentalConditions,
      outdoorTemperature: 35,
      solarIrradiance: 800,
    };

    const winterResult = ISO15099Calculator.calculate(
      mockGlazingSystem,
      winterConditions
    );

    const summerResult = ISO15099Calculator.calculate(
      mockGlazingSystem,
      summerConditions
    );

    expect(winterResult.results.uValue).toBeGreaterThan(0);
    expect(summerResult.results.uValue).toBeGreaterThan(0);
    
    // Different conditions should produce different results
    expect(winterResult.results.totalHeatGain).not.toBe(summerResult.results.totalHeatGain);
  });

  it('should complete calculation within reasonable time', () => {
    const start = performance.now();
    
    ISO15099Calculator.calculate(
      mockGlazingSystem,
      mockEnvironmentalConditions
    );
    
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(1000); // Should complete within 1 second
  });
});