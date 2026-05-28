# Technical Architecture Summary: B-DAAB

```
       [Raw Scan Image]
              │
              ▼
   ┌──────────────────────┐
   │ Image Preprocessing  │ <--- Deskew & Auto-Contrast
   └──────────────────────┘
              │
              ├─────────────────────────┐
              ▼                         ▼
   ┌──────────────────────┐  ┌──────────────────────┐
   │    OCR Wrapper       │  │     Table Parser     │ <--- Morphological Grids
   │  (Extracted BBoxes)  │  │  (Markdown Cells)    │
   └──────────────────────┘  └──────────────────────┘
              │                         │
              ▼                         ▼
   ┌────────────────────────────────────────────────┐
   │      Multimodal Query SQL Agent (DuckDB)       │
   └────────────────────────────────────────────────┘
              │
              ▼
    [Execution SQL & Bilingual Explanations]
```

This enterprise-grade document extraction framework is optimized for massive parallel scans of Bengali invoices, bank declarations, medical charts, and billing vouchers.
