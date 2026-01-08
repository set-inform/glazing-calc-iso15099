import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { GlazingSystem } from '../types';

interface ReportData {
    uValue: number;
    shgc: number;
    tvis: number;
    rating: string;
}

export const generateSystemReport = (system: GlazingSystem, data: ReportData) => {
    const doc = new jsPDF();
    const width = doc.internal.pageSize.getWidth();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235); // Blue-600
    doc.text('ISO 15099 Glazing Report', 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`System ID: ${system.id}`, width - 20, 30, { align: 'right' });

    // System Configuration Table
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('System Configuration', 20, 45);

    const layerRows = system.layers.map(layer => [
        `Layer ${layer.position}`,
        layer.material.name,
        `${layer.thickness} mm`
    ]);

    const gapRows = system.gaps.map(gap => [
        `Gap ${gap.gas.name}`,
        gap.gas.name,
        `${gap.thickness} mm`
    ]);

    autoTable(doc, {
        startY: 50,
        head: [['Component', 'Material', 'Thickness']],
        body: [...layerRows, ...gapRows],
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] }
    });

    // Performance Results
    const currentY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(14);
    doc.text('Performance Results', 20, currentY);

    autoTable(doc, {
        startY: currentY + 5,
        body: [
            ['U-Value (W/m²·K)', data.uValue.toFixed(2)],
            ['Solar Heat Gain Coefficient (SHGC)', data.shgc.toFixed(3)],
            ['Visible Transmittance (Tvis)', data.tvis.toFixed(3)],
            ['Performance Rating', data.rating]
        ],
        theme: 'grid',
        columnStyles: {
            0: { fontStyle: 'bold', minCellWidth: 80 },
            1: { halign: 'right' }
        }
    });

    // Footer
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('Calculated using ISO 15099 Glazing Calculator', width / 2, pageHeight - 10, { align: 'center' });

    // Save the PDF
    doc.save(`${system.name.replace(/\s+/g, '-').toLowerCase()}-report.pdf`);
};
