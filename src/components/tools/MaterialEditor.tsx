import React, { useState } from 'react';
import { Save, AlertCircle, Check, RefreshCw } from 'lucide-react';
import { MaterialDatabase } from '../../core/materials/database';
import type { Material } from '../../core/types';

interface MaterialEditorProps {
    onMaterialSaved: () => void;
}

export const MaterialEditor: React.FC<MaterialEditorProps> = ({ onMaterialSaved }) => {
    const [formData, setFormData] = useState<Partial<Material>>({
        name: '',
        type: 'glass',
        thermalConductivity: 1.0,
        density: 2500,
        specificHeat: 750,
        solarTransmittance: 0.8,
        solarReflectanceFront: 0.08,
        solarReflectanceBack: 0.08,
        visibleTransmittance: 0.9,
        visibleReflectanceFront: 0.08,
        visibleReflectanceBack: 0.08,
        emissivityFront: 0.84,
        emissivityBack: 0.84,
    });

    const [errors, setErrors] = useState<string[]>([]);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const db = MaterialDatabase.getInstance();

    const handleInputChange = (field: keyof Material, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        setErrors([]);
        setSuccessMessage(null);

        // Auto-generate ID if not present
        const materialId = formData.id ||
            `custom-${formData.name?.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`;

        const newMaterial: Material = {
            ...(formData as Material),
            id: materialId
        };

        const validationErrors = db.validateMaterial(newMaterial);

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            db.addMaterial(newMaterial);
            setSuccessMessage(`Material "${newMaterial.name}" saved successfully!`);
            // Reset form slightly but keep values for easy cloning
            setFormData(prev => ({ ...prev, name: `${prev.name} (Copy)` }));
            onMaterialSaved();

            // Clear success message after 3 seconds
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (e) {
            setErrors(['Failed to save material to database.']);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Custom Material Editor</h3>
                <button
                    onClick={() => setFormData({
                        name: '',
                        type: 'glass',
                        thermalConductivity: 1.0,
                        density: 2500,
                        specificHeat: 750
                    })}
                    className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1"
                >
                    <RefreshCw className="w-4 h-4" /> Reset
                </button>
            </div>

            <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g. My Custom Glass"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select
                            value={formData.type}
                            onChange={(e) => handleInputChange('type', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
                            disabled
                        >
                            <option value="glass">Glass</option>
                            <option value="interlayer">Interlayer</option>
                        </select>
                    </div>
                </div>

                {/* Optical Properties */}
                <div>
                    <h4 className="text-sm font-medium text-gray-900 border-b border-gray-200 pb-2 mb-3">Optical Properties</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                        {/* Solar */}
                        <div className="space-y-3">
                            <h5 className="text-xs font-semibold text-gray-500 uppercase">Solar</h5>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Transmittance (Tsol)</label>
                                <input
                                    type="number"
                                    step="0.01" min="0" max="1"
                                    value={formData.solarTransmittance}
                                    onChange={(e) => handleInputChange('solarTransmittance', parseFloat(e.target.value))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Reflectance Front (Rsol-f)</label>
                                <input
                                    type="number"
                                    step="0.01" min="0" max="1"
                                    value={formData.solarReflectanceFront}
                                    onChange={(e) => handleInputChange('solarReflectanceFront', parseFloat(e.target.value))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Visible */}
                        <div className="space-y-3">
                            <h5 className="text-xs font-semibold text-gray-500 uppercase">Visible</h5>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Transmittance (Tvis)</label>
                                <input
                                    type="number"
                                    step="0.01" min="0" max="1"
                                    value={formData.visibleTransmittance}
                                    onChange={(e) => handleInputChange('visibleTransmittance', parseFloat(e.target.value))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Reflectance Front (Rvis-f)</label>
                                <input
                                    type="number"
                                    step="0.01" min="0" max="1"
                                    value={formData.visibleReflectanceFront}
                                    onChange={(e) => handleInputChange('visibleReflectanceFront', parseFloat(e.target.value))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Emissivity */}
                        <div className="space-y-3">
                            <h5 className="text-xs font-semibold text-gray-500 uppercase">Emissivity</h5>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Front Surface</label>
                                <input
                                    type="number"
                                    step="0.01" min="0" max="1"
                                    value={formData.emissivityFront}
                                    onChange={(e) => handleInputChange('emissivityFront', parseFloat(e.target.value))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Back Surface</label>
                                <input
                                    type="number"
                                    step="0.01" min="0" max="1"
                                    value={formData.emissivityBack}
                                    onChange={(e) => handleInputChange('emissivityBack', parseFloat(e.target.value))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Error / Success Messages */}
                {errors.length > 0 && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-md flex items-start gap-2 text-sm">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <ul className="list-disc list-inside">
                            {errors.map((err, i) => <li key={i}>{err}</li>)}
                        </ul>
                    </div>
                )}

                {successMessage && (
                    <div className="bg-green-50 text-green-700 p-3 rounded-md flex items-center gap-2 text-sm">
                        <Check className="w-5 h-5" />
                        <span>{successMessage}</span>
                    </div>
                )}

                {/* Action Button */}
                <div className="pt-4 border-t border-gray-200">
                    <button
                        onClick={handleSave}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                    >
                        <Save className="w-5 h-5" />
                        Save Custom Material
                    </button>
                </div>
            </div>
        </div>
    );
};
