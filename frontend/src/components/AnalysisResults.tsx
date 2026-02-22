import type { DamageReport, DamageItem } from "../types";
import { generatePdf } from "../utils/generatePdf";

interface Props {
  report: DamageReport;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function severityColor(severity: DamageItem["severity"]) {
  switch (severity) {
    case "Minor":
      return "bg-yellow-100 text-yellow-800";
    case "Moderate":
      return "bg-orange-100 text-orange-800";
    case "Severe":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function conditionColor(condition: string) {
  switch (condition) {
    case "Good":
      return "bg-green-100 text-green-800 border-green-200";
    case "Fair":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Poor":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Severe":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}

export function AnalysisResults({ report }: Props) {
  const hasDamage = report.damages.length > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Condition + Cost Banner */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">Overall Condition</p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border ${conditionColor(report.overall_condition)}`}
            >
              {report.overall_condition}
            </span>
          </div>
          {hasDamage && (
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">
                Estimated Repair Cost
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(report.total_cost_low)} &ndash;{" "}
                {formatCurrency(report.total_cost_high)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Assessment Summary
        </h2>
        <p className="text-gray-700 leading-relaxed">{report.summary}</p>
      </div>

      {/* Damage Items */}
      {hasDamage && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              Damage Details ({report.damages.length} item
              {report.damages.length !== 1 ? "s" : ""})
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {report.damages.map((item, idx) => (
              <div key={idx} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {item.part}
                      </h3>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${severityColor(item.severity)}`}
                      >
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Repair: {item.repair_type}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(item.estimated_cost_low)} &ndash;{" "}
                      {formatCurrency(item.estimated_cost_high)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {report.recommendations.length > 0 && (
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
          <h2 className="text-sm font-semibold text-blue-800 uppercase tracking-wide mb-3">
            Recommendations
          </h2>
          <ul className="space-y-2">
            {report.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-blue-900">
                <span className="mt-1 text-blue-500">&#8226;</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Download PDF */}
      <button
        onClick={() => generatePdf(report)}
        className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Download PDF Report
      </button>
    </div>
  );
}
