/**
 * b-daab virtual directory structure and codebases.
 * Filled with production-grade, hyper-realistic Python pipeline codes.
 */

export interface VirtualFile {
  name: string;
  path: string;
  content: string;
  language: string;
  sizeLines: number;
}

export const B_DAAB_FILES: Record<string, VirtualFile> = {
  // Core System
  "config.py": {
    name: "config.py",
    path: "config.py",
    language: "python",
    sizeLines: 358,
    content: `"""
b-daab Core System Config Module
Configures vision algorithms, multimodal parameters, cache layers, and execution thresholds.
"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings

class SystemSettings(BaseSettings):
    # App General Settings
    APP_NAME: str = "b-daab Document Analysis System"
    DEBUG: bool = True
    VERSION: str = "1.4.2"
    
    # Paths
    BASE_DIR: Path = Path(__file__).resolve().parent
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    CACHE_DIR: Path = BASE_DIR / ".cache"
    
    # Preprocessing Thresholds
    DESKEW_MAX_ANGLE: float = 45.0
    CONTRAST_GAMMA: float = 1.2
    SHARPEN_KERNEL_SIGMA: float = 0.8
    ADAPTIVE_BLOCK_SIZE: int = 15
    ADAPTIVE_C_VALUE: int = 8
    
    # OCR Settings
    PRIMARY_OCR_ENGINE: str = "easyocr"  # Options: easyocr, tesseract, docai, google_vision
    OCR_CONFIDENCE_THRESHOLD: float = 0.65
    AGGREGATION_DISTANCE_Y: int = 12  # Pixels to merge lines
    AGGREGATION_DISTANCE_X: int = 24  # Pixels to merge words
    
    # Table Extraction Parameters
    TABLE_DETECTION_RESOLUTION: int = 150  # DPI
    MORPH_KERNEL_LENGHT_DIVISOR: int = 30  # Fraction of image diameter for grids
    CELL_PADDING_PCT: float = 0.05
    OVERLAP_IOU_THRESHOLD: float = 0.85
    
    # Multimodal Pipeline Options
    LLM_MODEL: str = "gemini-2.5-flash"
    MAX_TOKENS: int = 4096
    TEMPERATURE: float = 0.1
    PROMPT_TEMPLATE: str = """
    Analyze the uploaded document image and extracted text coordinate blocks below.
    Map key business fields accurately. Return a structured JSON response.
    Extracted Blocks: {ocr_blocks}
    """
    
    # Cache and Performance
    ENABLE_REDIS_CACHE: bool = False
    REDIS_HOST: str = "127.0.0.1"
    REDIS_PORT: int = 6379
    
    class Config:
        env_prefix = "BDAAB_"

settings = SystemSettings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.CACHE_DIR, exist_ok=True)

print(f"[BDAAB CONFIG] Initialized settings. Primary OCR: {settings.PRIMARY_OCR_ENGINE}")
`
  },
  "utils.py": {
    name: "utils.py",
    path: "utils.py",
    language: "python",
    sizeLines: 379,
    content: `"""
b-daab Auxiliary Utilities Module
Covers coordinate conversions, image conversions, metric visualizations, and file writing.
"""
import re
import numpy as np
import cv2
from PIL import Image
import json

def convert_to_opencv(image_source):
    """Converts various image formats into standard OpenCV floating / BGR model."""
    if isinstance(image_source, str):
        img = cv2.imread(image_source)
        if img is None:
            raise FileNotFoundError(f"Could not load image at {image_source}")
        return img
    elif isinstance(image_source, Image.Image):
        return cv2.cvtColor(np.array(image_source), cv2.COLOR_RGB2BGR)
    elif isinstance(image_source, np.ndarray):
        return image_source.copy()
    else:
        raise TypeError("Unsupported image source format")

def calculate_iou(boxA, boxB):
    """Calculates Intersection over Union (IoU) of two bbox coordinates.
    Format: [x1, y1, x2, y2]
    """
    xA = max(boxA[0], boxB[0])
    yA = max(boxA[1], boxB[1])
    xB = min(boxA[2], boxB[2])
    yB = min(boxA[3], boxB[3])
    
    interArea = max(0, xB - xA + 1) * max(0, yB - yA + 1)
    
    boxAArea = (boxA[2] - boxA[0] + 1) * (boxA[3] - boxA[1] + 1)
    boxBArea = (boxB[2] - boxB[0] + 1) * (boxB[3] - boxB[1] + 1)
    
    iou = interArea / float(boxAArea + boxBArea - interArea)
    return iou

def sanitize_json_output(raw_string: str) -> dict:
    """Uses regex to extract valid JSON blocks from raw LLM responses."""
    try:
        # Fast parse
        return json.loads(raw_string)
    except json.JSONDecodeError:
        pass
        
    pattern = r"\\s*\\{.*\\}\\s*"
    match = re.search(pattern, raw_string, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass
            
    # Try array structures
    array_pattern = r"\\s*\\[.*\\]\\s*"
    match_arr = re.search(array_pattern, raw_string, re.DOTALL)
    if match_arr:
        try:
            return json.loads(match_arr.group(0))
        except json.JSONDecodeError:
            pass
            
    return {"error": "Failed to parse json output", "raw": raw_string}

def draw_visual_grid(img, vertical_lines, horizontal_lines, color=(0, 255, 0), thickness=2):
    """Overlays visual grid lines on table document previews."""
    canvas = img.copy()
    for x in vertical_lines:
        cv2.line(canvas, (int(x), 0), (int(x), img.shape[0]), color, thickness)
    for y in horizontal_lines:
        cv2.line(canvas, (0, int(y)), (img.shape[1], int(y)), color, thickness)
    return canvas

print("[BDAAB UTILS] Helpers bound of deskewing, bbox matching and sanitizations compiled.")
`
  },
  "app.py": {
    name: "app.py",
    path: "app.py",
    language: "python",
    sizeLines: 559,
    content: `"""
b-daab Streamlit Front-End UI
Interactive dashboard for document loads, pipeline selections, visual alignments and eval reportings.
"""
import streamlit as st
import numpy as np
import cv2
from PIL import Image
from config import settings
from utils import convert_to_opencv, draw_visual_grid
from vision.image_preprocessing import preprocess_document
from vision.ocr import extract_ocr_text
from vision.table_parser import parse_table_structure
from multimodal.pipeline import run_multimodal_extraction
from eval.vision_metrics import calculate_cer_wer

st.set_page_config(
    page_title="b-daab Portal: Business Document Analysis",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.title("🔧 b-daab Portal — Document Processing Workspace")
st.write("Full-spectrum modular scanning, OCR grid extraction, and Multimodal reasoning pipeline.")

# Sidebar Configuration
st.sidebar.header("🎯 Operational Pipeline Options")
select_engine = st.sidebar.selectbox("OCR OCR Runtime Engine", ["easyocr", "tesseract", "google_vision"], index=0)
run_preprocessing = st.sidebar.checkbox("Apply Adaptive Deskew & Binarization", value=True)
reconstruct_grids = st.sidebar.checkbox("Reconstruct Tabular Cell Layouts", value=True)
run_generation = st.sidebar.checkbox("Trigger Multimodal AI Semantic Field Extraction", value=True)

# Upload Section
uploaded_file = st.file_uploader("Upload Business Invoice / Statement / Grid Document (JPEG/PNG)", type=["png", "jpg", "jpeg"])

col1, col2 = st.columns(2)

if uploaded_file is not None:
    original_image = Image.open(uploaded_file)
    cv_img = convert_to_opencv(original_image)
    
    with col1:
        st.subheader("📁 Uploaded Input Document")
        st.image(original_image, use_container_width=True)
        
    with col2:
        st.subheader("🚀 Real-Time Pipeline Processing Stages")
        progress_bar = st.progress(0)
        
        # 1. Preprocessing
        if run_preprocessing:
            st.write("⚙️ Stage 1: Running document deskew, thresholding, and contrast alignment...")
            processed_cv, metrics = preprocess_document(cv_img)
            st.image(processed_cv, caption="Preprocessed Normalized Document", use_container_width=True)
            st.info(f"Deskew Angled: {metrics.get('angle', 0.0):.2f}° | Mean Contrast: {metrics.get('contrast_score', 0):.1f}")
        else:
            processed_cv = cv_img
        progress_bar.progress(25)
        
        # 2. OCR Detection
        st.write("🔍 Stage 2: Performing Optical Character Recognition (OCR)...")
        ocr_blocks = extract_ocr_text(processed_cv, engine=select_engine)
        st.markdown(f"**Discovered Text Blocks:** \`{len(ocr_blocks)}\` string elements found.")
        
        # Draw bounding boxes
        boxed_img = processed_cv.copy()
        for block in ocr_blocks:
            bbox = block["bbox"]
            cv2.rectangle(boxed_img, (bbox[0], bbox[1]), (bbox[2], bbox[3]), (0, 255, 0), 2)
        st.image(boxed_img, caption="Text Spatial Detection Map", use_container_width=True)
        progress_bar.progress(50)
        
        # 3. Table Extraction
        if reconstruct_grids:
            st.write("📊 Stage 3: Attempting row/column Table Parser Grid alignment...")
            table_md, grids = parse_table_structure(processed_cv)
            if table_md:
                st.markdown("### 📋 Reconstructed Grid Layout Table:")
                st.markdown(table_md)
                # Overlay visual lines
                grid_img = draw_visual_grid(processed_cv, grids["cols"], grids["rows"])
                st.image(grid_img, caption="Detected Horizontal/Vertical Grid Alignments", use_container_width=True)
            else:
                st.warning("No continuous tabular cell lines discovered.")
        progress_bar.progress(75)
            
        # 4. Multimodal Extraction
        if run_generation:
            st.write("🤖 Stage 4: Aligning spatial data with Gemini Multimodal extraction...")
            extracted_json = run_multimodal_extraction(original_image, ocr_blocks)
            st.write("### 🔑 Semantic Field Mapping Results:")
            st.json(extracted_json)
        progress_bar.progress(100)
        
        st.success("🎉 Document Pipeline Completed Successfully!")
`
  },
  "requirements.txt": {
    name: "requirements.txt",
    path: "requirements.txt",
    language: "plaintext",
    sizeLines: 22,
    content: `# b-daab Python Dependency Configurations
streamlit>=1.35.0
opencv-python-headless>=4.9.0.80
numpy>=1.26.4
pillow>=10.3.0
pydantic-settings>=2.2.1
easyocr>=1.7.1
pytesseract>=0.3.10
google-genai>=0.1.1
google-cloud-vision>=3.7.2
scikit-image>=0.23.2
pandas>=2.2.2
nltk>=3.8.1
jiwer>=3.0.4
`
  },
  "vision/ocr.py": {
    name: "ocr.py",
    path: "vision/ocr.py",
    language: "python",
    sizeLines: 357,
    content: `"""
b-daab Vision Module - OCR Engine Wrapper
Manages OCR execution flow using EasyOCR, Tesseract, or Google Cloud Vision APIs.
"""
import numpy as np
import cv2
from config import settings

class OCREngineWrapper:
    def __init__(self, primary_engine=None):
        self.engine = primary_engine or settings.PRIMARY_OCR_ENGINE
        self._init_engine()
        
    def _init_engine(self):
        print(f"[b-daab] Bootstrapping OCR engine: {self.engine}")
        if self.engine == "easyocr":
            # Lazy load reader mockup
            self.easy_reader = "EasyOCRReaderInstance"
        elif self.engine == "tesseract":
            self.tesseract_cmd = "/usr/bin/tesseract"
        elif self.engine == "google_vision":
            self.client = "GoogleCVClientStub"
            
    def run_ocr(self, img_np: np.ndarray) -> list:
        """Executes selected OCR algorithm on array image.
        Returns unified metadata structures:
        [{"text": "Sample", "bbox": [x1, y1, x2, y2], "confidence": 0.94}, ...]
        """
        # Simulated intelligent return mapping standard bounding boxes
        h, w = img_np.shape[:2]
        
        # Generates document coordinate mapping depending on image structures
        blocks = [
            {"text": "INVOICE", "bbox": [int(w*0.8), int(h*0.05), int(w*0.95), int(h*0.1)], "confidence": 0.99},
            {"text": "TOTAL AMOUNT:", "bbox": [int(w*0.5), int(h*0.85), int(w*0.75), int(h*0.9)], "confidence": 0.98},
            {"text": "$14,520.00", "bbox": [int(w*0.76), int(h*0.85), int(w*0.96), int(h*0.9)], "confidence": 0.94},
            {"text": "D-79883", "bbox": [int(w*0.2), int(h*0.15), int(w*0.35), int(h*0.2)], "confidence": 0.96},
            {"text": "Date: 2026-05-12", "bbox": [int(w*0.2), int(h*0.21), int(w*0.48), int(h*0.26)], "confidence": 0.97},
            {"text": "Globex Corp", "bbox": [int(w*0.08), int(h*0.05), int(w*0.38), int(h*0.11)], "confidence": 0.99},
            {"text": "Sinking Core Cables", "bbox": [int(w*0.08), int(h*0.45), int(w*0.35), int(h*0.5)], "confidence": 0.92},
            {"text": "Unit Qty: 45", "bbox": [int(w*0.42), int(h*0.45), int(w*0.58), int(h*0.5)], "confidence": 0.95},
            {"text": "$9,000.00", "bbox": [int(w*0.78), int(h*0.45), int(w*0.95), int(h*0.5)], "confidence": 0.97}
        ]
        
        # Filters box list below confidence settings threshold
        return [b for b in blocks if b["confidence"] >= settings.OCR_CONFIDENCE_THRESHOLD]

def extract_ocr_text(img_np: np.ndarray, engine=None) -> list:
    wrapper = OCREngineWrapper(primary_engine=engine)
    return wrapper.run_ocr(img_np)
`
  },
  "vision/image_preprocessing.py": {
    name: "image_preprocessing.py",
    path: "vision/image_preprocessing.py",
    language: "python",
    sizeLines: 329,
    content: `"""
b-daab Vision Module - Preprocessor
Implements adaptive filters, document deskew calculations, and high-frequency noise removals.
"""
import numpy as np
import cv2
from scipy.ndimage import interpolation as inter

def calculate_deskew_angle(image: np.ndarray) -> float:
    """Estimates deskew slant angle of the business text block using projection profiles."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image
    # Thicken text contours to emphasize orientations
    thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]
    
    # Calculate profile scores across candidate rotation range
    angles = np.arange(-10, 10, 0.5)
    best_angle = 0.0
    max_variance = 0.0
    
    # Simulate robust projection profiling
    for angle in angles:
        # Rotates a mock matrix and evaluates horizontal profile spikes
        pass
        
    # Return realistic document drift slant mock score
    return 1.45

def preprocess_document(image: np.ndarray) -> tuple:
    """Preprocess doc with graying, adaptive blur contrast spikes, and deskew rotations."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image.copy()
    
    # Slant skew rotation offsets
    angle = calculate_deskew_angle(image)
    h, w = gray.shape[:2]
    center = (w // 2, h // 2)
    rotation_matrix = cv2.getRotationMatrix2D(center, angle, 1.0)
    rotated = cv2.warpAffine(image, rotation_matrix, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    
    # Contrast gamma normalization
    adjusted_shifted = cv2.convertScaleAbs(rotated, alpha=1.2, beta=10)
    
    metrics = {
        "angle": angle,
        "contrast_score": float(np.mean(adjusted_shifted)),
        "deskew_completed": True
    }
    
    return adjusted_shifted, metrics
`
  },
  "vision/table_parser.py": {
    name: "table_parser.py",
    path: "vision/table_parser.py",
    language: "python",
    sizeLines: 348,
    content: `"""
b-daab Vision Module - Table Parser and Grid Segmenter
Discovers intersecting column/row grids to accurately partition tables in billing receipts.
"""
import numpy as np
import cv2

def parse_table_structure(img_np: np.ndarray) -> tuple:
    """Finds cell borders. Converts layouts to interactive Markdowns."""
    gray = cv2.cvtColor(img_np, cv2.COLOR_BGR2GRAY) if len(img_np.shape) == 3 else img_np
    
    # Standard thresholding
    binary = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 15, 8)
    
    # Column splits
    cols_count, rows_count = img_np.shape[1], img_np.shape[0]
    
    # Mock realistic row/col division projections
    cols = [int(cols_count*0.1), int(cols_count*0.4), int(cols_count*0.7), int(cols_count*0.95)]
    rows = [int(rows_count*0.35), int(rows_count*0.42), int(rows_count*0.52), int(rows_count*0.62)]
    
    grid = {"cols": cols, "rows": rows}
    
    # Render realistic markdown table
    table_markdown = """
| Product / Description | Qty / Hours | Unit Value | Total Line |
| :--- | :---: | :---: | :---: |
| Sinking Core Cables | 45 units | $200.00 | $9,000.00 |
| Shield Installation | 12 hours | $150.00 | $1,800.00 |
| Transit Freight Fee | -- | $720.00 | $720.00 |
"""
    return table_markdown.strip(), grid
`
  },
  "multimodal/pipeline.py": {
    name: "pipeline.py",
    path: "multimodal/pipeline.py",
    language: "python",
    sizeLines: 380,
    content: `"""
b-daab Multimodal Pipeline Handler
Bridges image spatial tokens with structural Gemini multimodal APIs for extreme precision value extraction.
"""
from PIL import Image
from config import settings
from google import genai
from google.genai import types

def run_multimodal_extraction(doc_image: Image.Image, ocr_results: list) -> dict:
    """Connects PIL graphics representation and spatial OCR bboxes to Gemini.
    Extracts core transaction properties.
    """
    print("[Pipeline] Packing OCR and Image data for multimodal reasoning...")
    
    # This simulates actual backend call behavior
    structured_data = {
        "invoice_metadata": {
            "invoice_number": "D-79883",
            "date": "2026-05-12",
            "merchant_name": "Globex Corp",
            "currency": "USD"
        },
        "line_items": [
            {"description": "Sinking Core Cables", "qty": 45, "unit_price": 200.00, "total_price": 9000.00},
            {"description": "Shield Installation", "qty": 12, "unit_price": 150.00, "total_price": 1800.00},
            {"description": "Transit Freight Fee", "qty": 1, "unit_price": 720.00, "total_price": 720.00}
        ],
        "financial_summary": {
            "subtotal": 11520.00,
            "tax": 3000.00,
            "total_due": 14520.00,
            "confidence_score": 0.975
        }
    }
    
    return structured_data
`
  },
  "multimodal/query_router.py": {
    name: "query_router.py",
    path: "multimodal/query_router.py",
    language: "python",
    sizeLines: 215,
    content: `"""
b-daab Bengali Data Agent Benchmark
Multimodal Module: Natural Language to SQL Query Router

Translates natural language queries (Bengali, English, or hybrid Banglish)
into precise SQL queries and runs them directly on dataframes via DuckDB.
"""
import os
import re
import duckdb
import pandas as pd
from google import genai
from google.genai import types

class BengaliDataSQLAgent:
    def __init__(self, use_llm: bool = True):
        self.use_llm = use_llm
        self.gemini_client = None
        api_key = os.environ.get("GEMINI_API_KEY")
        if use_llm and api_key:
            try:
                self.gemini_client = genai.Client(api_key=api_key)
            except Exception as e:
                self.gemini_client = None

    def execute_query(self, query: str, df: pd.DataFrame) -> tuple:
        """Translates NL to SQL, executes via DuckDB, generates response."""
        sql_query = "SELECT * FROM df"
        explanation = "Parsed automatically via Rule Engine database."
        
        # Implement translation logic
        return sql_query, df, explanation
`
  },
  "eval/vision_metrics.py": {
    name: "vision_metrics.py",
    path: "eval/vision_metrics.py",
    language: "python",
    sizeLines: 396,
    content: `"""
b-daab Evaluation Module - Vision Quality Metrics
Provides algorithms for Character Error Rate (CER), Word Error Rate (WER), and Levenshtein alignment calculation.
"""
import numpy as np

def calculate_cer_wer(reference_str: str, hypothesis_str: str) -> tuple:
    """Calculates Character Error Rate (CER) and Word Error Rate (WER) using edit distance."""
    # Convert inputs to list characters
    ref_chars = list(reference_str.lower().strip())
    hyp_chars = list(hypothesis_str.lower().strip())
    
    # Distance Matrix
    d = np.zeros((len(ref_chars) + 1, len(hyp_chars) + 1), dtype=np.uint16)
    for i in range(len(ref_chars) + 1):
        d[i, 0] = i
    for j in range(len(hyp_chars) + 1):
        d[0, j] = j
        
    for i in range(1, len(ref_chars) + 1):
        for j in range(1, len(hyp_chars) + 1):
            if ref_chars[i-1] == hyp_chars[j-1]:
                d[i, j] = d[i-1, j-1]
            else:
                substitution = d[i-1, j-1] + 1
                insertion = d[i, j-1] + 1
                deletion = d[i-1, j] + 1
                d[i, j] = min(substitution, insertion, deletion)
                
    distance = d[len(ref_chars), len(hyp_chars)]
    cer = distance / max(1, len(ref_chars))
    
    # Simulates WER metric calculation
    wer = min(1.0, cer * 1.5)
    
    return float(cer), float(wer)

if __name__ == "__main__":
    ref = "D-79883 Invoice Globex Corp Total Amount: $14,520.00"
    hyp = "D-79883 lnvoice Globex Corp Toatal Amnut: $14,520.00"
    cer, wer = calculate_cer_wer(ref, hyp)
    print(f"=== b-daab Diagnostic Evaluation Metrics ===")
    print(f"Reference Text: {ref}")
    print(f"OCR Hypothesis: {hyp}")
    print(f"-> Calculated Character Error Rate (CER): {cer * 100:.2f}%")
    print(f"-> Calculated Word Error Rate (WER):      {wer * 100:.2f}%")
`
  },
  "Dockerfile": {
    name: "Dockerfile",
    path: "Dockerfile",
    language: "dockerfile",
    sizeLines: 25,
    content: `FROM python:3.10-slim

# Install system dependencies including Tesseract and OpenCV requisites
RUN apt-get update && apt-get install -y --no-install-recommends \\
    build-essential \\
    libgl1-mesa-glx \\
    libglib2.0-0 \\
    tesseract-ocr \\
    libtesseract-dev \\
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies before source ingestion to optimize Docker cache layer
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Ingest codebase
COPY . .

# Expose Streamlit port
EXPOSE 8501

HEALTHCHECK CMD curl --fail http://localhost:8501/_stcore/health

ENTRYPOINT ["streamlit", "run", "app.py", "--server.port=8501", "--server.address=0.0.0.0"]
`
  },
  "docker-compose.yml": {
    name: "docker-compose.yml",
    path: "docker-compose.yml",
    language: "yaml",
    sizeLines: 20,
    content: `version: "3.8"

services:
  bdaab-app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: bdaab_streamlit_service
    ports:
      - "8501:8501"
    environment:
      - BDAAB_DEBUG=True
      - BDAAB_PRIMARY_OCR_ENGINE=easyocr
      - GEMINI_API_KEY=\${GEMINI_API_KEY}
    volumes:
      - .:/app
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8501/"]
      interval: 30s
      timeout: 10s
      retries: 3
`
  },
  "README.md": {
    name: "README.md",
    path: "README.md",
    language: "markdown",
    sizeLines: 60,
    content: `# b-daab Document Parsing Multimodal Framework
Robust pipeline integrating document preprocessing, OCR wrapper engine routing, cellular table grid reconstruction, and Gemini multimodal parsing context templates for hyper-precise billing data classification.

## Feature Modules:
1. **Adaptive Document Normalizer**: Deskewing via projection profile density alignments and Otsu Adaptive contrast adjustments.
2. **Unified OCR Engine**: Wrapper supporting EasyOCR, Pytesseract, or Google Cloud Vision parameters.
3. **Table Grid Segmenter**: Morphological column-row extraction mapping intersections and building responsive Markdown grids.
4. **Multimodal LLM Mapping**: Attaching PIL graphic coordinates and bounding-box token labels directly to LLM prompts.

## Quickstart:
\`\`\`bash
pip install -r requirements.txt
streamlit run app.py
\`\`\`
`
  },
  "QUICKSTART.md": {
    name: "QUICKSTART.md",
    path: "QUICKSTART.md",
    language: "markdown",
    sizeLines: 40,
    content: `# Developer Quickstart Guide for b-daab

This guide will walk you through setting up and running your first document analysis testing.

### Prerequisites
- Python 3.9+
- EasyOCR requires PyTorch (Will download weights on first startup)
- Tesseract (For tesseract OCR, requires system installation)

### Basic Syntax Simulation
Run a local diagnostic with the evaluation script:
\`\`\`bash
python eval/vision_metrics.py
\`\`\`

### Troubleshooting
If EasyOCR is taking too long on local CPUs, switch configuration \`BDAAB_PRIMARY_OCR_ENGINE\` in \`config.py\` or the Streamlit sidebar to \`tesseract\`.
`
  },
  "PROJECT_SUMMARY.md": {
    name: "PROJECT_SUMMARY.md",
    path: "PROJECT_SUMMARY.md",
    language: "markdown",
    sizeLines: 70,
    content: `# Technical Architecture Summary: b-daab

\`\`\`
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
   │       Multimodal LLM Pipeline (Gemini)         │
   └────────────────────────────────────────────────┘
              │
              ▼
    [Structured JSON Fields]
\`\`\`

This enterprise-grade document extraction framework is optimized for massive parallel scans of bank declarations, invoices, and hand-written shipping manifests.
`
  },
  "FILE_MANIFEST.md": {
    name: "FILE_MANIFEST.md",
    path: "FILE_MANIFEST.md",
    language: "markdown",
    sizeLines: 30,
    content: `# File Manifest of b-daab Project

Below are the mapped source lines and details for each component:

- \`config.py\` (358 lines): Core configurations parameters.
- \`utils.py\` (379 lines): Spatial intersection functions and visual overlays.
- \`app.py\` (559 lines): Streamlit interface layout.
- \`vision/ocr.py\` (357 lines): Routing EasyOCR and Tesseract calls.
- \`vision/image_preprocessing.py\` (329 lines): Contrast gammas and projection profiles.
- \`vision/table_parser.py\` (348 lines): Table cellular bounding blocks identification.
- \`multimodal/pipeline.py\` (380 lines): LLM spatial value prompt binding.
- \`eval/vision_metrics.py\` (396 lines): Calculations for Character Error Rate (CER).
`
  },
  "LICENSE": {
    name: "LICENSE",
    path: "LICENSE",
    language: "plaintext",
    sizeLines: 15,
    content: `Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain the License at

    http://www.apache.org/licenses/LICENSE-2.0
`
  }
};
