"""
b-daab Bengali Data Agent Benchmark
Multimodal Module: Full Multimodal Pipeline Orchestrator

Synthesizes the preprocessing sequence, unified OCR bounding box coordinates extraction,
table cellular layout grid reconstruction, and DuckDB BengaliText-to-SQL data agents
into a single cohesive system execution loop.
"""

import numpy as np
import pandas as pd
from PIL import Image
import logging
from typing import Dict, Any, Tuple, Optional

# Relative module imports
from vision.image_preprocessing import preprocess_document
from vision.ocr import extract_ocr_text
from vision.table_parser import parse_table_structure
from multimodal.query_router import BengaliDataSQLAgent

logger = logging.getLogger("b-daab.multimodal.pipeline")

class BDaabMultimodalPipeline:
    def __init__(self, ocr_engine: str = "simulation", use_llm: bool = True):
        self.ocr_engine = ocr_engine
        self.use_llm = use_llm
        self.sql_agent = BengaliDataSQLAgent(use_llm=use_llm)

    def process_document(
        self, 
        image_source: Any, 
        enable_preprocessing: bool = True,
        reconstruct_tables: bool = True
    ) -> Dict[str, Any]:
        """
        Executes raw document analysis:
        1. Loads source image array.
        2. Normalizes contrast and angle tilts (Preprocessing).
        3. Isolates text coordinates (OCR).
        4. Isolates grid lines and cell matrices (Table Parser).
        """
        # Convert diverse source elements (path strings, PIL Images, or arrays) into OpenCV BGR
        if isinstance(image_source, str):
            cv_img = cv2.imread(image_source)
            if cv_img is None:
                raise FileNotFoundError(f"Could not load image at {image_source}")
        elif isinstance(image_source, Image.Image):
            cv_img = cv2.cvtColor(np.array(image_source), cv2.COLOR_RGB2BGR)
        elif isinstance(image_source, np.ndarray):
            cv_img = image_source.copy()
        else:
            raise TypeError("Unsupported image source format. Ensure PIL.Image or OpenCV array.")

        # Stage 1: Preprocessing
        if enable_preprocessing:
            logger.info("Executing Preprocessing: Denoise, CLAHE contrast balance, and projection profile deskew.")
            processed, prep_metrics = preprocess_document(cv_img, enable_deskew=True)
        else:
            processed = cv_img.copy()
            prep_metrics = {"skew_angle": 0.0, "binarization_done": False}

        # Stage 2: OCR Extractor
        logger.info(f"Executing OCR extraction via engine backend: {self.ocr_engine}")
        ocr_blocks = extract_ocr_text(processed, engine=self.ocr_engine)

        # Stage 3: Table Layout parsing
        table_markdown = ""
        grids = {"cols": [], "rows": []}
        df = pd.DataFrame()

        if reconstruct_tables:
            logger.info("Reconstructing structural layouts and column-row alignments.")
            table_markdown, grids, df = parse_table_structure(processed, ocr_blocks)

        pipeline_results = {
            "preprocessed_image": processed,
            "preprocessing_metrics": prep_metrics,
            "ocr_blocks": ocr_blocks,
            "table_markdown": table_markdown,
            "table_grids": grids,
            "parsed_dataframe": df
        }
        
        return pipeline_results

    def query_pipeline(self, pipeline_results: Dict[str, Any], user_query: str) -> Dict[str, Any]:
        """
        Takes previously compiled pipeline results and executes a natural language query over them.
        """
        df = pipeline_results.get("parsed_dataframe")
        if df is None or df.empty:
            # Create a simple placeholder dataframe from OCR lines if table parsing was skipped
            ocr_text_list = [block["text"] for block in pipeline_results.get("ocr_blocks", [])]
            df = pd.DataFrame(ocr_text_list, columns=["Extracted_Text_Content"])

        # Translate NLP query to SQL, execute on DataFrame via DuckDB, parse responses
        sql_query, result_df, explanation = self.sql_agent.execute_query(user_query, df)

        query_output = {
            "sql_query": sql_query,
            "query_results_df": result_df,
            "natural_language_explanation": explanation
        }

        return query_output

if __name__ == "__main__":
    print("[Pipeline Framework Check] testing full multidimensional routing sequence...")
    # Form dummy canvas
    canvas = np.zeros((800, 1000, 3), dtype=np.uint8) + 248
    
    # Run Orchestrator
    orchestrator = BDaabMultimodalPipeline(ocr_engine="simulation", use_llm=False)
    results = orchestrator.process_document(canvas)
    
    print("\n--- Document Preprocessed Metrics ---")
    print(results["preprocessing_metrics"])
    print(f"Total Text Blocks localized: {len(results['ocr_blocks'])}")
    
    # Query Data Agent Benchmark
    q_out = orchestrator.query_pipeline(results, "Highest total price তামা ক্যাবল এর জন্য কত?")
    print("\n--- Data Agent SQL Translation Outputs ---")
    print(f"Generated executing SQL: {q_out['sql_query']}")
    print(f"DuckDB outputs shape: {q_out['query_results_df'].shape}")
    print(f"Response explanation language:\n{q_out['natural_language_explanation']}")
