from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import json, sys, os

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from models.fake_detector import FakeProfileDetector
from backend.database import get_collection
from backend.auth import get_optional_user

router = APIRouter()
detector = FakeProfileDetector()

# In-memory history for demo
demo_history = []

class ProfileInput(BaseModel):
    name: str
    age: int
    occupation: str
    income: Optional[str] = ""
    education: Optional[str] = ""
    location: str
    bio: str
    contact_info: Optional[str] = ""
    profile_description: Optional[str] = ""
    social_links: Optional[str] = ""
    report_reason: Optional[str] = None

@router.post("/analyze")
async def analyze_profile(profile: ProfileInput, current_user: Optional[dict] = Depends(get_optional_user)):
    try:
        result = detector.analyze(profile.dict())
        
        scan_record = {
            "user_id": current_user["user_id"] if current_user else "anonymous",
            "input": profile.dict(),
            "result": result,
            "timestamp": datetime.utcnow().isoformat(),
            "reported": profile.report_reason is not None,
            "report_reason": profile.report_reason
        }
        
        collection = await get_collection("scans")
        if collection is not None:
            doc = scan_record.copy()
            doc["timestamp"] = datetime.utcnow()
            inserted = await collection.insert_one(doc)
            scan_record["id"] = str(inserted.inserted_id)
        else:
            scan_id = f"demo_{len(demo_history)+1}"
            scan_record["id"] = scan_id
            demo_history.append(scan_record)
        
        return {
            "success": True,
            "scan_id": scan_record.get("id"),
            "result": result,
            "timestamp": scan_record["timestamp"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/analyze/image")
async def analyze_image(file: UploadFile = File(...)):
    """Analyze uploaded profile image for fake indicators"""
    try:
        contents = await file.read()
        file_size = len(contents)
        
        # Placeholder image analysis logic
        image_result = {
            "image_analyzed": True,
            "file_name": file.filename,
            "file_size_kb": round(file_size / 1024, 2),
            "suspicious_indicators": [],
            "image_score": 0,
            "notes": []
        }
        
        # Heuristic checks
        if file_size < 10000:
            image_result["suspicious_indicators"].append("Very small file size - may be low quality stock image")
            image_result["image_score"] += 20
        
        if file.filename and any(kw in file.filename.lower() for kw in ["stock", "photo", "free", "download", "sample"]):
            image_result["suspicious_indicators"].append("Filename suggests stock photo")
            image_result["image_score"] += 30
        
        if not file.content_type or "image" not in file.content_type:
            image_result["suspicious_indicators"].append("Invalid or missing image format")
            image_result["image_score"] += 25
        
        if image_result["image_score"] == 0:
            image_result["notes"].append("No obvious image red flags detected")
            image_result["image_risk"] = "Low"
        elif image_result["image_score"] < 40:
            image_result["image_risk"] = "Medium"
        else:
            image_result["image_risk"] = "High"
        
        return {"success": True, "image_analysis": image_result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")

@router.post("/report/{scan_id}")
async def report_profile(scan_id: str, reason: str, current_user: Optional[dict] = Depends(get_optional_user)):
    collection = await get_collection("scans")
    if collection is not None:
        from bson import ObjectId
        try:
            await collection.update_one(
                {"_id": ObjectId(scan_id)},
                {"$set": {"reported": True, "report_reason": reason, "reported_at": datetime.utcnow()}}
            )
        except Exception:
            pass
    else:
        for record in demo_history:
            if record.get("id") == scan_id:
                record["reported"] = True
                record["report_reason"] = reason
    
    return {"success": True, "message": "Profile reported successfully", "scan_id": scan_id}
