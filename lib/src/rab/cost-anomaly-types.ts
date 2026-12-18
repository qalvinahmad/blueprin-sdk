/**
 * @alvinahmad/blueprin-sdk - Cost Anomaly & BOQ Audit Types
 *
 * Types for automated budget audit, benchmark outlier detection (PUPR / market median),
 * duplicate scope identification, and cost saving recommendations.
 */

export type AnomalySeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AnomalyType =
  | 'PRICE_MARKUP'
  | 'PRICE_TOO_LOW'
  | 'PHANTOM_ITEM'
  | 'DUPLICATE_CODE'
  | 'DUPLICATE_SCOPE'
  | 'INTERNAL_OUTLIER'
  | 'ROUND_NUMBER_BIAS'
  | 'ARITHMETIC_MISMATCH';

export interface BenchmarkPriceEntry {
  median: number;
  p25: number;
  p75: number;
  satuan: string;
  source?: string;
}

export interface AnomalyFinding {
  id: string;
  severity: AnomalySeverity;
  type: AnomalyType;
  /** The audited input item (as passed in by the caller). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- echoes caller-supplied items back; `any` is part of the 1.x API
  item?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- echoes caller-supplied items back; `any` is part of the 1.x API
  affectedItems?: any[];
  message: string;
  recommendation: string;
  savingPotential?: number;
  ratio?: number;
  benchmark?: BenchmarkPriceEntry & { keyword: string };
}

export interface AnomalySummary {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  totalSaving: number;
  healthyItemsCount?: number;
  riskScore?: number; // 0 - 100 risk score
}

/**
 * Fields read from each audited RAB / BOQ item. English and Indonesian field
 * names are both accepted; any other fields are ignored.
 */
export interface RabAuditItem {
  id?: string;
  uraian?: string;
  description?: string;
  work_name?: string;
  nama_item?: string;
  code?: string;
  kode?: string;
  unit?: string;
  satuan?: string;
  volume?: number | string;
  unit_price?: number | string;
  harga_satuan?: number | string;
  hargaSatuan?: number | string;
  subtotal?: number | string;
  total_price?: number | string;
  totalHarga?: number | string;
}

export interface CostAnomalyOptions {
  customBenchmarks?: Record<string, BenchmarkPriceEntry>;
  markupThreshold?: number; // default 1.5 (50% above median)
  lowPriceThreshold?: number; // default 0.55 (45% below median)
  fictitiousKeywords?: string[];
  roundNumberThreshold?: number;
}
