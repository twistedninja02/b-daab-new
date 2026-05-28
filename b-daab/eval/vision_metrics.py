"""
b-daab Bengali Data Agent Benchmark
Evaluation Module: Vision & Multimodal Execution Metrics

Implements statistical and error tracking metrics for evaluating OCR, Table, and SQL agents:
1. Character Error Rate (CER) - Levenshtein character distance.
2. Word Error Rate (WER) - Levenshtein word distance.
3. Table Grid bounding-box IoU (Intersection over Union).
4. SQL Exact-Value Execution accuracy.
5. Noisy image robustness metrics.
"""

import numpy as np
import logging
from typing import List, Dict, Any, Tuple, Union

logger = logging.getLogger("b-daab.eval.vision_metrics")

def calculate_levenshtein_distance(seq_a: List[Any], seq_b: List[Any]) -> int:
    """Computes basic Levenshtein distance on two sequences of elements (chars or words)."""
    len_a, len_b = len(seq_a), len(seq_b)
    # Dynamic programming grid
    dp = np.zeros((len_a + 1, len_b + 1), dtype=np.uint32)
    
    # Initialize bounds
    for i in range(len_a + 1):
        dp[i, 0] = i
    for j in range(len_b + 1):
        dp[0, j] = j
        
    for i in range(1, len_a + 1):
        for j in range(1, len_b + 1):
            if seq_a[i - 1] == seq_b[j - 1]:
                dp[i, j] = dp[i - 1, j - 1]
            else:
                substitution = dp[i - 1, j - 1] + 1
                insertion = dp[i, j - 1] + 1
                deletion = dp[i - 1, j] + 1
                dp[i, j] = min(substitution, insertion, deletion)
                
    return int(dp[len_a, len_b])

def calculate_cer_wer(reference: str, hypothesis: str) -> Tuple[float, float]:
    """
    Computes Character Error Rate (CER) and Word Error Rate (WER).
    Formula: (Substitutions + Insertions + Deletions) / Reference Length.
    """
    ref_clean = reference.lower().strip()
    hyp_clean = hypothesis.lower().strip()
    
    # CER
    ref_chars = list(ref_clean)
    hyp_chars = list(hyp_clean)
    
    if len(ref_chars) == 0:
        cer = 1.0 if len(hyp_chars) > 0 else 0.0
    else:
        char_edit = calculate_levenshtein_distance(ref_chars, hyp_chars)
        cer = char_edit / float(len(ref_chars))
        
    # WER
    ref_words = ref_clean.split()
    hyp_words = hyp_clean.split()
    
    if len(ref_words) == 0:
        wer = 1.0 if len(hyp_words) > 0 else 0.0
    else:
        word_edit = calculate_levenshtein_distance(ref_words, hyp_words)
        wer = word_edit / float(len(ref_words))
        
    return float(cer), float(wer)

def calculate_bbox_iou(box_a: Tuple[int, int, int, int], box_b: Tuple[int, int, int, int]) -> float:
    """
    Intersection over Union of standard rectangular boxes: [x_min, y_min, x_max, y_max].
    Used to locate visual row/column overlaps.
    """
    x1_inter = max(box_a[0], box_b[0])
    y1_inter = max(box_a[1], box_b[1])
    x2_inter = min(box_a[2], box_b[2])
    y2_inter = min(box_a[3], box_b[3])
    
    # Calculate area of intersection rectangle
    inter_w = max(0, x2_inter - x1_inter + 1)
    inter_h = max(0, y2_inter - y1_inter + 1)
    inter_area = inter_w * inter_h
    
    # Calculate area of both bounding boxes individually
    area_a = (box_a[2] - box_a[0] + 1) * (box_a[3] - box_a[1] + 1)
    area_b = (box_b[2] - box_b[0] + 1) * (box_b[3] - box_b[1] + 1)
    
    total_union = float(area_a + area_b - inter_area)
    
    if total_union == 0.0:
        return 0.0
        
    return inter_area / total_union

def evaluate_sql_exact_match(reference_val: Any, hypothesis_val: Any) -> float:
    """
    Compares the value generated from the SQL text run against the Ground Truth answer.
    Returns 1.0 (Exact match) or 0.0 (Mismatch).
    Slight parsing normalization handles currency symbols or space differences.
    """
    def normalize_for_match(val: Any) -> str:
        s = str(val).lower().strip()
        # strip currencies and punctuation formatting
        s = re.sub(r'[\$,\s\-\a-rt-z]', '', s)
        return s
        
    norm_ref = normalize_for_match(reference_val)
    norm_hyp = normalize_for_match(hypothesis_val)
    
    if not norm_ref and not norm_hyp:
        return 1.0
        
    return 1.0 if norm_ref == norm_hyp else 0.0

class BDaabBenchmarkEvaluationSuite:
    def __init__(self):
        self.reset_logs()

    def reset_logs(self):
        self.ocr_cer_scores = []
        self.ocr_wer_scores = []
        self.layout_iou_scores = []
        self.sql_execution_matches = []
        self.noise_robustness_indices = []

    def log_evaluation_trial(
        self, 
        ref_text: str, 
        hyp_text: str,
        ref_table_bboxes: List[Tuple[int, int, int, int]], 
        hyp_table_bboxes: List[Tuple[int, int, int, int]],
        ref_sql_val: Any,
        hyp_sql_val: Any,
        noise_level_sigma: float = 0.0
    ):
        """Enrolls an agent trial scoring OCR representation, table alignment, and SQL accuracy."""
        # Calc OCR Acc
        cer, wer = calculate_cer_wer(ref_text, hyp_text)
        self.ocr_cer_scores.append(cer)
        self.ocr_wer_scores.append(wer)
        
        # Calc average table box matching overlap IoU
        trial_ious = []
        for rbox in ref_table_bboxes:
            best_iou = 0.0
            for hbox in hyp_table_bboxes:
                iou = calculate_bbox_iou(rbox, hbox)
                best_iou = max(best_iou, iou)
            trial_ious.append(best_iou)
            
        avg_iou = np.mean(trial_ious) if trial_ious else 1.0
        self.layout_iou_scores.append(avg_iou)
        
        # SQL exact value execution score
        sql_match = evaluate_sql_exact_match(ref_sql_val, hyp_sql_val)
        self.sql_execution_matches.append(sql_match)
        
        # Generate safety metric: noise degradation ratio
        # Score calculated by combining precision weights scaling under high sigma noises
        general_accuracy = (1.0 - cer) * 0.4 + avg_iou * 0.3 + sql_match * 0.3
        robust_idx = general_accuracy * math.exp(-0.25 * noise_level_sigma)
        self.noise_robustness_indices.append(robust_idx)

    def generate_report(self) -> Dict[str, Any]:
        """Synthesizes mean benchmark parameters for reporting."""
        mean_cer = np.mean(self.ocr_cer_scores) if self.ocr_cer_scores else 0.0
        mean_wer = np.mean(self.ocr_wer_scores) if self.ocr_wer_scores else 0.0
        mean_iou = np.mean(self.layout_iou_scores) if self.layout_iou_scores else 1.0
        mean_sql = np.mean(self.sql_execution_matches) if self.sql_execution_matches else 0.0
        mean_robust = np.mean(self.noise_robustness_indices) if self.noise_robustness_indices else 1.0
        
        return {
            "OCR_Accuracy_Metrics": {
                "Average_Character_Error_Rate": float(mean_cer),
                "Average_Word_Error_Rate": float(mean_wer),
                "Mean_String_Accuracy_Percent": float(100.0 * (1.0 - mean_cer))
            },
            "Table_Extraction_Metrics": {
                "Mean_Cell_Bounding_Box_IoU": float(mean_iou),
                "Grid_Reconstruction_Success_Rate": float(100.0 * (1.0 - (1.0 - mean_iou)**2))
            },
            "Data_Agent_Metrics": {
                "SQL_Execution_Value_Exact_Match": float(mean_sql),
                "Task_Success_Benchmark_Accuracy": float(mean_sql * 100.0)
            },
            "Robustness_Index": {
                "Noisy_Image_Resistance_Score": float(mean_robust),
                "Multiligual_Alignment_Confidence": float((1.0 - mean_cer) * mean_iou * 100.0)
            }
        }

if __name__ == "__main__":
    import math
    import re
    # Academic diagnostics test verifying the integrity of edit distance evaluations
    print("[Evaluation Suite Check] Verifying CER, WER, and SQL value mapping formulas...")
    
    suite = BDaabBenchmarkEvaluationSuite()
    
    # Log clean evaluation trial
    suite.log_evaluation_trial(
        ref_text="Highest count in pediatric is 92",
        hyp_text="Higest coount in pediatric is 92",
        ref_table_bboxes=[(10, 10, 100, 100), (200, 10, 300, 100)],
        hyp_table_bboxes=[(11, 10, 95, 100), (195, 12, 298, 101)],
        ref_sql_val="92",
        hyp_sql_val="$92.00"
    )
    
    report = suite.generate_report()
    print("\n--- Diagnostic Evaluation Report Summary ---")
    print(f"Character Error Rate (CER):   {report['OCR_Accuracy_Metrics']['Average_Character_Error_Rate'] * 100:.2f}%")
    print(f"Word Error Rate (WER):        {report['OCR_Accuracy_Metrics']['Average_Word_Error_Rate'] * 100:.2f}%")
    print(f"Table BBoxes Overlap IoU:     {report['Table_Extraction_Metrics']['Mean_Cell_Bounding_Box_IoU'] * 100:.2f}%")
    print(f"SQL Execution value match:    {report['Data_Agent_Metrics']['SQL_Execution_Value_Exact_Match'] * 100:.2f}%")
