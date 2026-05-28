# File Manifest of B-DAAB Project

Below are the mapped source lines and details for each component:

- `requirements.txt`: Python dependency locks.
- `app.py`: Streamlit interactive portal.
- `config.py`: Core configuration parameters and constants.
- `utils.py`: Spatial intersection and visual overlay helpers.
- `vision/ocr.py`: Unified wrapper routing EasyOCR, PyTesseract, or Simulation calls.
- `vision/image_preprocessing.py`: Adaptive binarization, denoising, and Projection Profile Deskew algorithms.
- `vision/table_parser.py`: Morphological layout lines scanner and cellular tabular reconstructor.
- `multimodal/query_router.py`: Dual-routing Text-to-SQL compile and execute engine mapping DuckDB.
- `multimodal/pipeline.py`: Pipeline orchestrator binding preprocess, OCR, and DuckDB agents.
- `eval/vision_metrics.py`: Accurate CER (Character Error Rate), WER (Word Error Rate), bounding box IoU (Intersection over Union), and exact SQL value evaluations.
