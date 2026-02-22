import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { DamageReport } from "../types";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generatePdf(report: DamageReport) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const usable = pageWidth - margin * 2;
  let y = 20;

  // --- Title ---
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Vehicle Damage Report", margin, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(120);
  doc.text(`Generated: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`, margin, y);
  doc.setTextColor(0);
  y += 10;

  // --- Divider ---
  doc.setDrawColor(200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // --- Overall Condition & Cost ---
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Overall Condition:", margin, y);
  doc.setFont("helvetica", "normal");
  doc.text(report.overall_condition, margin + 48, y);

  if (report.damages.length > 0) {
    const costText = `${formatCurrency(report.total_cost_low)} – ${formatCurrency(report.total_cost_high)}`;
    doc.setFont("helvetica", "bold");
    doc.text("Estimated Cost:", pageWidth - margin - 80, y);
    doc.setFont("helvetica", "normal");
    doc.text(costText, pageWidth - margin - 30, y);
  }
  y += 12;

  // --- Summary ---
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("Assessment Summary", margin, y);
  y += 7;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const summaryLines = doc.splitTextToSize(report.summary, usable);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 5 + 8;

  // --- Damage Table ---
  if (report.damages.length > 0) {
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(`Damage Details (${report.damages.length} item${report.damages.length !== 1 ? "s" : ""})`, margin, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Part", "Description", "Severity", "Repair Type", "Cost Range"]],
      body: report.damages.map((d) => [
        d.part,
        d.description,
        d.severity,
        d.repair_type,
        `${formatCurrency(d.estimated_cost_low)} – ${formatCurrency(d.estimated_cost_high)}`,
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [31, 41, 55], textColor: 255, fontStyle: "bold" },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 50 },
        2: { cellWidth: 22 },
        3: { cellWidth: 35 },
        4: { cellWidth: 30 },
      },
      alternateRowStyles: { fillColor: [249, 250, 251] },
    });

    // Get the final Y after the table
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  // --- Recommendations ---
  if (report.recommendations.length > 0) {
    // Check if we need a new page
    if (y > doc.internal.pageSize.getHeight() - 50) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Recommendations", margin, y);
    y += 7;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    for (const rec of report.recommendations) {
      if (y > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        y = 20;
      }
      const lines = doc.splitTextToSize(rec, usable - 8);
      doc.text(`•  ${lines[0]}`, margin, y);
      for (let i = 1; i < lines.length; i++) {
        y += 5;
        doc.text(`   ${lines[i]}`, margin, y);
      }
      y += 7;
    }
  }

  // --- Footer on every page ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(160);
    doc.text(
      "Car Damage Detector — AI-generated report. Cost estimates are approximate.",
      margin,
      doc.internal.pageSize.getHeight() - 10
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin - 20,
      doc.internal.pageSize.getHeight() - 10
    );
    doc.setTextColor(0);
  }

  doc.save("vehicle-damage-report.pdf");
}
