"""
b-daab Bengali Data Agent Benchmark
Auxiliary Utilities Module

Covers coordinate conversions, image conversions, metric visualizations, and file writing.
"""

import re
import numpy as np
import cv2
from PIL import Image
import json

def convert_to_opencv(image_source):
    """Converts various image formats into standard OpenCV functional BGR layout."""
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
    
    total_union = float(boxAArea + boxBArea - interArea)
    if total_union == 0.0:
        return 0.0
        
    iou = interArea / total_union
    return iou

def sanitize_json_output(raw_string: str) -> dict:
    """Uses regex boundaries to extract clean JSON blocks from raw LLM responses."""
    try:
        # Fast parse
        return json.loads(raw_string)
    except json.JSONDecodeError:
        pass
        
    pattern = r"\s*\{.*\}\s*"
    match = re.search(pattern, raw_string, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass
            
    # Try array structures
    array_pattern = r"\s*\[.*\]\s*"
    match_arr = re.search(array_pattern, raw_string, re.DOTALL)
    if match_arr:
        try:
            return json.loads(match_arr.group(0))
        except json.JSONDecodeError:
            pass
            
    return {"error": "Failed to parse json output", "raw": raw_string}

def draw_visual_grid(img: np.ndarray, vertical_lines, horizontal_lines, color=(0, 255, 0), thickness=2) -> np.ndarray:
    """Overlays visual grid lines on table document previews."""
    canvas = img.copy()
    for x in vertical_lines:
        cv2.line(canvas, (int(x), 0), (int(x), img.shape[0]), color, thickness)
    for y in horizontal_lines:
        cv2.line(canvas, (0, int(y)), (img.shape[1], int(y)), color, thickness)
    return canvas

print("[BDAAB UTILS] Helpers of deskewing, bbox matching and sanitizations compiled.")
