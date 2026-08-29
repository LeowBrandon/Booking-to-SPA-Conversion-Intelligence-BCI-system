from sqlalchemy import Column, String, Integer, Date, DateTime, Text, DECIMAL
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
import uuid

Base = declarative_base()


class Booking(Base):
    __tablename__ = "bookings"

    # Core identifiers
    # Store UUID as a string so it works with SQLite
    booking_id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )
    project_name = Column(String(200), nullable=False)
    unit_number = Column(String(50), nullable=False)
    buyer_name = Column(String(200), nullable=False)
    booking_date = Column(Date, nullable=False)
    booking_fee = Column(DECIMAL(12, 2), default=0)
    status = Column(
        String(30),
        default="Active"
    )  # Active, Pending Loan, Docs Required, SPA Ready, Converted, Released

    # Sales data
    sales_confidence = Column(Integer, default=5)  # 1-10
    sales_notes = Column(Text)
    last_contact_date = Column(Date)

    # Credit data
    loan_status = Column(
        String(30),
        default="Not Submitted"
    )  # Not Submitted, Under Review, Conditional, Approved, Rejected
    loan_submission_date = Column(Date)
    bank_name = Column(String(200))
    bank_last_update = Column(Date)
    credit_confidence = Column(Integer, default=5)  # 1-10

    # Legal data
    legal_status = Column(
        String(30),
        default="Not Started"
    )  # Not Started, Drafting, Review, Ready, Signed
    documents_received_percentage = Column(DECIMAL(5, 2), default=0)
    legal_confidence = Column(Integer, default=5)  # 1-10
    spa_target_date = Column(Date)

    # System data
    conversion_score = Column(DECIMAL(5, 2), default=0)
    risk_level = Column(
        String(10),
        default="GREEN"
    )  # RED, AMBER, GREEN
    risk_factors = Column(Text)
    recommended_intervention = Column(Text)

    # Timestamps
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )