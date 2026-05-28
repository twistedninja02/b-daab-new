# B-DAAB: Bengali Multimodal Document Agent Benchmark
Robust, research-grade pipeline integrating document preprocessing, OCR wrapper engine routing, cellular table grid reconstruction, and Gemini multimodal parsing context templates for hyper-precise billing data classification.

---

## 🛠️ Feature Modules:
1. **Adaptive Document Normalizer**: Deskewing via projection profile density alignments and Otsu Adaptive contrast adjustments.
2. **Unified OCR Engine**: Wrapper supporting EasyOCR, Pytesseract, or Google Cloud Vision parameters.
3. **Table Grid Segmenter**: Morphological column-row extraction mapping intersections and building responsive Markdown grids.
4. **Multimodal LLM Mapping**: Attaching Spatial OCR coordinate tokens and cell coordinates to Gemini Text-to-SQL agents.

## 🚀 Quickstart:
Ensure you have Python 3.9+ and system requirements installed, then run:

```bash
pip install -r requirements.txt
streamlit run app.py
```

## 🐳 Docker Deployment:
To spin up B-DAAB inside isolated containers with full Tesseract and system dependencies bundled:

```bash
docker-compose up --build
```
The app will be accessible at `http://localhost:8501`.
