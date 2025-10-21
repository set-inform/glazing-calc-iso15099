import React, { useState } from 'react';
import type { GlazingSystem, Material, Gas, EnvironmentalConditions } from '@/core/types';
import { useMaterialDatabase } from '@/hooks';
import { Input, Select, Button, Card, Alert } from '@/components/ui';
import { FormatUtils } from '@/utils';

interface SystemConfigurationFormProps {
  system: GlazingSystem;
  onSystemChange: (updates: Partial<GlazingSystem>) => void;
  className?: string;
}

export const SystemConfigurationForm: React.FC<SystemConfigurationFormProps> = ({
  system,
  onSystemChange,
  className
}) => {
  return (
    <Card title="System Configuration" className={className}>
      <div className="space-y-4">
        <Input
          label="System Name"
          value={system.name}
          onChange={(e) => onSystemChange({ name: e.target.value })}
          placeholder="Enter system name"
        />
        
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Width (mm)"
            type="number"
            value={system.width}
            onChange={(e) => onSystemChange({ width: parseFloat(e.target.value) || 0 })}
            placeholder="1000"
          />
          
          <Input
            label="Height (mm)"
            type="number"
            value={system.height}
            onChange={(e) => onSystemChange({ height: parseFloat(e.target.value) || 0 })}
            placeholder="1500"
          />
        </div>
      </div>
    </Card>
  );
};

interface MaterialSelectionFormProps {
  onMaterialSelect: (material: Material) => void;
  selectedMaterialId?: string;
  className?: string;
}

export const MaterialSelectionForm: React.FC<MaterialSelectionFormProps> = ({
  onMaterialSelect,
  selectedMaterialId,
  className
}) => {
  const { materials, isLoading } = useMaterialDatabase();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMaterials = materials.filter(material =>
    material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    material.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <Card title="Material Selection" className={className}>
        <div className="text-center py-4">Loading materials...</div>
      </Card>
    );
  }

  return (
    <Card title="Material Selection" className={className}>
      <div className="space-y-4">
        <Input
          label="Search Materials"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name or ID..."
        />

        <div className="max-h-64 overflow-y-auto space-y-2">
          {filteredMaterials.map((material) => (
            <div
              key={material.id}
              className={`p-3 border rounded cursor-pointer hover:bg-gray-50 ${
                selectedMaterialId === material.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
              onClick={() => onMaterialSelect(material)}
            >
              <div className="font-medium">{material.name}</div>
              <div className="text-sm text-gray-500">
                Type: {material.type} | 
                Conductivity: {FormatUtils.withUnits(material.thermalConductivity, 'W/m·K')}
              </div>
              {material.solarTransmittance && (
                <div className="text-sm text-gray-500">
                  Solar Transmittance: {FormatUtils.toPercentage(material.solarTransmittance)}
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredMaterials.length === 0 && (
          <Alert variant="info">
            No materials found matching your search criteria.
          </Alert>
        )}
      </div>
    </Card>
  );
};

interface LayerConfigurationFormProps {
  materialId: string;
  thickness: number;
  onThicknessChange: (thickness: number) => void;
  onRemove: () => void;
  className?: string;
}

export const LayerConfigurationForm: React.FC<LayerConfigurationFormProps> = ({
  materialId,
  thickness,
  onThicknessChange,
  onRemove,
  className
}) => {
  const { getMaterial } = useMaterialDatabase();
  const material = getMaterial(materialId);

  if (!material) {
    return (
      <Alert variant="error" className={className}>
        Material not found: {materialId}
      </Alert>
    );
  }

  return (
    <Card className={className}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h4 className="font-medium">{material.name}</h4>
          <p className="text-sm text-gray-500">Type: {material.type}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRemove}>
          Remove
        </Button>
      </div>

      <div className="space-y-3">
        <Input
          label="Thickness (mm)"
          type="number"
          value={thickness}
          onChange={(e) => onThicknessChange(parseFloat(e.target.value) || 0)}
          min="0.1"
          step="0.1"
        />

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">Thermal Conductivity:</span>
            <br />
            {FormatUtils.withUnits(material.thermalConductivity, 'W/m·K')}
          </div>
          <div>
            <span className="font-medium">Density:</span>
            <br />
            {FormatUtils.withUnits(material.density, 'kg/m³')}
          </div>
        </div>

        {material.solarTransmittance && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Solar Transmittance:</span>
              <br />
              {FormatUtils.toPercentage(material.solarTransmittance)}
            </div>
            {material.visibleTransmittance && (
              <div>
                <span className="font-medium">Visible Transmittance:</span>
                <br />
                {FormatUtils.toPercentage(material.visibleTransmittance)}
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

interface GasGapFormProps {
  gasType: Gas['type'];
  thickness: number;
  onGasTypeChange: (gasType: Gas['type']) => void;
  onThicknessChange: (thickness: number) => void;
  onRemove: () => void;
  className?: string;
}

export const GasGapForm: React.FC<GasGapFormProps> = ({
  gasType,
  thickness,
  onGasTypeChange,
  onThicknessChange,
  onRemove,
  className
}) => {
  const { gases } = useMaterialDatabase();

  const gasOptions = gases.map(gas => ({
    value: gas.type,
    label: gas.name
  }));

  const selectedGas = gases.find(gas => gas.type === gasType);

  return (
    <Card title="Gas Gap" className={className}>
      <div className="flex justify-end mb-4">
        <Button variant="outline" size="sm" onClick={onRemove}>
          Remove Gap
        </Button>
      </div>

      <div className="space-y-4">
        <Select
          label="Gas Type"
          value={gasType}
          onChange={(e) => onGasTypeChange(e.target.value as Gas['type'])}
          options={gasOptions}
        />

        <Input
          label="Gap Thickness (mm)"
          type="number"
          value={thickness}
          onChange={(e) => onThicknessChange(parseFloat(e.target.value) || 0)}
          min="1"
          step="0.5"
          helperText="Recommended: 6-20mm"
        />

        {selectedGas && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Thermal Conductivity:</span>
              <br />
              {FormatUtils.withUnits(selectedGas.thermalConductivity, 'W/m·K')}
            </div>
            <div>
              <span className="font-medium">Density:</span>
              <br />
              {FormatUtils.withUnits(selectedGas.density, 'kg/m³')}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

interface EnvironmentalConditionsFormProps {
  conditions: EnvironmentalConditions;
  onConditionsChange: (updates: Partial<EnvironmentalConditions>) => void;
  onPresetSelect?: (preset: 'winter' | 'summer' | 'spring' | 'autumn') => void;
  className?: string;
}

export const EnvironmentalConditionsForm: React.FC<EnvironmentalConditionsFormProps> = ({
  conditions,
  onConditionsChange,
  onPresetSelect,
  className
}) => {
  const presetOptions = [
    { value: '', label: 'Custom' },
    { value: 'winter', label: 'Winter Conditions' },
    { value: 'summer', label: 'Summer Conditions' },
    { value: 'spring', label: 'Spring Conditions' },
    { value: 'autumn', label: 'Autumn Conditions' },
  ];

  return (
    <Card title="Environmental Conditions" className={className}>
      <div className="space-y-4">
        {onPresetSelect && (
          <Select
            label="Condition Presets"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                onPresetSelect(e.target.value as 'winter' | 'summer' | 'spring' | 'autumn');
              }
            }}
            options={presetOptions}
          />
        )}

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Indoor Temperature (°C)"
            type="number"
            value={conditions.indoorTemperature}
            onChange={(e) => onConditionsChange({ 
              indoorTemperature: parseFloat(e.target.value) || 0 
            })}
            step="0.1"
          />

          <Input
            label="Outdoor Temperature (°C)"
            type="number"
            value={conditions.outdoorTemperature}
            onChange={(e) => onConditionsChange({ 
              outdoorTemperature: parseFloat(e.target.value) || 0 
            })}
            step="0.1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Wind Speed (m/s)"
            type="number"
            value={conditions.windSpeed}
            onChange={(e) => onConditionsChange({ 
              windSpeed: parseFloat(e.target.value) || 0 
            })}
            min="0"
            step="0.1"
          />

          <Input
            label="Solar Irradiance (W/m²)"
            type="number"
            value={conditions.solarIrradiance}
            onChange={(e) => onConditionsChange({ 
              solarIrradiance: parseFloat(e.target.value) || 0 
            })}
            min="0"
            step="10"
          />
        </div>

        {(conditions.indoorRelativeHumidity !== undefined || 
          conditions.outdoorRelativeHumidity !== undefined) && (
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Indoor RH (%)"
              type="number"
              value={conditions.indoorRelativeHumidity || 50}
              onChange={(e) => onConditionsChange({ 
                indoorRelativeHumidity: parseFloat(e.target.value) || 50 
              })}
              min="0"
              max="100"
              step="1"
            />

            <Input
              label="Outdoor RH (%)"
              type="number"
              value={conditions.outdoorRelativeHumidity || 80}
              onChange={(e) => onConditionsChange({ 
                outdoorRelativeHumidity: parseFloat(e.target.value) || 80 
              })}
              min="0"
              max="100"
              step="1"
            />
          </div>
        )}
      </div>
    </Card>
  );
};