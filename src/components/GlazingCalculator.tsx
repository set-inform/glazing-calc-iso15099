import React, { useState, useEffect, useCallback } from 'react';
import { Calculator, Layers, Thermometer, Eye, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Input } from './ui/Input';
import { LayerBuilder } from '../core/utils/layer-builder';
import { GlazingSystemDatabase } from '../core/materials/glazing-system-database';
import { ISO15099Calculator } from '../core/iso15099/index';
import type { GlazingSystem, EnvironmentalConditions } from '../core/types/index';

interface CalculationResults {
  uValue: number;
  gValue: number;
  ltValue: number;
  surfaceTemperatures: number[];
  condensationRisk: boolean;
  totalHeatGain: number;
  systemName: string;
  layerCount: number;
  gapCount: number;
  calculationTime: number;
}

export const GlazingCalculator: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('double-clear-air');
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(1800);
  const [selectedFrame, setSelectedFrame] = useState('vinyl-standard');
  const [selectedShading, setSelectedShading] = useState('');
  const [results, setResults] = useState<CalculationResults | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string>('');

  const systemsDB = GlazingSystemDatabase.getInstance();
  const templates = systemsDB.getGlazingSystems();
  
  const frameOptions = [
    { value: '', label: 'No Frame' },
    { value: 'vinyl-standard', label: 'Vinyl Standard' },
    { value: 'vinyl-premium', label: 'Vinyl Premium' },
    { value: 'aluminum-standard', label: 'Aluminum Standard' },
    { value: 'aluminum-thermal', label: 'Aluminum Thermal Break' },
    { value: 'wood-standard', label: 'Wood Standard' },
    { value: 'fiberglass-premium', label: 'Fiberglass Premium' }
  ];

  const shadingOptions = [
    { value: '', label: 'No Shading' },
    { value: 'venetian-aluminum-interior', label: 'Venetian Blinds (Interior)' },
    { value: 'venetian-aluminum-exterior', label: 'Venetian Blinds (Exterior)' },
    { value: 'roller-fabric-interior', label: 'Roller Shade (Interior)' },
    { value: 'pleated-fabric-interior', label: 'Pleated Shade (Interior)' },
    { value: 'cellular-honeycomb-interior', label: 'Cellular Shade (Interior)' }
  ];

  const performCalculation = useCallback(async () => {
    setIsCalculating(true);
    setError('');
    
    try {
      let builder = LayerBuilder.fromTemplate(selectedTemplate)
        .setDimensions(width, height);
      
      if (selectedFrame) {
        builder = builder.setFrame(selectedFrame);
      }
      
      if (selectedShading) {
        builder = builder.addShading(selectedShading, 'interior');
      }
      
      const system = builder.build();
      
      if (!system) {
        throw new Error('Failed to build glazing system. Please check your configuration.');
      }
      
      // Define standard environmental conditions for calculation
      const environmentalConditions: EnvironmentalConditions = {
        outdoorTemperature: -10, // °C - Winter conditions
        indoorTemperature: 20,   // °C
        windSpeed: 5.5,          // m/s
        solarIrradiance: 300,    // W/m² - Winter sun
        indoorRelativeHumidity: 50,    // %
        outdoorRelativeHumidity: 80    // %
      };
      
      // Perform ISO 15099 calculation
      const calculationResult = ISO15099Calculator.calculate(system, environmentalConditions);
      
      if (!calculationResult.validation.isValid) {
        throw new Error(`Calculation failed: ${calculationResult.validation.errors.join(', ')}`);
      }
      
      const { results } = calculationResult;
      
      setResults({
        uValue: results.uValue,
        gValue: results.gValue,
        ltValue: results.ltValue,
        surfaceTemperatures: results.surfaceTemperatures,
        condensationRisk: results.condensationRisk,
        totalHeatGain: results.totalHeatGain,
        systemName: system.name || 'Custom System',
        layerCount: system.layers.length,
        gapCount: system.gaps.length,
        calculationTime: calculationResult.calculationTime
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsCalculating(false);
    }
  }, [selectedTemplate, width, height, selectedFrame, selectedShading]);

  // Auto-calculate when inputs change
  useEffect(() => {
    performCalculation();
  }, [performCalculation]);

  const formatNumber = (value: number, decimals: number = 2) => {
    return value.toFixed(decimals);
  };

  const getPerformanceRating = (uValue: number) => {
    if (uValue <= 1.5) return { rating: 'Excellent', color: 'text-green-600', bg: 'bg-green-50' };
    if (uValue <= 2.0) return { rating: 'Very Good', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (uValue <= 2.5) return { rating: 'Good', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    if (uValue <= 3.0) return { rating: 'Fair', color: 'text-orange-600', bg: 'bg-orange-50' };
    return { rating: 'Poor', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const selectedTemplateInfo = templates.find(t => t.id === selectedTemplate);
  const performance = results ? getPerformanceRating(results.uValue) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Calculator className="w-10 h-10 text-primary-600" />
            <h1 className="text-4xl font-bold gradient-text">
              ISO 15099 Glazing Calculator
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Calculate thermal and optical performance of glazing systems according to ISO 15099 standards
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Configuration Panel */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  System Configuration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Glazing Template
                    </label>
                    <select
                      value={selectedTemplate}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {templates.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                    {selectedTemplateInfo && (
                      <p className="text-sm text-gray-500 mt-1">
                        {selectedTemplateInfo.description}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Width (mm)"
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      min="100"
                      max="10000"
                    />
                    <Input
                      label="Height (mm)"
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      min="100"
                      max="10000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frame Type
                    </label>
                    <select
                      value={selectedFrame}
                      onChange={(e) => setSelectedFrame(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {frameOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Shading Device
                    </label>
                    <select
                      value={selectedShading}
                      onChange={(e) => setSelectedShading(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {shadingOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Information */}
            {results && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="w-5 h-5" />
                    System Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">System Name:</span>
                      <span className="font-medium">{results.systemName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Glass Layers:</span>
                      <span className="font-medium">{results.layerCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Gas Gaps:</span>
                      <span className="font-medium">{results.gapCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Dimensions:</span>
                      <span className="font-medium">{width} × {height} mm</span>
                    </div>
                    {performance && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Rating:</span>
                        <span className={`px-2 py-1 rounded-full text-sm font-medium ${performance.bg} ${performance.color}`}>
                          {performance.rating}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2">
            {error && (
              <Card className="mb-6 border-red-200 bg-red-50">
                <CardContent>
                  <div className="flex items-center gap-2 text-red-600">
                    <Info className="w-5 h-5" />
                    <span className="font-medium">Error: {error}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {isCalculating ? (
              <Card>
                <CardContent>
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    <span className="ml-3 text-lg">Calculating...</span>
                  </div>
                </CardContent>
              </Card>
            ) : results ? (
              <div className="space-y-6">
                {/* Thermal Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Thermometer className="w-5 h-5" />
                      Thermal Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                        <div className="text-3xl font-bold text-blue-600 mb-2">
                          {formatNumber(results.uValue)}
                        </div>
                        <div className="text-sm text-gray-600 mb-1">U-Value</div>
                        <div className="text-xs text-gray-500">W/m²·K</div>
                        <div className="mt-3 text-xs text-gray-600">
                          Lower is better for energy efficiency
                        </div>
                      </div>
                      <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                        <div className="text-3xl font-bold text-green-600 mb-2">
                          {formatNumber(1 / results.uValue)}
                        </div>
                        <div className="text-sm text-gray-600 mb-1">R-Value</div>
                        <div className="text-xs text-gray-500">m²·K/W</div>
                        <div className="mt-3 text-xs text-gray-600">
                          Higher is better for insulation
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Optical Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="w-5 h-5" />
                      Optical Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl">
                        <div className="text-2xl font-bold text-orange-600 mb-2">
                          {formatNumber(results.gValue, 3)}
                        </div>
                        <div className="text-sm text-gray-600 mb-1">G-Value</div>
                        <div className="text-xs text-gray-500">Solar Heat Gain Coefficient</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                        <div className="text-2xl font-bold text-purple-600 mb-2">
                          {formatNumber(results.ltValue, 3)}
                        </div>
                        <div className="text-sm text-gray-600 mb-1">LT</div>
                        <div className="text-xs text-gray-500">Light Transmittance</div>
                      </div>
                      <div className="text-center p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl">
                        <div className="text-2xl font-bold text-indigo-600 mb-2">
                          {formatNumber(results.totalHeatGain)}
                        </div>
                        <div className="text-sm text-gray-600 mb-1">THG</div>
                        <div className="text-xs text-gray-500">Total Heat Gain (W/m²)</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Performance Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Energy Efficiency</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Thermal Resistance:</span>
                            <span className="text-sm font-medium">{formatNumber(1 / results.uValue)} m²·K/W</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Condensation Risk:</span>
                            <span className={`text-sm font-medium ${results.condensationRisk ? 'text-red-600' : 'text-green-600'}`}>
                              {results.condensationRisk ? 'YES' : 'NO'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Solar Control</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Solar Heat Gain:</span>
                            <span className="text-sm font-medium">
                              {formatNumber(results.gValue * 1000 * (width * height / 1000000))} W
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Daylight Factor:</span>
                            <span className="text-sm font-medium">
                              {formatNumber(results.ltValue * 100)}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Calculation Time:</span>
                            <span className="text-sm font-medium">
                              {formatNumber(results.calculationTime)}ms
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent>
                  <div className="text-center py-12">
                    <Calculator className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Calculate</h3>
                    <p className="text-gray-600">
                      Configure your glazing system and see the results automatically
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};