import type { 
  GlazingSystem, 
  EnvironmentalConditions, 
  CalculationOptions, 
  ThermalResults
} from '../types';
import { HeatTransferCalculator } from './heat-transfer';
import { SpectralRadiationCalculator } from './spectral-radiation';

/**
 * Advanced iterative solver for glazing system thermal analysis
 * Based on Windows-CalcEngine NonLinearSolver and HeatFlowBalance patterns
 */
export class ThermalSolver {
  private readonly system: GlazingSystem;
  private readonly conditions: EnvironmentalConditions;
  private readonly options: CalculationOptions;
  
  // Solver state
  private surfaceTemperatures: number[] = [];
  private radiosities: number[] = [];
  
  // Convergence tracking
  private iterations = 0;
  private tolerance = 0;
  private bestSolution: number[] = [];
  private bestTolerance = Infinity;

  constructor(
    system: GlazingSystem,
    conditions: EnvironmentalConditions,
    options: CalculationOptions
  ) {
    this.system = system;
    this.conditions = conditions;
    this.options = options;
    
    this.initializeSolution();
  }

  /**
   * Main solver entry point
   */
  public solve(): ThermalResults {
    this.iterations = 0;
    this.tolerance = Infinity;
    this.bestTolerance = Infinity;

    // Initialize with reasonable guess
    this.initializeSolution();

    // Main iteration loop
    while (this.shouldContinue()) {
      const newSolution = this.performIteration();
      const achievedTolerance = this.calculateTolerance(newSolution);
      
      this.updateSolution(newSolution, achievedTolerance);
      this.iterations++;

      // Reset with relaxed parameters if not converging
      if (this.iterations > this.options.maxIterations / 2 && achievedTolerance > this.options.convergenceTolerance) {
        this.resetWithRelaxation();
      }
    }

    // Use best solution found
    this.surfaceTemperatures = [...this.bestSolution];
    
    return this.calculateFinalResults();
  }

  /**
   * Initialize surface temperatures with educated guess
   */
  private initializeSolution(): void {
    const numSurfaces = this.system.layers.length * 2;
    this.surfaceTemperatures = new Array(numSurfaces);
    this.radiosities = new Array(numSurfaces);
    
    // Linear temperature distribution as initial guess
    const deltaT = this.conditions.outdoorTemperature - this.conditions.indoorTemperature;
    
    for (let i = 0; i < numSurfaces; i++) {
      const ratio = i / (numSurfaces - 1);
      this.surfaceTemperatures[i] = this.conditions.outdoorTemperature - deltaT * ratio;
      
      // Initialize radiosities
      const tempK = this.surfaceTemperatures[i] + 273.15;
      this.radiosities[i] = 5.670374419e-8 * 0.84 * Math.pow(tempK, 4); // σ * ε * T^4
    }

    this.bestSolution = [...this.surfaceTemperatures];
  }

  /**
   * Perform one iteration of the heat balance solution
   */
  private performIteration(): number[] {
    const newTemperatures = [...this.surfaceTemperatures];

    // Build and solve heat balance equations
    const { matrixA, vectorB } = this.buildHeatBalanceMatrix();
    const solution = this.solveLinearSystem(matrixA, vectorB);
    
    // Extract temperatures from solution vector
    // Solution contains [Tf1, Jf1, Jb1, Tb1, Tf2, Jf2, Jb2, Tb2, ...]
    for (let i = 0; i < this.system.layers.length; i++) {
      newTemperatures[i * 2] = solution[i * 4]; // Front surface
      newTemperatures[i * 2 + 1] = solution[i * 4 + 3]; // Back surface
      
      // Update radiosities
      this.radiosities[i * 2] = solution[i * 4 + 1]; // Front radiosity
      this.radiosities[i * 2 + 1] = solution[i * 4 + 2]; // Back radiosity
    }

    return newTemperatures;
  }

  /**
   * Build heat balance matrix following Windows-CalcEngine approach
   */
  private buildHeatBalanceMatrix(): { matrixA: number[][]; vectorB: number[] } {
    const numLayers = this.system.layers.length;
    const matrixSize = numLayers * 4; // 4 variables per layer: Tf, Jf, Jb, Tb
    
    const matrixA: number[][] = Array(matrixSize).fill(null).map(() => Array(matrixSize).fill(0));
    const vectorB: number[] = Array(matrixSize).fill(0);

    // Build equations for each layer
    for (let layerIndex = 0; layerIndex < numLayers; layerIndex++) {
      this.buildLayerEquations(matrixA, vectorB, layerIndex);
    }

    return { matrixA, vectorB };
  }

  /**
   * Build heat balance equations for a single layer
   */
  private buildLayerEquations(
    matrixA: number[][],
    vectorB: number[],
    layerIndex: number
  ): void {
    const layer = this.system.layers[layerIndex];
    const rowOffset = layerIndex * 4;
    const colOffset = layerIndex * 4;

    // Layer thermal properties
    const thickness = layer.thickness / 1000; // Convert mm to m
    const conductivity = layer.material.thermalConductivity;
    const hglass = conductivity / thickness;

    // Surface emissivities
    const emissivityFront = layer.material.emissivityFront || 0.84;
    const emissivityBack = layer.material.emissivityBack || 0.84;

    // Heat transfer coefficients to adjacent layers/environments
    const hPrev = this.getAdjacentHeatTransferCoefficient(layerIndex - 1, layerIndex);
    const hNext = this.getAdjacentHeatTransferCoefficient(layerIndex, layerIndex + 1);

    // Solar gain for this layer
    const solarGain = this.calculateLayerSolarGain(layer);

    // Front surface energy balance equation
    // Row: 4*layerIndex + 0
    this.buildSurfaceEnergyBalance(
      matrixA, vectorB, rowOffset, colOffset,
      hPrev, hglass, emissivityFront, solarGain, true, layerIndex
    );

    // Front surface radiosity equation
    // Row: 4*layerIndex + 1
    this.buildRadiosityEquation(
      matrixA, vectorB, rowOffset + 1, colOffset,
      emissivityFront, true
    );

    // Back surface radiosity equation  
    // Row: 4*layerIndex + 2
    this.buildRadiosityEquation(
      matrixA, vectorB, rowOffset + 2, colOffset,
      emissivityBack, false
    );

    // Back surface energy balance equation
    // Row: 4*layerIndex + 3
    this.buildSurfaceEnergyBalance(
      matrixA, vectorB, rowOffset + 3, colOffset,
      hglass, hNext, emissivityBack, 0, false, layerIndex
    );
  }

  /**
   * Build energy balance equation for a surface
   */
  private buildSurfaceEnergyBalance(
    matrixA: number[][],
    vectorB: number[],
    row: number,
    colOffset: number,
    hLeft: number,
    hRight: number,
    emissivity: number,
    solarGain: number,
    isFrontSurface: boolean,
    layerIndex: number
  ): void {
    if (isFrontSurface) {
      // Front surface: hPrev * (Tprev - Tf) + hglass * (Tb - Tf) = Jf - σ*ε*Tf^4 + solar
      
      // Temperature coefficients
      matrixA[row][colOffset] = -(hLeft + hRight); // Tf coefficient
      matrixA[row][colOffset + 3] = hRight; // Tb coefficient
      
      // Radiosity coefficient
      matrixA[row][colOffset + 1] = 1; // Jf coefficient
      
      // Right hand side
      vectorB[row] = solarGain + this.getAdjacentTemperatureContribution(layerIndex - 1, hLeft);
      
      // Add radiative terms (linearized)
      const tempK = this.surfaceTemperatures[layerIndex * 2] + 273.15;
      const radiativeCoeff = 4 * 5.670374419e-8 * emissivity * Math.pow(tempK, 3);
      matrixA[row][colOffset] -= radiativeCoeff;
      vectorB[row] += 3 * radiativeCoeff * this.surfaceTemperatures[layerIndex * 2];
      
    } else {
      // Back surface: hglass * (Tf - Tb) + hNext * (Tnext - Tb) = Jb - σ*ε*Tb^4
      
      // Temperature coefficients  
      matrixA[row][colOffset] = hLeft; // Tf coefficient
      matrixA[row][colOffset + 3] = -(hLeft + hRight); // Tb coefficient
      
      // Radiosity coefficient
      matrixA[row][colOffset + 2] = 1; // Jb coefficient
      
      // Right hand side
      vectorB[row] = this.getAdjacentTemperatureContribution(layerIndex + 1, hRight);
      
      // Add radiative terms (linearized)
      const tempK = this.surfaceTemperatures[layerIndex * 2 + 1] + 273.15;
      const radiativeCoeff = 4 * 5.670374419e-8 * emissivity * Math.pow(tempK, 3);
      matrixA[row][colOffset + 3] -= radiativeCoeff;
      vectorB[row] += 3 * radiativeCoeff * this.surfaceTemperatures[layerIndex * 2 + 1];
    }
  }

  /**
   * Build radiosity equation: J = ε*σ*T^4 + ρ*Jincident
   */
  private buildRadiosityEquation(
    matrixA: number[][],
    vectorB: number[],
    row: number,
    colOffset: number,
    emissivity: number,
    isFrontSurface: boolean
  ): void {
    const reflectance = 1 - emissivity;
    
    if (isFrontSurface) {
      // Jf = ε*σ*Tf^4 + ρ*Jincident_f
      matrixA[row][colOffset + 1] = 1; // Jf coefficient
      
      // Temperature contribution (linearized)
      const layerIndex = Math.floor((row - 1) / 4);
      const tempK = this.surfaceTemperatures[layerIndex * 2] + 273.15;
      const emissiveCoeff = 4 * 5.670374419e-8 * emissivity * Math.pow(tempK, 3);
      matrixA[row][colOffset] = -emissiveCoeff; // Tf coefficient
      vectorB[row] = 3 * emissiveCoeff * this.surfaceTemperatures[layerIndex * 2];
      
      // Add reflected component from opposing surfaces
      vectorB[row] += reflectance * this.getIncidentRadiation(layerIndex, true);
      
    } else {
      // Jb = ε*σ*Tb^4 + ρ*Jincident_b  
      matrixA[row][colOffset + 2] = 1; // Jb coefficient
      
      // Temperature contribution (linearized)
      const layerIndex = Math.floor((row - 2) / 4);
      const tempK = this.surfaceTemperatures[layerIndex * 2 + 1] + 273.15;
      const emissiveCoeff = 4 * 5.670374419e-8 * emissivity * Math.pow(tempK, 3);
      matrixA[row][colOffset + 3] = -emissiveCoeff; // Tb coefficient
      vectorB[row] = 3 * emissiveCoeff * this.surfaceTemperatures[layerIndex * 2 + 1];
      
      // Add reflected component from opposing surfaces
      vectorB[row] += reflectance * this.getIncidentRadiation(layerIndex, false);
    }
  }

  /**
   * Get heat transfer coefficient to adjacent layer or environment
   */
  private getAdjacentHeatTransferCoefficient(fromLayer: number, toLayer: number): number {
    // Handle boundary conditions (environment)
    if (fromLayer < 0) {
      // Exterior environment
      return HeatTransferCalculator.calculateSurfaceCoefficients(
        this.conditions,
        this.surfaceTemperatures[0] || this.conditions.outdoorTemperature,
        true,
        this.system.layers[0]?.material.emissivityFront || 0.84
      ).combined;
    }
    
    if (toLayer >= this.system.layers.length) {
      // Interior environment
      const lastSurfaceIndex = this.surfaceTemperatures.length - 1;
      return HeatTransferCalculator.calculateSurfaceCoefficients(
        this.conditions,
        this.surfaceTemperatures[lastSurfaceIndex] || this.conditions.indoorTemperature,
        false,
        this.system.layers[this.system.layers.length - 1]?.material.emissivityBack || 0.84
      ).combined;
    }

    // Gas gap between layers
    const gapIndex = Math.min(fromLayer, toLayer);
    if (gapIndex >= 0 && gapIndex < this.system.gaps.length) {
      const gap = this.system.gaps[gapIndex];
      const hotTemp = Math.max(
        this.surfaceTemperatures[fromLayer * 2 + 1] || 20,
        this.surfaceTemperatures[toLayer * 2] || 20
      );
      const coldTemp = Math.min(
        this.surfaceTemperatures[fromLayer * 2 + 1] || 20,
        this.surfaceTemperatures[toLayer * 2] || 20
      );

      return HeatTransferCalculator.calculateGapHeatTransferCoefficient(
        gap, hotTemp, coldTemp
      );
    }

    return 1.0; // Fallback
  }

  /**
   * Get temperature contribution from adjacent layer or environment
   */
  private getAdjacentTemperatureContribution(layerIndex: number, coefficient: number): number {
    if (layerIndex < 0) {
      // Exterior environment
      return coefficient * this.conditions.outdoorTemperature;
    }
    
    if (layerIndex >= this.system.layers.length) {
      // Interior environment
      return coefficient * this.conditions.indoorTemperature;
    }

    // Adjacent layer - this will be handled by the temperature variables in the matrix
    return 0;
  }

  /**
   * Calculate incident radiation on a surface
   */
  private getIncidentRadiation(layerIndex: number, isFrontSurface: boolean): number {
    // Simplified - incident radiation from adjacent surfaces
    if (isFrontSurface && layerIndex > 0) {
      // Radiation from previous layer's back surface
      return this.radiosities[(layerIndex - 1) * 2 + 1] || 0;
    } else if (!isFrontSurface && layerIndex < this.system.layers.length - 1) {
      // Radiation from next layer's front surface
      return this.radiosities[(layerIndex + 1) * 2] || 0;
    }

    return 0;
  }

  /**
   * Calculate solar gain for a layer
   */
  private calculateLayerSolarGain(layer: GlazingSystem['layers'][0]): number {
    const solarTransmittance = layer.material.solarTransmittance || 0;
    const solarReflectance = layer.material.solarReflectanceFront || 0;
    const solarAbsorptance = 1 - solarTransmittance - solarReflectance;
    
    return solarAbsorptance * this.conditions.solarIrradiance;
  }

  /**
   * Solve linear system Ax = b using Gaussian elimination
   */
  private solveLinearSystem(A: number[][], b: number[]): number[] {
    const n = b.length;
    const augmented = A.map((row, i) => [...row, b[i]]);

    // Forward elimination
    for (let i = 0; i < n; i++) {
      // Find pivot
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k;
        }
      }

      // Swap rows
      [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];

      // Make diagonal 1
      const pivot = augmented[i][i];
      if (Math.abs(pivot) < 1e-10) continue; // Skip if pivot is too small
      
      for (let j = i; j <= n; j++) {
        augmented[i][j] /= pivot;
      }

      // Eliminate column
      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = augmented[k][i];
          for (let j = i; j <= n; j++) {
            augmented[k][j] -= factor * augmented[i][j];
          }
        }
      }
    }

    // Extract solution
    return augmented.map(row => row[n]);
  }

  /**
   * Calculate convergence tolerance
   */
  private calculateTolerance(newSolution: number[]): number {
    let maxChange = 0;
    for (let i = 0; i < newSolution.length; i++) {
      const change = Math.abs(newSolution[i] - this.surfaceTemperatures[i]);
      maxChange = Math.max(maxChange, change);
    }
    return maxChange;
  }

  /**
   * Update solution with relaxation
   */
  private updateSolution(newSolution: number[], achievedTolerance: number): void {
    // Apply relaxation
    for (let i = 0; i < this.surfaceTemperatures.length; i++) {
      this.surfaceTemperatures[i] = this.surfaceTemperatures[i] + 
        this.options.relaxationParameter * (newSolution[i] - this.surfaceTemperatures[i]);
    }

    // Track best solution
    if (achievedTolerance < this.bestTolerance) {
      this.bestTolerance = achievedTolerance;
      this.bestSolution = [...this.surfaceTemperatures];
    }

    this.tolerance = achievedTolerance;
  }

  /**
   * Check if solver should continue iterating
   */
  private shouldContinue(): boolean {
    return this.iterations < this.options.maxIterations && 
           this.tolerance > this.options.convergenceTolerance;
  }

  /**
   * Reset solver with more relaxed parameters if convergence is poor
   */
  private resetWithRelaxation(): void {
    // Reduce relaxation parameter
    this.options.relaxationParameter *= 0.8;
    
    // Reset to best solution found so far
    this.surfaceTemperatures = [...this.bestSolution];
  }

  /**
   * Calculate final thermal performance results
   */
  private calculateFinalResults(): ThermalResults {
    // Calculate overall U-value
    const deltaT = this.conditions.outdoorTemperature - this.conditions.indoorTemperature;
    const totalHeatFlow = this.calculateTotalHeatFlow();
    const uValue = Math.abs(deltaT) > 0.1 ? totalHeatFlow / deltaT : 0;

    // Calculate g-value (SHGC)
    const gValue = this.calculateSolarHeatGainCoefficient();

    // Calculate light transmittance
    const ltValue = this.calculateLightTransmittance();

    // Calculate heat flow rates through each layer
    const heatFlowRates = this.calculateLayerHeatFlows();
    const radiativeFlows = this.calculateRadiativeHeatFlows();
    const convectiveFlows = this.calculateConvectiveHeatFlows();

    // Calculate center-of-glass layer temperatures
    const layerTemperatures = this.calculateLayerCenterTemperatures();

    return {
      uValue,
      gValue,
      shgc: gValue,
      ltValue,
      surfaceTemperatures: [...this.surfaceTemperatures],
      layerTemperatures,
      heatFlowRates,
      radiativeHeatFlowRates: radiativeFlows,
      convectiveHeatFlowRates: convectiveFlows,
      condensationRisk: this.assessCondensationRisk(),
      condensationTemperature: this.calculateDewPoint(),
      thermalStress: this.calculateThermalStress(),
      solarGain: gValue * this.conditions.solarIrradiance,
      conductiveGain: uValue * deltaT,
      totalHeatGain: gValue * this.conditions.solarIrradiance + uValue * deltaT
    };
  }

  // Helper methods for final calculations
  private calculateTotalHeatFlow(): number {
    // Calculate heat flow from exterior surface
    const exteriorCoeffs = HeatTransferCalculator.calculateSurfaceCoefficients(
      this.conditions,
      this.surfaceTemperatures[0],
      true
    );
    
    return exteriorCoeffs.combined * (this.conditions.outdoorTemperature - this.surfaceTemperatures[0]);
  }

  private calculateSolarHeatGainCoefficient(): number {
    // Use spectral radiation calculator for accurate g-value
    const materials = this.system.layers.map(layer => layer.material);
    const spectralResults = SpectralRadiationCalculator.calculateSpectralGValue(
      materials,
      this.calculateLayerCenterTemperatures(),
      this.conditions.indoorTemperature
    );

    return spectralResults.gValue;
  }

  private calculateLightTransmittance(): number {
    // Use spectral radiation calculator for accurate visible transmittance
    const materials = this.system.layers.map(layer => layer.material);
    const spectralData = SpectralRadiationCalculator.calculateSpectralSolarTransmittance(materials);
    const integratedProps = SpectralRadiationCalculator.calculateIntegratedSolarProperties(spectralData);
    
    return integratedProps.visibleTransmittance;
  }

  private calculateLayerHeatFlows(): number[] {
    const flows: number[] = [];
    
    for (let i = 0; i < this.system.layers.length; i++) {
      const layer = this.system.layers[i];
      const thickness = layer.thickness / 1000; // mm to m
      const conductivity = layer.material.thermalConductivity;
      
      const frontTemp = this.surfaceTemperatures[i * 2];
      const backTemp = this.surfaceTemperatures[i * 2 + 1];
      
      const heatFlow = conductivity * (frontTemp - backTemp) / thickness;
      flows.push(heatFlow);
    }
    
    return flows;
  }

  private calculateRadiativeHeatFlows(): number[] {
    // Simplified - calculate radiative component of heat transfer
    return this.system.layers.map(() => 0); // Placeholder
  }

  private calculateConvectiveHeatFlows(): number[] {
    // Simplified - calculate convective component of heat transfer
    return this.system.layers.map(() => 0); // Placeholder
  }

  private calculateLayerCenterTemperatures(): number[] {
    const centerTemps: number[] = [];
    
    for (let i = 0; i < this.system.layers.length; i++) {
      const frontTemp = this.surfaceTemperatures[i * 2];
      const backTemp = this.surfaceTemperatures[i * 2 + 1];
      centerTemps.push((frontTemp + backTemp) / 2);
    }
    
    return centerTemps;
  }

  private assessCondensationRisk(): boolean {
    const minSurfaceTemp = Math.min(...this.surfaceTemperatures);
    const dewPoint = this.calculateDewPoint();
    return minSurfaceTemp < dewPoint;
  }

  private calculateDewPoint(): number {
    // Simplified Magnus formula
    const rh = this.conditions.indoorRelativeHumidity || 50;
    const t = this.conditions.indoorTemperature;
    const a = 17.27;
    const b = 237.7;
    const alpha = ((a * t) / (b + t)) + Math.log(rh / 100);
    return (b * alpha) / (a - alpha);
  }

  private calculateThermalStress(): number[] {
    // Simplified thermal stress calculation
    return this.system.layers.map(() => 0); // Placeholder
  }
}