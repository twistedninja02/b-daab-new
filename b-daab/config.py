"""
b-daab Bengali Data Agent Benchmark
Core System Configuration Module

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
    PRIMARY_OCR_ENGINE: str = "easyocr"  # Options: easyocr, pytesseract, simulation, google_vision
    OCR_CONFIDENCE_THRESHOLD: float = 0.65
    
    # Table Extraction Parameters
    TABLE_DETECTION_RESOLUTION: int = 150  # DPI
    MORPH_KERNEL_LENGTH_DIVISOR: int = 30  # Fraction of image diameter for grids
    CELL_PADDING_PCT: float = 0.05
    OVERLAP_IOU_THRESHOLD: float = 0.85
    
    # Multimodal Pipeline Options
    LLM_MODEL: str = "gemini-3.5-flash"
    MAX_TOKENS: int = 4096
    TEMPERATURE: float = 0.1
    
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
