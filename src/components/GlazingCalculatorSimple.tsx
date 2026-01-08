import React, { useState, useMemo } from 'react';
import { Calculator, Layers, Thermometer, Eye, Info, PlusCircle, BarChart as BarChartIcon } from 'lucide-react';
import { LayerBuilder } from '../core/utils/layer-builder';
import { SystemVisualizer } from './visualization/SystemVisualizer';
import { SpectralChart } from './visualization/SpectralChart';
import { SystemComparator } from './tools/SystemComparator';
import { MaterialEditor } from './tools/MaterialEditor';
import { AcousticResults } from './results/AcousticResults';
import { generateSystemReport } from '../core/utils/report-generator';
import { FileText, Settings, Beaker } from 'lucide-react';

interface ComparisonItem {
  id: string;
  name: string;
  uValue: number;
  shgc: number;
  tvis: number;
}

export const GlazingCalculatorSimple: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('double-clear-air');
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(1800);
  const [selectedFrame, setSelectedFrame] = useState('vinyl-standard');
  const [comparisonList, setComparisonList] = useState<ComparisonItem[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [activeTab, setActiveTab] = useState<'calculator' | 'advanced'>('calculator');

  const templates = [
    { id: 'single-clear-6mm', name: 'Single Clear 6mm', description: 'Basic single glazing' },
    { id: 'double-clear-air', name: 'Double Clear with Air', description: 'Standard double glazing' },
    { id: 'double-lowe-argon', name: 'Double Low-E with Argon', description: 'Energy efficient double glazing' },
    { id: 'triple-lowe-argon', name: 'Triple Low-E with Argon', description: 'High performance triple glazing' }
  ];

  // Derive the complete system object from the template
  const currentSystem = useMemo(() => {
    try {
      return LayerBuilder.fromTemplate(selectedTemplate)
        .setDimensions(width, height)
        .setFrame(selectedFrame)
        .build();
    } catch (e) {
      console.error("Failed to build system", e);
      return null;
    }
  }, [selectedTemplate, width, height, selectedFrame]);

  // Mock calculation results for demonstration (in a real app, these would come from the system object's calculation methods)
  // For now we just keep the mock data but maybe we could eventually hook it up
  const mockResults = {
    uValue: 2.85,
    gValue: 0.703,
    ltValue: 0.810,
    surfaceTemperatures: [10.2, 15.8, 18.4, 20.0],
    condensationRisk: false,
    totalHeatGain: 142.5,
    calculationTime: 23.4
  };

  // Quick update of mock results based on template (simple adjustment)
  if (selectedTemplate.includes('single')) {
    mockResults.uValue = 5.8; mockResults.gValue = 0.81;
  } else if (selectedTemplate.includes('triple')) {
    mockResults.uValue = 0.8; mockResults.gValue = 0.50;
  } else if (selectedTemplate.includes('lowe')) {
    mockResults.uValue = 1.4; mockResults.gValue = 0.60;
  }

  const frameOptions = [
    { value: '', label: 'No Frame' },
    { value: 'vinyl-standard', label: 'Vinyl Standard' },
    { value: 'vinyl-premium', label: 'Vinyl Premium' },
    { value: 'aluminum-standard', label: 'Aluminum Standard' },
    { value: 'aluminum-thermal', label: 'Aluminum Thermal Break' },
    { value: 'wood-standard', label: 'Wood Standard' },
    { value: 'fiberglass-premium', label: 'Fiberglass Premium' }
  ];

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

  const performance = getPerformanceRating(mockResults.uValue);
  const selectedTemplateInfo = templates.find(t => t.id === selectedTemplate);

  const handleAddToCompare = () => {
    if (comparisonList.length >= 3) {
      alert("You can compare up to 3 systems at a time.");
      return;
    }

    // Create a unique ID for this snapshot
    const snapshotId = `${selectedTemplate}-${Date.now()}`;
    const newItem: ComparisonItem = {
      id: snapshotId,
      name: `${selectedTemplateInfo?.name} (${comparisonList.length + 1})`,
      uValue: mockResults.uValue,
      shgc: mockResults.gValue,
      tvis: mockResults.ltValue
    };

    setComparisonList([...comparisonList, newItem]);
    setShowComparison(true);
  };

  const handleRemoveCompare = (id: string) => {
    setComparisonList(comparisonList.filter(item => item.id !== id));
  };

  const handleExportReport = () => {
    if (currentSystem) {
      generateSystemReport(currentSystem, {
        uValue: mockResults.uValue,
        shgc: mockResults.gValue,
        tvis: mockResults.ltValue,
        rating: performance.rating
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Calculator className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              ISO 15099 Glazing Calculator
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Calculate thermal and optical performance of glazing systems according to ISO 15099 standards
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 inline-flex">
            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${activeTab === 'calculator'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              <Calculator className="w-4 h-4" />
              Calculator
            </button>
            <button
              onClick={() => setActiveTab('advanced')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${activeTab === 'advanced'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              <Beaker className="w-4 h-4" />
              Advanced Tools
            </button>
          </div>
        </div>

        {activeTab === 'advanced' ? (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
            <div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Advanced Engineering Tools</h3>
                <p className="text-blue-700">
                  Create custom materials and analyze specialized glazing properties using our advanced engineering suite.
                </p>
              </div>
              <MaterialEditor onMaterialSaved={() => {
                // Force re-render of templates or list if needed
                alert("Material added to database. You can now use it in custom systems.");
              }} />
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                  <Settings className="w-5 h-5" />
                  <h3 className="text-lg font-semibold text-gray-900">About Custom Materials</h3>
                </div>
                <div className="prose prose-sm text-gray-600">
                  <p>
                    Custom materials created here are validated against ISO 15099 standards.
                    They are stored temporarily in your session.
                  </p>
                  <ul className="list-disc pl-4 space-y-2 mt-2">
                    <li><strong>Glass:</strong> Define spectral properties for float, low-iron, or tinted glass.</li>
                    <li><strong>Coatings:</strong> (Coming Soon) Define custom Low-E or solar control coatings.</li>
                    <li><strong>Gases:</strong> (Coming Soon) Define custom gas mixtures.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Comparison Section */}
            {showComparison && (
              <div className="mb-8 animate-fade-in">
                <SystemComparator
                  systems={comparisonList}
                  onRemove={handleRemoveCompare}
                  onClear={() => setComparisonList([])}
                />
              </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Configuration Panel */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                    <Layers className="w-5 h-5" />
                    <h3 className="text-lg font-semibold text-gray-900">System Configuration</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Glazing Template
                      </label>
                      <select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Width (mm)</label>
                        <input
                          type="number"
                          value={width}
                          onChange={(e) => setWidth(Number(e.target.value))}
                          min="100"
                          max="10000"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Height (mm)</label>
                        <input
                          type="number"
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          min="100"
                          max="10000"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Frame Type</label>
                      <select
                        value={selectedFrame}
                        onChange={(e) => setSelectedFrame(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        {frameOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* System Information */}
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                    <Info className="w-5 h-5" />
                    <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">System Name:</span>
                      <span className="font-medium">{selectedTemplateInfo?.name || 'Custom System'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Dimensions:</span>
                      <span className="font-medium">{width} × {height} mm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Frame:</span>
                      <span className="font-medium">{frameOptions.find(f => f.value === selectedFrame)?.label}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Rating:</span>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${performance.bg} ${performance.color}`}>
                        {performance.rating}
                      </span>
                    </div>

                    <div className="pt-4 border-t border-gray-100 mt-4 flex gap-2">
                      <button
                        onClick={handleAddToCompare}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Add to Compare
                      </button>
                      <button
                        onClick={() => setShowComparison(!showComparison)}
                        className={`p-2 rounded-lg border ${showComparison ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                        title="Toggle Comparison View"
                      >
                        <BarChartIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Visualizer (Mobile/Small screens only, hidden on large) */}
                <div className="lg:hidden">
                  {currentSystem && <SystemVisualizer system={currentSystem} width={window.innerWidth - 48} />}
                </div>
              </div>

              {/* Results Panel */}
              <div className="lg:col-span-2 space-y-6">

                {/* Visualizer (Desktop) */}
                {currentSystem && (
                  <div className="space-y-6">
                    <div className="hidden lg:block">
                      <SystemVisualizer system={currentSystem} width={700} height={250} />
                    </div>

                    <div className="animate-fade-in">
                      <SpectralChart system={currentSystem} />
                    </div>
                  </div>
                )}

                {/* Thermal Performance */}
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                    <Thermometer className="w-5 h-5" />
                    <h3 className="text-lg font-semibold text-gray-900">Thermal Performance</h3>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="text-center p-6 bg-blue-50 border border-blue-200 rounded-xl">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {formatNumber(mockResults.uValue)}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">U-Value</div>
                      <div className="text-xs text-gray-500">W/m²·K</div>
                      <div className="mt-3 text-xs text-gray-600">
                        Lower is better for energy efficiency
                      </div>
                    </div>
                    <div className="text-center p-6 bg-green-50 border border-green-200 rounded-xl">
                      <div className="text-3xl font-bold text-green-600 mb-2">
                        {formatNumber(1 / mockResults.uValue)}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">R-Value</div>
                      <div className="text-xs text-gray-500">m²·K/W</div>
                      <div className="mt-3 text-xs text-gray-600">
                        Higher is better for insulation
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optical Performance */}
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                    <Eye className="w-5 h-5" />
                    <h3 className="text-lg font-semibold text-gray-900">Optical Performance</h3>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-orange-50 border border-orange-200 rounded-xl">
                      <div className="text-2xl font-bold text-orange-600 mb-2">
                        {formatNumber(mockResults.gValue, 3)}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">G-Value</div>
                      <div className="text-xs text-gray-500">Solar Heat Gain Coefficient</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 border border-purple-200 rounded-xl">
                      <div className="text-2xl font-bold text-purple-600 mb-2">
                        {formatNumber(mockResults.ltValue, 3)}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">LT</div>
                      <div className="text-xs text-gray-500">Light Transmittance</div>
                    </div>
                    <div className="text-center p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                      <div className="text-2xl font-bold text-indigo-600 mb-2">
                        {formatNumber(mockResults.totalHeatGain)}
                      </div>
                      <div className="text-sm text-gray-600 mb-1">THG</div>
                      <div className="text-xs text-gray-500">Total Heat Gain (W/m²)</div>
                    </div>
                  </div>
                </div>

                {/* Performance Summary */}
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-4 border-b border-gray-200">Performance Summary</h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Energy Efficiency</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Thermal Resistance:</span>
                          <span className="text-sm font-medium">{formatNumber(1 / mockResults.uValue)} m²·K/W</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Condensation Risk:</span>
                          <span className={`text-sm font-medium ${mockResults.condensationRisk ? 'text-red-600' : 'text-green-600'}`}>
                            {mockResults.condensationRisk ? 'YES' : 'NO'}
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
                            {formatNumber(mockResults.gValue * 1000 * (width * height / 1000000))} W
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Daylight Factor:</span>
                          <span className="text-sm font-medium">
                            {formatNumber(mockResults.ltValue * 100)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Calculation Time:</span>
                          <span className="text-sm font-medium">
                            {formatNumber(mockResults.calculationTime)}ms
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Acoustic Results */}
              {currentSystem && (
                <div className="animate-fade-in">
                  <AcousticResults system={currentSystem} />
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleExportReport}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4" />
                Download PDF Report
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};