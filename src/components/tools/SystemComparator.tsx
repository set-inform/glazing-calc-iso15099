import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { X } from 'lucide-react';

interface ComparisonSystem {
    id: string;
    name: string;
    uValue: number;
    shgc: number;
    tvis: number;
}

interface SystemComparatorProps {
    systems: ComparisonSystem[];
    onRemove: (id: string) => void;
    onClear: () => void;
}

export const SystemComparator: React.FC<SystemComparatorProps> = ({ systems, onRemove, onClear }) => {
    if (systems.length === 0) {
        return (
            <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-gray-200">
                <p className="text-gray-500">No systems selected for comparison.</p>
                <p className="text-sm text-gray-400 mt-2">Click "Add to Compare" on a glazing system to see it here.</p>
            </div>
        );
    }

    // Prepare data for Recharts
    const data = systems.map(sys => ({
        name: sys.name,
        'U-Value': sys.uValue,
        'SHGC': sys.shgc,
        'T-Vis': sys.tvis
    }));

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">System Comparison</h3>
                <button
                    onClick={onClear}
                    className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                    Clear All
                </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Table View */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">System</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">U-Value</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SHGC</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">T-Vis</th>
                                <th scope="col" className="px-6 py-3 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {systems.map((sys) => (
                                <tr key={sys.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sys.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sys.uValue.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sys.shgc.toFixed(3)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sys.tvis.toFixed(3)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => onRemove(sys.id)}
                                            className="text-gray-400 hover:text-red-500 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Chart View */}
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{
                                top: 5,
                                right: 30,
                                left: 20,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12} tick={{ fill: '#6b7280' }} />
                            <YAxis />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Legend />
                            <Bar dataKey="U-Value" fill="#3b82f6" name="U-Value (W/m²·K)" />
                            <Bar dataKey="SHGC" fill="#f97316" name="SHGC" />
                            <Bar dataKey="T-Vis" fill="#a855f7" name="Visible Transmittance" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
