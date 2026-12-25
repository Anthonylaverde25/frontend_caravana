import React from "react";
import { DiagnosticProtocol } from "@/core/veterinary/domain/VeterinaryTypes";

interface PortalLabHistoryPanelProps {
  protocols?: DiagnosticProtocol[];
  isLoading?: boolean;
}

/**
 * Tab 3: Laboratory history archive for the veterinary portal.
 * Displays completed and verified protocols with Senasa/Renalab certificates.
 */
export const PortalLabHistoryPanel: React.FC<PortalLabHistoryPanelProps> = ({
  protocols = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-(--mui-palette-primary-main) border-t-transparent" />
      </div>
    );
  }

  if (protocols.length === 0) {
    return (
      <div className="rounded-lg border border-(--mui-palette-divider) bg-(--mui-palette-background-paper) p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-(--mui-palette-background-default) text-(--mui-palette-text-secondary)">
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-(--mui-palette-text-primary)">
          Sin historial de laboratorio disponible
        </h3>
        <p className="mt-1 text-xs text-(--mui-palette-text-secondary)">
          Los informes analíticos certificados por el laboratorio oficial
          aparecerán en esta sección.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-(--mui-palette-divider) bg-(--mui-palette-background-paper) shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-(--mui-palette-background-default) text-xs font-semibold text-(--mui-palette-text-primary)">
            <tr className="border-b border-(--mui-palette-divider)">
              <th className="px-4 py-2.5">N° Protocolo</th>
              <th className="px-4 py-2.5">Fecha de Muestreo</th>
              <th className="px-4 py-2.5">Laboratorio Certificante</th>
              <th className="px-4 py-2.5 text-center">Muestras</th>
              <th className="px-4 py-2.5 text-center">Estado Oficial</th>
              <th className="px-4 py-2.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--mui-palette-divider)">
            {protocols.map((protocol) => (
              <tr key={protocol.id} className="hover:bg-(--mui-palette-background-default)">
                <td className="px-4 py-3 tabular-nums font-semibold text-(--mui-palette-text-primary)">
                  {protocol.protocol_number}
                </td>
                <td className="px-4 py-3 text-(--mui-palette-text-secondary)">
                  {protocol.sample_date}
                </td>
                <td className="px-4 py-3 font-medium text-(--mui-palette-text-primary)">
                  {protocol.analysing_institution?.nombre ??
                    protocol.reporting_institution?.nombre ??
                    "Sin declarar"}
                  {/* ADR-31 (rev.): lo declaró el profesional, así que se muestra. */}
                  {protocol.is_derived && (
                    <span
                      className="ml-2 inline-flex rounded-full border border-(--mui-palette-tone-attention-main) bg-(--mui-palette-tone-attention-soft) px-2 py-0.5 text-xs font-semibold text-(--mui-palette-tone-attention-main)"
                      title={`Derivado desde ${protocol.reporting_institution?.nombre ?? "otro centro"}`}
                    >
                      Derivado
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center tabular-nums text-(--mui-palette-text-secondary)">
                  {protocol.samples_count}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-flex rounded-full bg-(--mui-palette-tone-done-soft) px-2 py-0.5 text-xs font-semibold text-(--mui-palette-primary-main) border border-(--mui-palette-tone-done-main)">
                    Certificado
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    className="text-xs font-semibold text-(--mui-palette-primary-main) hover:text-(--mui-palette-primary-main)"
                  >
                    Ver Dictamen
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PortalLabHistoryPanel;
