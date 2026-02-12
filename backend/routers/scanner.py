from fastapi import APIRouter, Depends, HTTPException
from ai_engine import ai_engine
import schemas

router = APIRouter(prefix="/scanner", tags=["scanner"])

@router.post("/scan-url", response_model=schemas.UrlScanResponse)
def scan_url(request: schemas.UrlScanRequest):
    try:
        analysis = ai_engine.analyze_url(request.url)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"URL Analysis Failed: {str(e)}")
