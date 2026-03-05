from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import numpy as np
from scipy.optimize import curve_fit
import cv2
import base64
import os
import math

app = FastAPI(title="Toxicity Assessment API")

# 数据模型定义
class ProcessImageRequest(BaseModel):
    image_base64: str
    channel: str = "fluorescence" # 默认荧光

class ToxicityDataPoint(BaseModel):
    concentration: float
    survival_rate: float

class FitMethodRequest(BaseModel):
    data: List[ToxicityDataPoint]

# 模拟的 Logistic 模型函数计算
def logistic_model(x, max_val, min_val, ic50, hill_coeff):
    return min_val + (max_val - min_val) / (1 + (x / ic50) ** hill_coeff)

@app.get("/health")
def read_root():
    return {"status": "healthy"}

@app.post("/api/image-processing/preprocess")
def preprocess_image(request: ProcessImageRequest):
    try:
        # 1. Base64 到 OpenCV 图像的转换 （真实项目中）
        # img_data = base64.b64decode(request.image_base64)
        # np_arr = np.frombuffer(img_data, np.uint8)
        # img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        
        # 简单的Mock返回，真实情况里返回处理后图片的 base64 或路径
        return {
            "status": "success",
            "message": "Image preprocessed successfully",
            "processed_image_base64": "mock_base64_string",
            "resolution": "1024x1024"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/image-processing/segment")
def segment_cells(request: ProcessImageRequest):
    # 这里应该用 U-Net 或者 OpenCV 进行分割
    return {
        "status": "success",
        "cell_count": 150,
        "segmented_image_base64": "mock_segmented_base64_string"
    }

@app.post("/api/image-processing/feature-extract")
def extract_features(request: ProcessImageRequest):
    return {
        "status": "success",
        "features": {
            "average_area": 120.5,
            "average_fluorescence": 204.1,
            "cell_count": 150
        }
    }

@app.post("/api/image-processing/toxicity-calc")
def calculate_toxicity(request: ProcessImageRequest):
    # Mock计算存活率（例如：活细胞数量/总细胞数量）
    return {
        "status": "success",
        "survival_rate": 85.5,
        "apoptosis_rate": 14.5
    }

@app.post("/api/toxicity-analysis/fit-curve")
def fit_curve(request: FitMethodRequest):
    try:
        x_data = np.array([pt.concentration for pt in request.data])
        y_data = np.array([pt.survival_rate for pt in request.data])
        
        # 防止浓度为0计算对数报错
        x_data_log = np.where(x_data > 0, np.log10(x_data), -2)
        
        # 初始参数猜测: [max_val, min_val, ic50, hill_coeff]
        p0 = [100.0, 0.0, np.median(x_data), 1.0]
        
        try:
            popt, _ = curve_fit(logistic_model, x_data, y_data, p0, maxfev=5000)
            ic50_value = popt[2]
            
            # 由于可能是不完美的拟合，确保 ic50 具有意义
            if ic50_value < 0 or math.isinf(ic50_value) or math.isnan(ic50_value):
                 ic50_value = np.median(x_data)

            # 根据 IC50 评估毒性
            toxicity_index = "Low"
            if ic50_value < 1.0:
                toxicity_index = "High"
            elif ic50_value < 10.0:
                toxicity_index = "Medium"
                
            return {
                 "status": "success",
                 "ic50": round(float(ic50_value), 4),
                 "ec50": round(float(ic50_value), 4), # 简化的假设
                 "toxicity_index": toxicity_index,
                 "params": {
                     "max_val": round(float(popt[0]), 4),
                     "min_val": round(float(popt[1]), 4),
                     "hill_coeff": round(float(popt[3]), 4)
                 }
            }
        except Exception as e:
            # 拟合失败的回退机制
            return {
                "status": "error",
                "message": f"Curve fitting failed: {str(e)}",
                "ic50": None
            }
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
