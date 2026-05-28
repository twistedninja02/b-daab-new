import { PresetDocument } from "../types";

export const PRESET_DOCUMENTS: PresetDocument[] = [
  {
    id: "globex_invoice",
    title: "Globex Corp Cable Billing",
    category: "Invoice",
    imageUrl: "globex_invoice_preview", // Used for semantic selection
    description: "Multi-item commercial receipt sheet. Highlights horizontal table layout and billing parameters.",
    ocrMock: [
      { text: "INVOICE", bbox: [75, 4, 94, 9], confidence: 0.99 },
      { text: "Invoice #: D-79883", bbox: [75, 10, 94, 14], confidence: 0.97 },
      { text: "Globex Corp Ltd", bbox: [5, 4, 38, 9], confidence: 0.99 },
      { text: "100 Skyline Blvd, CA", bbox: [5, 10, 32, 13], confidence: 0.95 },
      { text: "Date: 2026-05-12", bbox: [75, 15, 94, 18], confidence: 0.98 },
      { text: "Bill To: Sinking Core Cables", bbox: [5, 20, 42, 24], confidence: 0.96 },
      { text: "Product / Description", bbox: [6, 30, 35, 34], confidence: 0.98 },
      { text: "Qty / Hours", bbox: [45, 30, 58, 34], confidence: 0.97 },
      { text: "Unit Value", bbox: [65, 30, 78, 34], confidence: 0.98 },
      { text: "Total Line", bbox: [82, 30, 95, 34], confidence: 0.99 },
      
      { text: "Sinking Core Cables", bbox: [6, 38, 32, 42], confidence: 0.94 },
      { text: "45 units", bbox: [46, 38, 56, 42], confidence: 0.98 },
      { text: "$200.00", bbox: [66, 38, 76, 42], confidence: 0.97 },
      { text: "$9,000.00", bbox: [83, 38, 94, 42], confidence: 0.99 },
      
      { text: "Shield Installation", bbox: [6, 46, 30, 49], confidence: 0.92 },
      { text: "12 hours", bbox: [46, 46, 56, 49], confidence: 0.96 },
      { text: "$150.00", bbox: [66, 46, 76, 49], confidence: 0.97 },
      { text: "$1,800.00", bbox: [83, 46, 94, 49], confidence: 0.98 },
      
      { text: "Transit Freight Fee", bbox: [6, 53, 31, 57], confidence: 0.95 },
      { text: "--", bbox: [46, 53, 50, 57], confidence: 0.99 },
      { text: "$720.00", bbox: [66, 53, 76, 57], confidence: 0.94 },
      { text: "$720.00", bbox: [83, 53, 94, 57], confidence: 0.99 },
      
      { text: "SUBTOTAL:", bbox: [60, 72, 75, 75], confidence: 0.98 },
      { text: "$11,520.00", bbox: [80, 72, 95, 75], confidence: 0.99 },
      { text: "TAX (VAT 10%):", bbox: [60, 77, 76, 80], confidence: 0.97 },
      { text: "$3,000.00", bbox: [80, 77, 95, 80], confidence: 0.96 },
      { text: "TOTAL DUE:", bbox: [60, 83, 75, 87], confidence: 0.99 },
      { text: "$14,520.00", bbox: [80, 83, 96, 87], confidence: 0.99 }
    ],
    gridRowsMock: [28, 36, 44, 51, 59],
    gridColsMock: [4, 40, 60, 80, 97],
    markdownMock: `| Product / Description | Qty / Hours | Unit Value | Total Line |
| :--- | :---: | :---: | :---: |
| Sinking Core Cables | 45 units | $200.00 | $9,000.00 |
| Shield Installation | 12 hours | $150.00 | $1,800.00 |
| Transit Freight Fee | -- | $720.00 | $720.00 |`,
  },
  {
    id: "acme_statement",
    title: "Acme Corp Core Ledger",
    category: "Bank Statement",
    imageUrl: "acme_statement_preview",
    description: "Multi-column transaction ledger. Requires accurate horizontal segmentation across long cell strings.",
    ocrMock: [
      { text: "ACME LEDGER", bbox: [5, 4, 34, 9], confidence: 0.99 },
      { text: "Period: Q1 2026", bbox: [5, 10, 28, 13], confidence: 0.96 },
      { text: "Account: xxxx-8923-01", bbox: [60, 4, 95, 8], confidence: 0.98 },
      { text: "Date", bbox: [6, 25, 16, 29], confidence: 0.98 },
      { text: "Ref ID", bbox: [22, 25, 34, 29], confidence: 0.96 },
      { text: "Transaction Detail", bbox: [40, 25, 68, 29], confidence: 0.99 },
      { text: "Deposit", bbox: [72, 25, 84, 29], confidence: 0.97 },
      { text: "Withdrawal", bbox: [85, 25, 96, 29], confidence: 0.98 },
      
      { text: "2026-01-15", bbox: [6, 33, 18, 36], confidence: 0.97 },
      { text: "#TX-09228", bbox: [22, 33, 35, 36], confidence: 0.94 },
      { text: "Initial VC Sub-grant", bbox: [40, 33, 66, 36], confidence: 0.98 },
      { text: "$50,000.00", bbox: [72, 33, 83, 36], confidence: 0.99 },
      { text: "--", bbox: [88, 33, 93, 36], confidence: 0.99 },
      
      { text: "2026-02-02", bbox: [6, 42, 18, 45], confidence: 0.98 },
      { text: "#TX-09230", bbox: [22, 42, 35, 45], confidence: 0.95 },
      { text: "Server Cluster Rack Rent", bbox: [40, 42, 69, 45], confidence: 0.99 },
      { text: "--", bbox: [74, 42, 79, 45], confidence: 0.99 },
      { text: "$4,250.00", bbox: [85, 42, 95, 45], confidence: 0.98 },
      
      { text: "2026-03-10", bbox: [6, 51, 18, 54], confidence: 0.97 },
      { text: "#TX-09419", bbox: [22, 51, 35, 54], confidence: 0.96 },
      { text: "Fibre Internet Transit", bbox: [40, 51, 67, 54], confidence: 0.97 },
      { text: "--", bbox: [74, 51, 79, 54], confidence: 0.99 },
      { text: "$1,200.00", bbox: [85, 51, 95, 54], confidence: 0.99 },
      
      { text: "BALANCE:", bbox: [60, 75, 75, 78], confidence: 0.99 },
      { text: "$44,550.00", bbox: [80, 75, 96, 78], confidence: 0.99 }
    ],
    gridRowsMock: [22, 30, 39, 48, 58],
    gridColsMock: [4, 20, 38, 70, 84, 98],
    markdownMock: `| Date | Ref ID | Transaction Detail | Deposit | Withdrawal |
| :--- | :--- | :--- | :---: | :---: |
| 2026-01-15 | #TX-09228 | Initial VC Sub-grant | $50,000.00 | -- |
| 2026-02-02 | #TX-09230 | Server Cluster Rack Rent | -- | $4,250.00 |
| 2026-03-10 | #TX-09419 | Fibre Internet Transit | -- | $1,200.00 |`,
  },
  {
    id: "quick_bite",
    title: "Quick-Bite Diner Receipt",
    category: "Receipt",
    imageUrl: "quick_bite_preview",
    description: "Narrow, highly skewed receipt scan. Perfect for demonstrating adaptive deskew rotations and OCR confidence filtering.",
    ocrMock: [
      { text: "QUICK-BITE DINER", bbox: [15, 6, 85, 12], confidence: 0.99 },
      { text: "Store #42099 - San Jose", bbox: [10, 14, 90, 18], confidence: 0.94 },
      { text: "Svr: Martha  -  Table: 12", bbox: [5, 22, 95, 26], confidence: 0.96 },
      { text: "-----------------------", bbox: [5, 28, 95, 31], confidence: 0.99 },
      { text: "2 Double-Stack Burgers", bbox: [5, 34, 65, 38], confidence: 0.95 },
      { text: "15.00", bbox: [80, 34, 95, 38], confidence: 0.98 },
      { text: "1 Loaded Truffle Fries", bbox: [5, 40, 65, 44], confidence: 0.94 },
      { text: "7.50", bbox: [80, 40, 95, 44], confidence: 0.97 },
      { text: "2 Malted Choc-Shakes", bbox: [5, 46, 65, 50], confidence: 0.92 },
      { text: "9.00", bbox: [80, 46, 95, 50], confidence: 0.96 },
      { text: "-----------------------", bbox: [5, 53, 95, 56], confidence: 0.99 },
      { text: "Subtotal:", bbox: [5, 60, 35, 64], confidence: 0.98 },
      { text: "31.50", bbox: [80, 60, 95, 64], confidence: 0.99 },
      { text: "State Tax 8%:", bbox: [5, 66, 40, 70], confidence: 0.97 },
      { text: "2.52", bbox: [80, 66, 95, 70], confidence: 0.99 },
      { text: "Tips (Auto 15%):", bbox: [5, 72, 45, 76], confidence: 0.95 },
      { text: "4.73", bbox: [80, 72, 95, 76], confidence: 0.96 },
      { text: "TOTAL AMOUNT:", bbox: [5, 82, 50, 87], confidence: 0.99 },
      { text: "$38.75", bbox: [75, 82, 98, 87], confidence: 0.99 }
    ],
    gridRowsMock: [32, 39, 45, 52, 59],
    gridColsMock: [3, 75, 97],
    markdownMock: `| Item Description | Total Line |
| :--- | :---: |
| 2 Double-Stack Burgers | 15.00 |
| 1 Loaded Truffle Fries | 7.50 |
| 2 Malted Choc-Shakes | 9.00 |`,
  }
];
