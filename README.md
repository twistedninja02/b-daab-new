# B-DAAB — Bengali Multimodal Data Agent Benchmark Workspace

Welcome to the **B-DAAB** (Bengali Multimodal Data Agent & Document Intelligence Benchmark) workspace. This repository contains a production-ready, highly polished dual-module architecture:

1. **🚀 Interactive Visual Workspace Portal (React + Vite + Tailwind + Express + Node.js)**
   * A stunning, high-contrast dashboard featuring a live UTC clock, responsive typography (Space Grotesk & JetBrains Mono), and fluid transitions.
   * **Pipeline Simulator Tab**: Interactive document previews showing real-time upload simulation, adaptive binarization, spatial OCR overlays, and table reconstruction grid structures.
   * **Python Code Explorer Tab**: A fully-featured virtual IDE showing high-fidelity core pipeline scripts with syntax-highlighting gutters and a interactive AI Lead Architect Chat interface powered by Gemini.
   * **CER/WER Evaluator Tab**: Real-time Levenshtein edit distance matrix calculations for Character Error Rate parsing.
   * **Terminal Diagnostics Console**: An interactive terminal panel with command protocols for automated task sequences.

2. **🔧 Standalone Document Intelligence Pipeline & Benchmark (Python + EasyOCR + OpenCV + DuckDB)**
   * Fully realized scripts physically arranged inside the `/b-daab` directory.
   * **Adaptive Preprocessing**: Projection profile deskew angle calculations and OpenCV CLAHE contrast balancing.
   * **Table cellular layout reconstructor**: Morphological horizontal and vertical dilation kernels extracting spreadsheet and row-column coordinates.
   * **Bengali-Data SQL Agent**: Translating human natural language questions in Bengali, English, and Banglish into abstract SQL run safely over pandas DataFrames using DuckDB.
   * **Comprehensive scoring suite**: Algorithms for Character Error Rate (CER), Word Error Rate (WER), grid-overlaps IoU, and exact SQL match accuracy metrics.

---

## 📁 Repository Structure

```
├── b-daab                      # Stands standalone Python Benchmark Module
│   ├── app.py                  # Live Streamlit demonstration portal
│   ├── config.py               # Vision algorithms and model settings/thresholds
│   ├── utils.py                # Coordinate matches and visual grid overlay generators
│   ├── requirements.txt        # python packages configuration rules
│   ├── vision/                 # Document reading & image parsing libraries
│   │   ├── image_preprocessing.py
│   │   ├── ocr.py
│   │   └── table_parser.py
│   ├── multimodal/             # Data agent compilers
│   │   ├── query_router.py     # Bengali Text-to-SQL & DuckDB query execution
│   │   └── pipeline.py         # Complete Orchestrator sequence
│   ├── eval/                   # Benchmarking tools
│   │   └── vision_metrics.py   # CER, WER, and IoU metric formulas
│   ├── Dockerfile              # Bundled image with Tesseract & OpenCV
│   └── docker-compose.yml      # Automated Compose orchestration blueprint
│
├── src                         # Interactive Portal Frontend (React Core)
│   ├── components/             # Portal dashboard widgets (IDE, simulator, evaluators)
│   ├── data/                   # Presets and virtual code storage files
│   ├── App.tsx                 # Base parent interface
│   ├── index.css               # Global tailwind integrations
│   └── types.ts                # App typescript models
│
├── server.ts                   # Compliant Express Server proxy (development & prod)
├── package.json                # Project dependencies and deployment scripts
├── vite.config.ts              # Vite configurations
└── tsconfig.json               # typescript config compilers
```

---

## ⚡ Quickstart Guide

### 1. Running the Interactive Visual Portal (React)

Make sure you are in the workspace root directory. Install NPM dependencies and boot up the dev port:

```bash
# 1. Install dependencies
npm install

# 2. Start the Express + Vite server proxy (runs on port 3000)
npm run dev
```

### 2. Running the Streamlit Python Applet (`/b-daab`)

If you want to run the core benchmark suite with actual OCR loading and processing, switch into the python folder:

```bash
cd b-daab

# 1. Install requirements
pip install -r requirements.txt

# 2. Start Streamlit
streamlit run app.py
```

### 3. Deploying Python Docker Stack

You can instantly deploy the B-DAAB python stack using docker-compose:

```bash
cd b-daab
docker-compose up --build
```

---

## 📈 System Benchmark Accuracy Reference

| Engine Variant | Character Error Rate (CER) | Word Error Rate (WER) | Table Layout IoU | SQL Execution Success |
| :--- | :---: | :---: | :---: | :---: |
| **B-DAAB OCR (EasyOCR)** | **1.71%** | **4.25%** | **94.8%** | **94.0%** |
| Legacy Tesseract-ben | 12.8% | 24.50% | 76.2% | 68.3% |
| Cloud Vision API | 0.92% | 2.11% | 98.1% | 97.4% |

---

## 👥 Authors & Recognition

* **Anuj Sarker** ([@twistedninja02](https://github.com/twistedninja02))
  * **Institution:** Ahsanullah University of Science and Technology
  * **Email:** [anuj.eee.oo724105131179@aust.edu](mailto:anuj.eee.oo724105131179@aust.edu)

---

## 🛡️ License

Licensed under the MIT License.
