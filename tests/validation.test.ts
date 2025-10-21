import { describe, it, expect } from 'vitest';
import { ValidationUtils } from '@/utils';
import type { Material, GlazingSystem } from '@/core/types';

describe('ValidationUtils', () => {
  const mockMaterial: Material = {
    id: 'test-material',
    name: 'Test Glass',
    type: 'glass',
    thermalConductivity: 1.0,
    density: 2500,
    specificHeat: 750,
    solarTransmittance: 0.85,
    solarReflectanceFront: 0.08,
    solarReflectanceBack: 0.08,
    emissivityFront: 0.84,
    emissivityBack: 0.84,
  };

  describe('validateMaterial', () => {
    it('should validate a correct material', () => {
      const result = ValidationUtils.validateMaterial(mockMaterial);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject material with missing ID', () => {
      const invalidMaterial = { ...mockMaterial, id: '' };
      const result = ValidationUtils.validateMaterial(invalidMaterial);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Material ID is required');
    });

    it('should reject material with invalid thermal conductivity', () => {
      const invalidMaterial = { ...mockMaterial, thermalConductivity: -1 };
      const result = ValidationUtils.validateMaterial(invalidMaterial);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Thermal conductivity must be positive');
    });

    it('should reject material with invalid optical properties', () => {
      const invalidMaterial = { ...mockMaterial, solarTransmittance: 1.5 };
      const result = ValidationUtils.validateMaterial(invalidMaterial);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Solar transmittance must be between 0 and 1');
    });
  });

  describe('validateGlazingSystem', () => {
    const mockSystem: GlazingSystem = {
      id: 'test-system',
      name: 'Test System',
      width: 1000,
      height: 1500,
      layers: [
        {
          id: 'layer1',
          position: 1,
          thickness: 4,
          material: mockMaterial,
        }
      ],
      gaps: [],
    };

    it('should validate a correct single glazing system', () => {
      const result = ValidationUtils.validateGlazingSystem(mockSystem);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject system with no layers', () => {
      const invalidSystem = { ...mockSystem, layers: [] };
      const result = ValidationUtils.validateGlazingSystem(invalidSystem);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Glazing system must have at least one layer');
    });

    it('should warn about very thin layers', () => {
      const thinLayerSystem = {
        ...mockSystem,
        layers: [{ ...mockSystem.layers[0], thickness: 1 }]
      };
      const result = ValidationUtils.validateGlazingSystem(thinLayerSystem);
      expect(result.warnings.some(w => w.includes('very thin'))).toBe(true);
    });
  });

  describe('utility validation methods', () => {
    it('should correctly validate ranges', () => {
      expect(ValidationUtils.isInRange(0.5, 0, 1)).toBe(true);
      expect(ValidationUtils.isInRange(1.5, 0, 1)).toBe(false);
      expect(ValidationUtils.isInRange(-0.5, 0, 1)).toBe(false);
    });

    it('should correctly validate positive numbers', () => {
      expect(ValidationUtils.isPositive(1)).toBe(true);
      expect(ValidationUtils.isPositive(0)).toBe(false);
      expect(ValidationUtils.isPositive(-1)).toBe(false);
    });

    it('should correctly validate non-negative numbers', () => {
      expect(ValidationUtils.isNonNegative(1)).toBe(true);
      expect(ValidationUtils.isNonNegative(0)).toBe(true);
      expect(ValidationUtils.isNonNegative(-1)).toBe(false);
    });
  });
});