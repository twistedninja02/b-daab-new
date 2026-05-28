"""
b-daab Bengali Data Agent Benchmark
Vision Module: Image Preprocessing

Provides document normalization, noise suppression, CLAHE contrast adjustments,
and a mathematically robust Deskewing engine utilizing Projection Profile Variance.
"""

import numpy as np
import cv2
import math
from typing import Tuple, Dict, Any

def adjust_contrast_clahe(image: np.ndarray, clip_limit: float = 2.0, tile_grid_size: Tuple[int, int] = (8, 8)) -> np.ndarray:
    """
    Applies Contrast Limited Adaptive Histogram Equalization (CLAHE) to handle
    uneven illumination, shadows, and low-contrast scans.
    """
    if len(image.shape) == 3:
        # Convert to LAB space, apply CLAHE to L channel, then convert back
        lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=tile_grid_size)
        cl = clahe.apply(l)
        limg = cv2.merge((cl, a, b))
        return cv2.cvtColor(limg, cv2.COLOR_LAB2BGR)
    else:
        # Greyscale image CLAHE
        clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=tile_grid_size)
        return clahe.apply(image)

def calculate_deskew_angle(image: np.ndarray) -> float:
    """
    Estimates the skew/slant offset angle using an optimization scan 
    on Horizontal Projection Profile Variance. 
    This finds the angle at which horizontal rows of text are most aligned.
    """
    # Convert to grayscale first
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image.copy()
    
    # Rescale to a uniform width for speed
    h, w = gray.shape[:2]
    target_w = 600
    ratio = target_w / float(w)
    resized = cv2.resize(gray, (target_w, int(h * ratio)), interpolation=cv2.INTER_AREA)
    
    # Adaptive thresholding to isolate characters
    thresh = cv2.adaptiveThreshold(
        resized, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY_INV, 15, 9
    )
    
    # Search range from -15 to +15 degrees, with step of 0.5
    angles = np.arange(-15.0, 15.0, 0.5)
    best_angle = 0.0
    max_variance = 0.0
    
    # Evaluate projection profile variance at each angle
    for angle in angles:
        rot_matrix = cv2.getRotationMatrix2D((target_w / 2, int(h*ratio) / 2), angle, 1.0)
        rotated = cv2.warpAffine(
            thresh, rot_matrix, (target_w, int(h*ratio)), 
            flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=0
        )
        
        # Calculate row-by-row pixel sums (horizontal projection profile)
        row_sums = np.sum(rotated, axis=1)
        variance = np.var(row_sums)
        
        if variance > max_variance:
            max_variance = variance
            best_angle = angle
            
    # Return estimated angle if variance is significant, else default to 0.0
    return best_angle if max_variance > 5.0 else 0.0

def rotate_image(image: np.ndarray, angle: float) -> np.ndarray:
    """Rotates an image about its center by a specified angle in degrees, filling empty spaces with white."""
    if abs(angle) < 0.1:
        return image.copy()
        
    h, w = image.shape[:2]
    center = (w // 2, h // 2)
    
    # Get rotation matrix
    matrix = cv2.getRotationMatrix2D(center, angle, 1.0)
    
    # Calculate perfect border bounding coordinates to avoid cutting off rotated corners
    cos = np.abs(matrix[0, 0])
    sin = np.abs(matrix[0, 1])
    new_w = int((h * sin) + (w * cos))
    new_h = int((h * cos) + (w * sin))
    
    # Adjust rotation matrix to account for shifting
    matrix[0, 2] += (new_w / 2) - center[0]
    matrix[1, 2] += (new_h / 2) - center[1]
    
    # Rotate with bilinear interpolation and white background padding
    rotated = cv2.warpAffine(
        image, matrix, (new_w, new_h), 
        flags=cv2.INTER_CUBIC, 
        borderMode=cv2.BORDER_CONSTANT, 
        borderValue=(255, 255, 255) if len(image.shape) == 3 else 255
    )
    return rotated

def preprocess_document(image: np.ndarray, enable_deskew: bool = True) -> Tuple[np.ndarray, Dict[str, Any]]:
    """
    Applies complete preprocessing chain:
    1. Grayscale normalization
    2. Adaptive skew measurement and correction
    3. Bilateral filter for noise removal while keeping character edges crisp
    4. CLAHE contrast balance
    5. Adaptive thresholding for optimal binary visual representation.
    """
    # 1. Store original dimensions
    h, w = image.shape[:2]
    
    # 2. Deskew
    if enable_deskew:
        skew_angle = calculate_deskew_angle(image)
        normalized = rotate_image(image, skew_angle)
    else:
        skew_angle = 0.0
        normalized = image.copy()
        
    # 3. Enhance Contrast & Balance Luminance
    enhanced_color = adjust_contrast_clahe(normalized)
    
    # Convert to grayscale for thresholding & binary ops
    gray = cv2.cvtColor(enhanced_color, cv2.COLOR_BGR2GRAY) if len(enhanced_color.shape) == 3 else enhanced_color.copy()
    
    # 4. Bilateral Denoising (preserves text edges unlike standard Gaussian)
    denoised = cv2.bilateralFilter(gray, 9, 75, 75)
    
    # 5. Otsu or Adaptive Threshold for high contrast binarization
    binary = cv2.adaptiveThreshold(
        denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV, 15, 8
    )
    
    metrics = {
        "skew_angle": float(skew_angle),
        "mean_brightness": float(np.mean(gray)),
        "contrast_factor": float(np.std(gray)),
        "binarization_done": True,
        "original_dims": (w, h),
        "preprocessed_dims": (binary.shape[1], binary.shape[0])
    }
    
    # We return the clean RGB/BGR enhanced image for downstream visual models, and the dictionary
    return enhanced_color, metrics

if __name__ == "__main__":
    # Diagnostic dry run
    print("[Preprocessing Check] Initializing visual preprocessing test...")
    mock_src = np.zeros((400, 600, 3), dtype=np.uint8) + 220
    # draw a mock skewed line
    cv2.putText(mock_src, "B-DAAB Multimodal Bengali Agent Test Line", (50, 150), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (20, 20, 20), 2)
    # Rotate slightly
    rotated_mock = rotate_image(mock_src, 3.5)
    processed, meta = preprocess_document(rotated_mock)
    print(f"--- Diagnostic Output ---")
    print(f"Corrected Skew Angle: {meta['skew_angle']:.2f} degrees")
    print(f"Contrast factors standard deviation: {meta['contrast_factor']:.2f}")
