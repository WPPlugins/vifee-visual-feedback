export type ExportFormat = 'csv' | 'json';

/**
 * Filter payload for POST /vifee/v1/admin/export. Empty lists and blank dates
 * mean "everything" server-side — the view sends them explicitly so a request
 * always carries the full filter shape.
 */
export interface ExportFilters {
  status: string[];
  priority: string[];
  issueType: string[];
  from: string;
  to: string;
  format: ExportFormat;
}

const EXPORT_PATH = '/vifee/v1/admin/export';

/**
 * The export route deliberately breaks the admin envelope convention: with
 * `parse:false` apiFetch hands back the raw Response whose body IS the
 * file, streaming straight from the server. The filename comes from the
 * Content-Disposition header, mirroring what "Save as" would use.
 */
export async function exportFeedback(filters: ExportFilters, signal?: AbortSignal): Promise<{ blob: Blob; filename: string }> {
  const response = await window.wp.apiFetch<Response>({
    path: EXPORT_PATH,
    method: 'POST',
    data: { ...filters },
    parse: false,
    signal,
  });
  const blob = await response.blob();
  return { blob, filename: attachmentFilename(response) ?? fallbackFilename(filters.format) };
}

function attachmentFilename(response: Response): string | null {
  const match = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') ?? '');
  return match ? match[1] : null;
}

function fallbackFilename(format: ExportFormat): string {
  // Same gmdate('Y-m-d') convention the server uses for its own header.
  return `vifee-export-${new Date().toISOString().slice(0, 10)}.${format}`;
}

/**
 * Whether the streamed file carries zero data rows. A CSV export always
 * contains its header line and a JSON export an empty array — both mean
 * "nothing matched these filters". Unparseable JSON returns false on purpose:
 * a broken body should still be downloaded rather than silently reported as
 * an empty result set.
 */
export function isEmptyExport(blobText: string, format: ExportFormat): boolean {
  if (format === 'json') {
    try {
      const parsed: unknown = JSON.parse(blobText);
      if (Array.isArray(parsed)) return parsed.length === 0;
      if (parsed !== null && typeof parsed === 'object') {
        const items = (parsed as { items?: unknown }).items;
        return !Array.isArray(items) || items.length === 0;
      }
      return false;
    } catch {
      return false;
    }
  }
  const [, ...rows] = blobText.split(/\r\n|\r|\n/);
  return rows.every((line) => line.trim() === '');
}
