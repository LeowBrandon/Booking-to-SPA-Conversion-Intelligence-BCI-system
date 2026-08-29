"""
Risk Identification Engine
Flags bookings as RED, AMBER, or GREEN based on specific risk factors
"""

from datetime import date

def identify_risk_factors(booking):
    """Returns list of risk factors and overall risk level"""
    risks = []
    
    # Loan Rejection Risk
    if booking.loan_status == "Rejected":
        risks.append("Loan rejected - no path to conversion")
    elif booking.loan_status == "Not Submitted" and (date.today() - booking.booking_date).days > 30:
        risks.append(f"Loan not submitted after {(date.today() - booking.booking_date).days} days")
    elif booking.loan_status == "Under Review" and booking.loan_submission_date:
        days_with_bank = (date.today() - booking.loan_submission_date).days
        if days_with_bank > 21:
            risks.append(f"Bank processing >21 days ({days_with_bank} days)")
    
    # Documentation Issues
    if booking.documents_received_percentage < 50:
        risks.append(f"Documents only {booking.documents_received_percentage}% complete")
    elif booking.documents_received_percentage < 80:
        risks.append(f"Documents {booking.documents_received_percentage}% complete - follow up required")
    
    # Buyer Withdrawal Risk
    if booking.sales_confidence <= 3:
        risks.append("Sales confidence low - buyer may withdraw")
    if booking.last_contact_date:
        days_since_contact = (date.today() - booking.last_contact_date).days
        if days_since_contact > 14:
            risks.append(f"Buyer unresponsive {days_since_contact} days")
    
    # Time Risk
    if booking.booking_date:
        days_since_booking = (date.today() - booking.booking_date).days
        if days_since_booking > 60:
            risks.append(f"Booking held {days_since_booking} days without conversion")
        elif days_since_booking > 45:
            risks.append(f"Booking held {days_since_booking} days - approaching risk threshold")
    
    # Determine risk level
    if booking.loan_status == "Rejected":
        risk_level = "RED"
    elif any("unresponsive" in r or "not submitted" in r for r in risks):
        risk_level = "RED"
    elif len(risks) >= 2:
        risk_level = "AMBER"
    elif len(risks) == 1:
        risk_level = "AMBER"
    else:
        risk_level = "GREEN"
    
    return risks, risk_level