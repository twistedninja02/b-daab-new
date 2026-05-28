# Developer Quickstart Guide for B-DAAB

This guide walks you through setting up and running your first document analysis testing.

### Prerequisites
- **Python 3.9+**
- **EasyOCR** requires PyTorch (downloads weights automatically on first run)
- **Tesseract OCR** (requires system CLI installation)

### Basic Syntax Simulation
Run a local diagnostic with the evaluation script:
```bash
python eval/vision_metrics.py
```

### Streamlit Portal Launch
```bash
pip install -r requirements.txt
streamlit run app.py
```

### Troubleshooting
If EasyOCR is taking too long on local CPUs, switch configuration `PRIMARY_OCR_ENGINE` in `config.py` or the Streamlit sidebar dropdown to `pytesseract` or `simulation`.
