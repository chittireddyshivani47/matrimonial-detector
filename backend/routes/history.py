from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
from datetime import datetime
import sys, os

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from backend.database import get_collection
from backend.auth import get_current_user, get_optional_user
from backend.routes.analyze import demo_history

router = APIRouter()

@router.get("/history")
async def get_history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    current_user: Optional[dict] = Depends(get_optional_user)
):
    skip = (page - 1) * limit
    user_id = current_user["user_id"] if current_user else "anonymous"
    
    collection = await get_collection("scans")
    if collection is not None:
        cursor = collection.find({"user_id": user_id}).sort("timestamp", -1).skip(skip).limit(limit)
        records = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            if isinstance(doc.get("timestamp"), datetime):
                doc["timestamp"] = doc["timestamp"].isoformat()
            records.append(doc)
        total = await collection.count_documents({"user_id": user_id})
    else:
        user_records = [r for r in demo_history if r.get("user_id") == user_id]
        user_records.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
        records = user_records[skip:skip+limit]
        total = len(user_records)
    
    return {
        "success": True,
        "data": records,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit
    }

@router.get("/history/{scan_id}")
async def get_scan_detail(scan_id: str, current_user: Optional[dict] = Depends(get_optional_user)):
    collection = await get_collection("scans")
    if collection is not None:
        from bson import ObjectId
        try:
            doc = await collection.find_one({"_id": ObjectId(scan_id)})
            if doc:
                doc["id"] = str(doc.pop("_id"))
                return {"success": True, "data": doc}
        except Exception:
            pass
    else:
        for record in demo_history:
            if record.get("id") == scan_id:
                return {"success": True, "data": record}
    
    raise HTTPException(status_code=404, detail="Scan not found")

@router.get("/stats")
async def get_stats(current_user: Optional[dict] = Depends(get_optional_user)):
    user_id = current_user["user_id"] if current_user else "anonymous"
    collection = await get_collection("scans")
    
    if collection is not None:
        total = await collection.count_documents({"user_id": user_id})
        high_risk = await collection.count_documents({"user_id": user_id, "result.risk_level": "High"})
        medium_risk = await collection.count_documents({"user_id": user_id, "result.risk_level": "Medium"})
        low_risk = await collection.count_documents({"user_id": user_id, "result.risk_level": "Low"})
        reported = await collection.count_documents({"user_id": user_id, "reported": True})
    else:
        user_records = [r for r in demo_history if r.get("user_id") == user_id]
        total = len(user_records)
        high_risk = sum(1 for r in user_records if r.get("result", {}).get("risk_level") == "High")
        medium_risk = sum(1 for r in user_records if r.get("result", {}).get("risk_level") == "Medium")
        low_risk = sum(1 for r in user_records if r.get("result", {}).get("risk_level") == "Low")
        reported = sum(1 for r in user_records if r.get("reported"))
    
    return {
        "success": True,
        "stats": {
            "total_scans": total,
            "high_risk": high_risk,
            "medium_risk": medium_risk,
            "low_risk": low_risk,
            "reported": reported,
            "detection_rate": round((high_risk + medium_risk) / total * 100, 1) if total > 0 else 0
        }
    }
