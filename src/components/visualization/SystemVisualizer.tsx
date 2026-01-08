import React from 'react';
import type { GlazingSystem } from '../../core/types';

interface SystemVisualizerProps {
  system: GlazingSystem;
  width?: number;
  height?: number;
}

export const SystemVisualizer: React.FC<SystemVisualizerProps> = ({ 
  system, 
  width = 300, 
  height = 200 
}) => {
  // Calculate total thickness to scale the visualization
  const layers = system.layers;
  const gaps = system.gaps;
  
  // Create an ordered list of all components (glass, gap, glass, ...)
  const components: Array<{
    type: 'glass' | 'gap';
    thickness: number;
    color: string;
    label: string;
    coating?: string;
  }> = [];

  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    components.push({
      type: 'glass',
      thickness: layer.thickness,
      color: 'rgba(200, 230, 255, 0.8)', // Light blue for glass
      label: `${layer.thickness}mm Glass`,
      coating: layer.coating?.name
    });

    // Add gap after glass if it exists (and it's not the last glass)
    if (i < gaps.length) {
      const gap = gaps[i];
      components.push({
        type: 'gap',
        thickness: gap.thickness,
        color: 'rgba(240, 240, 240, 0.4)', // Very light gray for gas
        label: `${gap.thickness}mm ${gap.gas.name}`
      });
    }
  }

  const totalThickness = components.reduce((acc, c) => acc + c.thickness, 0);
  
  // Scale factor (pixels per mm), with some padding
  // Ensure a minimum visual thickness so things are visible
  const availableWidth = width - 40; // 20px padding each side
  const scale = availableWidth / Math.max(totalThickness, 20); // Prevent divide by zero/too small

  let currentX = 20; // Start with padding
  const componentRects = components.map((comp, index) => {
    const visualWidth = comp.thickness * scale;
    const x = currentX;
    currentX += visualWidth;
    
    return {
      ...comp,
      x,
      width: visualWidth,
      index
    };
  });

  return (
    <div className="flex flex-col items-center bg-white p-4 rounded-xl border border-gray-200">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">System Cross-Section</h3>
      
      <svg width={width} height={height} className="overflow-visible">
        {/* Draw Components */}
        {componentRects.map((rect, i) => (
          <g key={i}>
            <rect
              x={rect.x}
              y={20}
              width={rect.width}
              height={height - 40}
              fill={rect.color}
              stroke="#9ca3af"
              strokeWidth="1"
            />
            
            {/* Coating Indicator (if present on glass) */}
            {rect.type === 'glass' && rect.coating && (
              <line 
                x1={rect.x + rect.width} // Assume coating on surface 2/3 (right side of glass for now)
                y1={20} 
                x2={rect.x + rect.width} 
                y2={height - 20} 
                stroke="#ef4444" 
                strokeWidth="2"
                strokeDasharray="4 2"
              />
            )}

            {/* Labels */}
            <text
              x={rect.x + rect.width / 2}
              y={height - 5}
              textAnchor="middle"
              fontSize="10"
              fill="#4b5563"
              className="pointer-events-none"
            >
              {rect.type === 'glass' ? `${rect.thickness}mm` : `${rect.thickness}mm`}
            </text>
            
            {/* Top Labels (Gas/Glass Type) */}
            <text
              x={rect.x + rect.width / 2}
              y={15}
              textAnchor="middle"
              fontSize="10"
              fill="#6b7280"
              className="pointer-events-none"
            >
               {rect.type === 'gap' ? rect.label.split(' ')[1] : ''}
            </text>
          </g>
        ))}

        {/* Total Thickness Dimension */}
        <line x1={20} y1={height - 25} x2={currentX} y2={height - 25} stroke="#cbd5e1" strokeWidth="1" />
        <text x={20 + (currentX - 20)/2} y={height - 30} textAnchor="middle" fontSize="10" fill="#64748b">
          Total: {totalThickness.toFixed(1)}mm
        </text>
      </svg>
      
      <div className="mt-4 flex gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-100 border border-gray-400"></div>
          <span>Glass</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-gray-50 border border-gray-400"></div>
          <span>Gas Layer</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 border-r-2 border-red-500 border-dashed h-4"></div>
          <span>Coating</span>
        </div>
      </div>
    </div>
  );
};
