import React, { useMemo } from 'react';
import { Volume2, Music, Truck } from 'lucide-react';
import type { GlazingSystem } from '../../core/types';
import { AcousticCalculator } from '../../core/physics/acoustics';

interface AcousticResultsProps {
    system: GlazingSystem;
}

export const AcousticResults: React.FC<AcousticResultsProps> = ({ system }) => {
    const results = useMemo(() => {
        return {
            stc: AcousticCalculator.calculateSTC(system),
            oitc: AcousticCalculator.calculateOITC(system)
        };
    }, [system]);

    return (
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
                <Volume2 className="w-5 h-5" />
                <h3 className="text-lg font-semibold text-gray-900">Acoustic Estimation</h3>
            </div>

            <div className="grid grid-cols-2 gap-6">
                {/* STC Rating */}
                <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                        <Music className="w-4 h-4 text-teal-600" />
                        <span className="text-sm font-semibold text-teal-800">STC Rating</span>
                    </div>
                    <div className="text-3xl font-bold text-teal-700 mb-1">
                        {results.stc}
                    </div>
                    <div className="text-xs text-teal-600 leading-tight">
                        Sound Transmission Class<br />
                        (Speech/Office Noise)
                    </div>
                </div>

                {/* OITC Rating */}
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                        <Truck className="w-4 h-4 text-indigo-600" />
                        <span className="text-sm font-semibold text-indigo-800">OITC Rating</span>
                    </div>
                    <div className="text-3xl font-bold text-indigo-700 mb-1">
                        {results.oitc}
                    </div>
                    <div className="text-xs text-indigo-600 leading-tight">
                        Outdoor-Indoor Class<br />
                        (Traffic/Aircraft Noise)
                    </div>
                </div>
            </div>

            <p className="text-xs text-gray-400 mt-4 italic">
                *Estimations based on mass law. For certified ratings, consult laboratory test data.
            </p>
        </div>
    );
};
