import { useState, useCallback, useMemo, useEffect } from 'react';
import type { 
  GlazingSystem, 
  EnvironmentalConditions, 
  CalculationResult, 
  CalculationOptions,
  Material,
  Gas,
  Coating,
  ProjectData
} from '../core/types';
import { ISO15099Calculator } from '../core/iso15099/calculator';
import { MaterialDatabase } from '../core/materials/database';
import { ValidationUtils, ExportUtils } from '../utils';

/**
 * Hook for managing glazing calculations
 */
export function useGlazingCalculation() {
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (
    system: GlazingSystem,
    conditions: EnvironmentalConditions,
    options?: Partial<CalculationOptions>
  ) => {
    setIsCalculating(true);
    setError(null);

    try {
      // Run calculation in a timeout to allow UI updates
      const calculationResult = await new Promise<CalculationResult>((resolve) => {
        setTimeout(() => {
          const result = ISO15099Calculator.calculate(system, conditions, options);
          resolve(result);
        }, 0);
      });

      setResult(calculationResult);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Calculation failed';
      setError(errorMessage);
      setResult(null);
    } finally {
      setIsCalculating(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    calculate,
    reset,
    result,
    isCalculating,
    error,
    isValid: result?.validation.isValid ?? false,
    validationErrors: result?.validation.errors ?? [],
    validationWarnings: result?.validation.warnings ?? []
  };
}

/**
 * Hook for managing material database
 */
export function useMaterialDatabase() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [gases, setGases] = useState<Gas[]>([]);
  const [coatings, setCoatings] = useState<Coating[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const db = useMemo(() => MaterialDatabase.getInstance(), []);

  useEffect(() => {
    // Load materials from database
    setMaterials(db.getAllMaterials());
    setGases(db.getAllGases());
    setCoatings(db.getAllCoatings());
    setIsLoading(false);
  }, [db]);

  const addMaterial = useCallback((material: Material) => {
    const validation = ValidationUtils.validateMaterial(material);
    if (!validation.isValid) {
      throw new Error(`Invalid material: ${validation.errors.join(', ')}`);
    }

    db.addMaterial(material);
    setMaterials(db.getAllMaterials());
  }, [db]);

  const removeMaterial = useCallback((materialId: string) => {
    db.removeMaterial(materialId);
    setMaterials(db.getAllMaterials());
  }, [db]);

  const searchMaterials = useCallback((query: string): Material[] => {
    return db.searchMaterials(query);
  }, [db]);

  const getMaterial = useCallback((id: string): Material | undefined => {
    return db.getMaterial(id);
  }, [db]);

  const getGas = useCallback((type: Gas['type']): Gas | undefined => {
    return db.getGas(type);
  }, [db]);

  const getCoating = useCallback((id: string): Coating | undefined => {
    return db.getCoating(id);
  }, [db]);

  return {
    materials,
    gases,
    coatings,
    isLoading,
    addMaterial,
    removeMaterial,
    searchMaterials,
    getMaterial,
    getGas,
    getCoating
  };
}

/**
 * Hook for managing glazing system configuration
 */
export function useGlazingSystem(initialSystem?: GlazingSystem) {
  const [system, setSystem] = useState<GlazingSystem>(
    initialSystem ?? {
      id: ExportUtils.generateId(),
      name: 'New Glazing System',
      layers: [],
      gaps: [],
      width: 1000,
      height: 1500
    }
  );

  const [validation, setValidation] = useState<{ isValid: boolean; errors: string[]; warnings: string[] }>({
    isValid: false,
    errors: [],
    warnings: []
  });

  // Validate system whenever it changes
  useEffect(() => {
    const result = ValidationUtils.validateGlazingSystem(system);
    setValidation(result);
  }, [system]);

  const updateSystem = useCallback((updates: Partial<GlazingSystem>) => {
    setSystem(prev => ({ ...prev, ...updates }));
  }, []);

  const addLayer = useCallback((material: Material, thickness: number, coating?: Coating) => {
    const newLayer = {
      id: ExportUtils.generateId(),
      material,
      thickness,
      coating,
      position: system.layers.length + 1
    };

    setSystem(prev => ({
      ...prev,
      layers: [...prev.layers, newLayer]
    }));
  }, [system.layers.length]);

  const removeLayer = useCallback((layerId: string) => {
    setSystem(prev => {
      const newLayers = prev.layers.filter(layer => layer.id !== layerId);
      // Update positions
      const updatedLayers = newLayers.map((layer, index) => ({
        ...layer,
        position: index + 1
      }));

      // Remove corresponding gap if necessary
      let newGaps = prev.gaps;
      if (newLayers.length < prev.layers.length && prev.gaps.length > 0) {
        newGaps = prev.gaps.slice(0, Math.max(0, newLayers.length - 1));
      }

      return {
        ...prev,
        layers: updatedLayers,
        gaps: newGaps
      };
    });
  }, []);

  const addGap = useCallback((gas: Gas, thickness: number) => {
    if (system.layers.length < 2) {
      throw new Error('At least two layers are required before adding a gap');
    }

    const newGap = {
      id: ExportUtils.generateId(),
      gas,
      thickness,
      pressure: 101325, // Standard atmospheric pressure
      temperature: 20 // Reference temperature
    };

    setSystem(prev => ({
      ...prev,
      gaps: [...prev.gaps, newGap]
    }));
  }, [system.layers.length]);

  const removeGap = useCallback((gapId: string) => {
    setSystem(prev => ({
      ...prev,
      gaps: prev.gaps.filter(gap => gap.id !== gapId)
    }));
  }, []);

  const reset = useCallback(() => {
    setSystem({
      id: ExportUtils.generateId(),
      name: 'New Glazing System',
      layers: [],
      gaps: [],
      width: 1000,
      height: 1500
    });
  }, []);

  return {
    system,
    validation,
    updateSystem,
    addLayer,
    removeLayer,
    addGap,
    removeGap,
    reset,
    isValid: validation.isValid,
    errors: validation.errors,
    warnings: validation.warnings
  };
}

/**
 * Hook for managing environmental conditions
 */
export function useEnvironmentalConditions(initialConditions?: EnvironmentalConditions) {
  const [conditions, setConditions] = useState<EnvironmentalConditions>(
    initialConditions ?? {
      indoorTemperature: 20,
      outdoorTemperature: -10,
      windSpeed: 4,
      solarIrradiance: 500,
      indoorRelativeHumidity: 50,
      outdoorRelativeHumidity: 80
    }
  );

  const updateConditions = useCallback((updates: Partial<EnvironmentalConditions>) => {
    setConditions(prev => ({ ...prev, ...updates }));
  }, []);

  const setPreset = useCallback((preset: 'winter' | 'summer' | 'spring' | 'autumn') => {
    const presets: Record<string, EnvironmentalConditions> = {
      winter: {
        indoorTemperature: 20,
        outdoorTemperature: -10,
        windSpeed: 5,
        solarIrradiance: 300,
        indoorRelativeHumidity: 40,
        outdoorRelativeHumidity: 85
      },
      summer: {
        indoorTemperature: 24,
        outdoorTemperature: 35,
        windSpeed: 2,
        solarIrradiance: 800,
        indoorRelativeHumidity: 50,
        outdoorRelativeHumidity: 60
      },
      spring: {
        indoorTemperature: 20,
        outdoorTemperature: 15,
        windSpeed: 3,
        solarIrradiance: 600,
        indoorRelativeHumidity: 50,
        outdoorRelativeHumidity: 70
      },
      autumn: {
        indoorTemperature: 20,
        outdoorTemperature: 5,
        windSpeed: 4,
        solarIrradiance: 400,
        indoorRelativeHumidity: 45,
        outdoorRelativeHumidity: 75
      }
    };

    setConditions(presets[preset]);
  }, []);

  return {
    conditions,
    updateConditions,
    setPreset
  };
}

/**
 * Hook for managing project data and calculations
 */
export function useProject(initialProject?: ProjectData) {
  const [project, setProject] = useState<ProjectData>(
    initialProject ?? {
      id: ExportUtils.generateId(),
      name: 'New Project',
      description: '',
      systems: [],
      defaultConditions: {
        indoorTemperature: 20,
        outdoorTemperature: -10,
        windSpeed: 4,
        solarIrradiance: 500,
        indoorRelativeHumidity: 50,
        outdoorRelativeHumidity: 80
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: '1.0.0'
    }
  );

  const [calculations, setCalculations] = useState<Map<string, CalculationResult>>(new Map());

  const updateProject = useCallback((updates: Partial<ProjectData>) => {
    setProject(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, []);

  const addSystem = useCallback((system: GlazingSystem) => {
    setProject(prev => ({
      ...prev,
      systems: [...prev.systems, system],
      updatedAt: new Date().toISOString()
    }));
  }, []);

  const removeSystem = useCallback((systemId: string) => {
    setProject(prev => ({
      ...prev,
      systems: prev.systems.filter(system => system.id !== systemId),
      updatedAt: new Date().toISOString()
    }));

    // Remove calculation result
    setCalculations(prev => {
      const newMap = new Map(prev);
      newMap.delete(systemId);
      return newMap;
    });
  }, []);

  const updateSystem = useCallback((systemId: string, updates: Partial<GlazingSystem>) => {
    setProject(prev => ({
      ...prev,
      systems: prev.systems.map(system =>
        system.id === systemId ? { ...system, ...updates } : system
      ),
      updatedAt: new Date().toISOString()
    }));
  }, []);

  const addCalculationResult = useCallback((systemId: string, result: CalculationResult) => {
    setCalculations(prev => new Map(prev).set(systemId, result));
  }, []);

  const getCalculationResult = useCallback((systemId: string): CalculationResult | undefined => {
    return calculations.get(systemId);
  }, [calculations]);

  const exportProject = useCallback(() => {
    return {
      project,
      calculations: Array.from(calculations.entries()).map(([systemId, result]) => ({
        systemId,
        result
      }))
    };
  }, [project, calculations]);

  const importProject = useCallback((data: { project: ProjectData; calculations?: Array<{ systemId: string; result: CalculationResult }> }) => {
    setProject(data.project);
    
    if (data.calculations) {
      const calculationMap = new Map<string, CalculationResult>();
      data.calculations.forEach(({ systemId, result }) => {
        calculationMap.set(systemId, result);
      });
      setCalculations(calculationMap);
    }
  }, []);

  return {
    project,
    calculations: Array.from(calculations.entries()),
    updateProject,
    addSystem,
    removeSystem,
    updateSystem,
    addCalculationResult,
    getCalculationResult,
    exportProject,
    importProject
  };
}

/**
 * Hook for managing calculation options
 */
export function useCalculationOptions(initialOptions?: Partial<CalculationOptions>) {
  const [options, setOptions] = useState<CalculationOptions>({
    maxIterations: 100,
    convergenceTolerance: 0.01,
    relaxationParameter: 0.8,
    includeDeflection: false,
    includeVentilation: false,
    includeNonlinearEffects: true,
    radiationModel: 'detailed',
    convectionModel: 'iso15099',
    ...initialOptions
  });

  const updateOptions = useCallback((updates: Partial<CalculationOptions>) => {
    setOptions(prev => ({ ...prev, ...updates }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setOptions({
      maxIterations: 100,
      convergenceTolerance: 0.01,
      relaxationParameter: 0.8,
      includeDeflection: false,
      includeVentilation: false,
      includeNonlinearEffects: true,
      radiationModel: 'detailed',
      convectionModel: 'iso15099'
    });
  }, []);

  return {
    options,
    updateOptions,
    resetToDefaults
  };
}