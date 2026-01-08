import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { GlazingSystem } from '../../core/types';
import { SpectralRadiationCalculator } from '../../core/iso15099/spectral-radiation';

interface SpectralChartProps {
    system: GlazingSystem;
}

export const SpectralChart: React.FC<SpectralChartProps> = ({ system }) => {
    const data = useMemo(() => {
        const spectralData = SpectralRadiationCalculator.calculateSpectralSolarTransmittance(
            system.layers.map(l => l.material)
        );

        return spectralData.map(point => ({
            wavelength: point.wavelength,
            Transmittance: parseFloat((point.transmittance * 100).toFixed(1)),
            Reflectance: parseFloat((point.reflectanceFront * 100).toFixed(1)),
            Absorptance: parseFloat((point.absorptance * 100).toFixed(1))
        }));
    }, [system]);

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Spectral Analysis</h3>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient id="colorTrans" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorRefl" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorAbs" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ffc658" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#ffc658" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="wavelength"
                            label={{ value: 'Wavelength (nm)', position: 'insideBottomRight', offset: -5 }}
                            type="number"
                            domain={[300, 2500]}
                            tickCount={10}
                        />
                        <YAxis
                            label={{ value: '%', angle: -90, position: 'insideLeft' }}
                            domain={[0, 100]}
                        />
                        <CartesianGrid strokeDasharray="3 3" />
                        <Tooltip
                            formatter={(value: number) => [`${value}%`]}
                            labelFormatter={(label: number) => `${label} nm`}
                        />
                        <Legend verticalAlign="top" height={36} />
                        <Area
                            type="monotone"
                            dataKey="Transmittance"
                            stroke="#82ca9d"
                            fillOpacity={1}
                            fill="url(#colorTrans)"
                        />
                        <Area
                            type="monotone"
                            dataKey="Reflectance"
                            stroke="#8884d8"
                            fillOpacity={1}
                            fill="url(#colorRefl)"
                        />
                        <Area
                            type="monotone"
                            dataKey="Absorptance"
                            stroke="#ffc658"
                            fillOpacity={1}
                            fill="url(#colorAbs)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <p className="text-sm text-gray-500 mt-4 text-center">
                Showing spectral properties across UV (300-380nm), Visible (380-780nm), and Near-IR (780-2500nm) ranges.
            </p>
        </div>
    );
};
