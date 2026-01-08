import type { GlazingSystem } from '../types';

/**
 * Acoustic performance calculator for glazing systems.
 * Uses mass law and empirical adjustments for gap estimation.
 */

export interface AcousticResult {
    stc: number; // Sound Transmission Class (approximate)
    oitc: number; // Outdoor-Indoor Transmission Class (approximate)
}

export class AcousticCalculator {
    /**
     * Estimates STC rating based on glass mass and air gaps.
     * Note: This is an estimation for preliminary design only.
     */
    public static calculateSTC(system: GlazingSystem): number {
        let totalGlassThickness = 0;
        let maxGap = 0;

        system.layers.forEach(layer => {
            totalGlassThickness += layer.thickness;
        });

        system.gaps.forEach(gap => {
            if (gap.thickness > maxGap) maxGap = gap.thickness;
        });

        // Base STC for monolithic glass (approximate log fit)
        // STC ~ 13.5 * log10(thickness_mm) + 20
        let estimatedSTC = 13.5 * Math.log10(totalGlassThickness) + 20;

        // Adjust for Insulating Glass Unit (IGU)
        if (system.gaps.length > 0) {
            // Small gaps (< 12mm) can actually reduce STC due to resonance (mass-air-mass)
            // Large gaps (> 12mm) improve it
            if (maxGap < 10) {
                estimatedSTC += 1; // Minimal gain
            } else if (maxGap < 20) {
                estimatedSTC += 3; // Better
            } else {
                estimatedSTC += 5; // Good decoupling
            }
        }

        // Adjust for Laminated Glass (if we had that data, for now assume standard float)
        // Future: Check layer material name/type for 'laminated' or 'pvb'

        return Math.round(Math.max(20, Math.min(60, estimatedSTC)));
    }

    /**
     * Estimates OITC rating.
     * OITC is typically lower than STC for glazing due to low-frequency transparency.
     */
    public static calculateOITC(system: GlazingSystem): number {
        const stc = this.calculateSTC(system);
        // Empirical relationship: OITC is often 4-8 points lower than STC for glass
        return Math.round(stc * 0.85);
    }
}
