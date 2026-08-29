from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime, timedelta

from .database import get_db, engine
from .models import Booking
from .scoring import calculate_conversion_score, get_score_breakdown
from .risk_engine import identify_risk_factors
from .interventions import recommend_intervention

app = FastAPI(title="Booking-to-SPA Conversion Intelligence", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables
Booking.__table__.create(bind=engine, checkfirst=True)

# Dependency
def get_db():
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()

# ---------- API Endpoints ----------

@app.get("/api/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    """Get dashboard summary - Today's Booking Health"""
    bookings = db.query(Booking).all()
    
    total_bookings = len(bookings)
    active = [b for b in bookings if b.status not in ["Converted", "Released"]]
    
    # Risk distribution
    red_count = len([b for b in active if b.risk_level == "RED"])
    amber_count = len([b for b in active if b.risk_level == "AMBER"])
    green_count = len([b for b in active if b.risk_level == "GREEN"])
    
    # Score distribution
    high_score = len([b for b in active if b.conversion_score >= 70])
    medium_score = len([b for b in active if 40 <= b.conversion_score < 70])
    low_score = len([b for b in active if b.conversion_score < 40])
    
    # Units at risk of release
    at_risk = [b for b in active if b.risk_level == "RED" or b.conversion_score < 30]
    
    # Expected SPA cash flow (estimated)
    expected_cash = sum(b.booking_fee * 10 for b in active if b.conversion_score >= 60)  # 10x deposit as estimate
    
    return {
        "total_active_bookings": len(active),
        "total_bookings": total_bookings,
        "converted": len([b for b in bookings if b.status == "Converted"]),
        "released": len([b for b in bookings if b.status == "Released"]),
        "risk_distribution": {
            "RED": red_count,
            "AMBER": amber_count,
            "GREEN": green_count
        },
        "score_distribution": {
            "high": high_score,
            "medium": medium_score,
            "low": low_score
        },
        "units_at_risk": len(at_risk),
        "expected_spa_cashflow": round(expected_cash, 2),
        "projects": list(set(b.project_name for b in bookings))
    }


@app.get("/api/bookings")
def get_bookings(
    project: Optional[str] = None,
    status: Optional[str] = None,
    risk: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get bookings with optional filters"""
    query = db.query(Booking)
    
    if project:
        query = query.filter(Booking.project_name == project)
    if status:
        query = query.filter(Booking.status == status)
    if risk:
        query = query.filter(Booking.risk_level == risk)
    if search:
        query = query.filter(
            (Booking.buyer_name.ilike(f"%{search}%")) | 
            (Booking.unit_number.ilike(f"%{search}%")) |
            (Booking.booking_id.cast(String).ilike(f"%{search}%"))
        )
    
    bookings = query.order_by(Booking.booking_date.desc()).all()
    
    return [
        {
            "booking_id": str(b.booking_id),
            "project_name": b.project_name,
            "unit_number": b.unit_number,
            "buyer_name": b.buyer_name,
            "booking_date": b.booking_date.isoformat(),
            "booking_fee": float(b.booking_fee),
            "status": b.status,
            "loan_status": b.loan_status,
            "legal_status": b.legal_status,
            "documents_received_percentage": float(b.documents_received_percentage),
            "conversion_score": float(b.conversion_score),
            "risk_level": b.risk_level,
            "bank_name": b.bank_name,
            "spa_target_date": b.spa_target_date.isoformat() if b.spa_target_date else None
        }
        for b in bookings
    ]


@app.get("/api/bookings/{booking_id}")
def get_booking_detail(booking_id: str, db: Session = Depends(get_db)):
    """Get booking with full detail including score breakdown"""
    import uuid
    booking = db.query(Booking).filter(Booking.booking_id == uuid.UUID(booking_id)).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    breakdown = get_score_breakdown(booking)
    risks, risk_level = identify_risk_factors(booking)
    
    return {
        "booking_id": str(booking.booking_id),
        "project_name": booking.project_name,
        "unit_number": booking.unit_number,
        "buyer_name": booking.buyer_name,
        "booking_date": booking.booking_date.isoformat(),
        "booking_fee": float(booking.booking_fee),
        "status": booking.status,
        "sales_confidence": booking.sales_confidence,
        "sales_notes": booking.sales_notes,
        "loan_status": booking.loan_status,
        "loan_submission_date": booking.loan_submission_date.isoformat() if booking.loan_submission_date else None,
        "bank_name": booking.bank_name,
        "bank_last_update": booking.bank_last_update.isoformat() if booking.bank_last_update else None,
        "credit_confidence": booking.credit_confidence,
        "legal_status": booking.legal_status,
        "documents_received_percentage": float(booking.documents_received_percentage),
        "legal_confidence": booking.legal_confidence,
        "spa_target_date": booking.spa_target_date.isoformat() if booking.spa_target_date else None,
        "conversion_score": float(booking.conversion_score),
        "score_breakdown": breakdown,
        "risk_level": risk_level,
        "risk_factors": risks,
        "recommended_intervention": recommend_intervention(booking, risks, risk_level)
    }


@app.get("/api/exceptions")
def get_exceptions(db: Session = Depends(get_db)):
    """Get exceptions - bookings requiring attention"""
    bookings = db.query(Booking).filter(Booking.status.notin_(["Converted", "Released"])).all()
    
    critical = []
    warning = []
    on_track = []
    
    for b in bookings:
        item = {
            "booking_id": str(b.booking_id),
            "unit_number": b.unit_number,
            "buyer_name": b.buyer_name,
            "issue": " | ".join(identify_risk_factors(b)[0]),
            "risk_level": b.risk_level
        }
        if b.risk_level == "RED":
            critical.append(item)
        elif b.risk_level == "AMBER":
            warning.append(item)
        else:
            on_track.append(item)
    
    return {
        "critical": critical,
        "warning": warning,
        "on_track": on_track
    }


@app.get("/api/interventions")
def get_interventions(db: Session = Depends(get_db)):
    """Get all bookings requiring intervention"""
    bookings = db.query(Booking).filter(Booking.risk_level != "GREEN").all()
    
    result = []
    for b in bookings:
        risks, _ = identify_risk_factors(b)
        intervention = recommend_intervention(b, risks, b.risk_level)
        
        result.append({
            "booking_id": str(b.booking_id),
            "unit_number": b.unit_number,
            "buyer_name": b.buyer_name,
            "risk_level": b.risk_level,
            "risk_factors": risks,
            "recommended_intervention": intervention,
            "conversion_score": float(b.conversion_score)
        })
    
    return sorted(result, key=lambda x: (x["risk_level"] == "RED", -x["conversion_score"]))


@app.post("/api/bookings/{booking_id}/intervene")
def update_intervention(booking_id: str, action: str, notes: str = "", db: Session = Depends(get_db)):
    """Record intervention action"""
    import uuid
    booking = db.query(Booking).filter(Booking.booking_id == uuid.UUID(booking_id)).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Update status based on action
    if action == "RELEASE":
        booking.status = "Released"
    elif action == "ESCALATE":
        booking.sales_notes = f"ESCALATED: {notes}" if notes else "ESCALATED"
    elif action == "FOLLOW_UP":
        booking.last_contact_date = date.today()
        booking.sales_notes = f"Follow-up: {notes}" if notes else "Follow-up"
    
    db.commit()
    return {"status": "updated", "booking_id": booking_id, "action": action}


# ---------- Seed Data ----------

@app.on_event("startup")
def seed_data():
    """Seed demo data"""
    db = Session(engine)
    
    if db.query(Booking).count() > 0:
        db.close()
        return
    
    import uuid
    
    demo_bookings = [
        {
            "project_name": "Tower A",
            "unit_number": "12-05",
            "buyer_name": "Ahmad bin Abdullah",
            "booking_date": date(2026, 7, 15),
            "booking_fee": 15000,
            "status": "Pending Loan",
            "sales_confidence": 8,
            "loan_status": "Under Review",
            "loan_submission_date": date(2026, 7, 20),
            "bank_name": "Bank B",
            "bank_last_update": date(2026, 8, 10),
            "credit_confidence": 7,
            "legal_status": "Drafting",
            "documents_received_percentage": 80,
            "legal_confidence": 6,
            "spa_target_date": date(2026, 9, 15)
        },
        {
            "project_name": "Tower A",
            "unit_number": "14-08",
            "buyer_name": "Siti Aminah",
            "booking_date": date(2026, 7, 25),
            "booking_fee": 12000,
            "status": "Docs Required",
            "sales_confidence": 5,
            "loan_status": "Not Submitted",
            "credit_confidence": 4,
            "legal_status": "Not Started",
            "documents_received_percentage": 40,
            "legal_confidence": 4,
            "spa_target_date": date(2026, 9, 30)
        },
        {
            "project_name": "Tower A",
            "unit_number": "09-12",
            "buyer_name": "Raj Kumar",
            "booking_date": date(2026, 6, 25),
            "booking_fee": 18000,
            "status": "Pending Loan",
            "sales_confidence": 2,
            "loan_status": "Rejected",
            "credit_confidence": 2,
            "legal_status": "Review",
            "documents_received_percentage": 100,
            "legal_confidence": 3,
            "spa_target_date": date(2026, 8, 30)
        },
        {
            "project_name": "Tower B",
            "unit_number": "03-01",
            "buyer_name": "Tan Wei Ming",
            "booking_date": date(2026, 8, 5),
            "booking_fee": 10000,
            "status": "Active",
            "sales_confidence": 7,
            "loan_status": "Submitted",
            "loan_submission_date": date(2026, 8, 10),
            "bank_name": "Bank A",
            "bank_last_update": date(2026, 8, 15),
            "credit_confidence": 6,
            "legal_status": "Drafting",
            "documents_received_percentage": 70,
            "legal_confidence": 6,
            "spa_target_date": date(2026, 10, 15)
        },
        {
            "project_name": "Tower B",
            "unit_number": "05-10",
            "buyer_name": "Lim Mei Ling",
            "booking_date": date(2026, 7, 10),
            "booking_fee": 14000,
            "status": "Pending Loan",
            "sales_confidence": 4,
            "loan_status": "Under Review",
            "loan_submission_date": date(2026, 7, 12),
            "bank_name": "Bank C",
            "bank_last_update": date(2026, 8, 1),
            "credit_confidence": 5,
            "legal_status": "Review",
            "documents_received_percentage": 60,
            "legal_confidence": 5,
            "spa_target_date": date(2026, 9, 30)
        },
        {
            "project_name": "Tower B",
            "unit_number": "08-03",
            "buyer_name": "Mohd Hafiz",
            "booking_date": date(2026, 8, 1),
            "booking_fee": 11000,
            "status": "Active",
            "sales_confidence": 9,
            "loan_status": "Conditional",
            "loan_submission_date": date(2026, 8, 3),
            "bank_name": "Bank B",
            "bank_last_update": date(2026, 8, 14),
            "credit_confidence": 8,
            "legal_status": "Ready",
            "documents_received_percentage": 95,
            "legal_confidence": 8,
            "spa_target_date": date(2026, 9, 20)
        }
    ]
    
    for data in demo_bookings:
        booking = Booking(**data)
        # Calculate score and risk
        booking.conversion_score = calculate_conversion_score(booking)
        risks, risk_level = identify_risk_factors(booking)
        booking.risk_level = risk_level
        booking.risk_factors = " | ".join(risks)
        booking.recommended_intervention = recommend_intervention(booking, risks, risk_level)
        db.add(booking)
    
    db.commit()
    db.close()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)