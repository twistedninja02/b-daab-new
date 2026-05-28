export interface VirtualFile {
  name: string;
  path: string;
  content: string;
  language: string;
  sizeLines: number;
}

export interface PresetDocument {
  id: string;
  title: string;
  category: "Invoice" | "Bank Statement" | "Receipt" | "Financial Table";
  imageUrl: string;
  description: string;
  ocrMock: Array<{
    text: string;
    bbox: [number, number, number, number]; // x1, y1, x2, y2 coordinates in percentages
    confidence: number;
  }>;
  gridRowsMock: number[]; // row coordinates in Y percent
  gridColsMock: number[]; // col coordinates in X percent
  markdownMock: string;
}

export interface OcrBlock {
  text: string;
  bbox: [number, number, number, number];
  confidence: number;
}

export interface ExtractionResult {
  invoice_metadata?: {
    invoice_number?: string;
    date?: string;
    merchant_name?: string;
    currency?: string;
  };
  line_items?: Array<{
    description?: string;
    qty?: number;
    unit_price?: number;
    total_price?: number;
  }>;
  financial_summary?: {
    subtotal?: number;
    tax?: number;
    total_due?: number;
    confidence_score?: number;
  };
  document_classification?: string;
}

export interface PipelineStats {
  deskewAngle: number;
  meanContrast: number;
  wordsExtracted: number;
  cerScore: number; // Character Error Rate
  werScore: number; // Word Error Rate
  evaluationTimestamp: string;
}

export interface TerminalLine {
  id: string;
  text: string;
  type: "input" | "output" | "error" | "system";
  timestamp: string;
}
