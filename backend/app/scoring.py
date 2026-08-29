"""
Conversion Probability Scoring Engine
Based on the specification in the BCI proposal:
- Buyer Quality: 30%
- Application Health: 25%
- Documentation Completeness: 20%
- Time Factor: 15%
- Team Confidence: 10%
"""

from datetime import date, datetime

def calculate_buyer_quality(booking):
    """Calculate Buyer Quality score (0-100)"""
    score = 50  # Base score
    
    # Income stability (assumed from sales_confidence as proxy)
    if booking.sales_confidence >= 8:
        score += 20
    elif booking.sales_confidence >= 6:
        score += 10
    elif booking.sales_confidence <= 3:
        score -= 20
    
    # Employment type / credit history factors would come from
    # additional data. For prototype, use credit_confidence as proxy.
    if booking.credit_confidence >= 7:
        score += 15
    elif booking.credit_confidence <= 4:
        score -= 15
    
    # Previous rejections
    if booking.loan_status == "Rejected":
        score -= 30
    
    return max(0, min(100, score))


def calculate_application_health(booking):
    """Calculate Application Health score (0-100)"""
    if booking.loan_status == "Approved":
        return 100
    elif booking.loan_status == "Conditional":
        return 85
    elif booking.loan_status == "Under Review":
        if booking.loan_submission_date:
            days_since = (date.today() - booking.loan_submission_date).days
            if days_since <= 14:
                return 75
            elif days_since <= 21:
                return 55
            else:
                return 35
        return 50
    elif booking.loan_status == "Not Submitted":
        if booking.booking_date:
            days_since_booking = (date.today() - booking.booking_date).days
            if days_since_booking <= 14:
                return 40
            elif days_since_booking <= 30:
                return 20
            else:
                return 5
    return 0


def calculate_documentation_score(booking):
    """Calculate Documentation Completeness score (0-100)"""
    return booking.documents_received_percentage


def calculate_time_factor(booking):
    """Calculate Time Factor score (0-100)"""
    days_since_booking = (date.today() - booking.booking_date).days
    
    if days_since_booking <= 21:
        return 90
    elif days_since_booking <= 35:
        return 70
    elif days_since_booking <= 50:
        return 50
    elif days_since_booking <= 70:
        return 30
    else:
        return 10


def calculate_team_confidence(booking):
    """Calculate Team Confidence score (0-100)"""
    # Average of three confidence scores (converted from 1-10 to 0-100)
    avg = (booking.sales_confidence + booking.credit_confidence + booking.legal_confidence) / 3
    return avg * 10


def calculate_conversion_score(booking):
    """
    Calculate overall conversion probability score (0-100)
    Weights: Buyer Quality 30%, Application Health 25%, 
             Documentation 20%, Time Factor 15%, Team Confidence 10%
    """
    buyer_quality = calculate_buyer_quality(booking)
    application_health = calculate_application_health(booking)
    documentation = calculate_documentation_score(booking)
    time_factor = calculate_time_factor(booking)
    team_confidence = calculate_team_confidence(booking)
    
    total_score = (
        buyer_quality * 0.30 +
        application_health * 0.25 +
        documentation * 0.20 +
        time_factor * 0.15 +
        team_confidence * 0.10
    )
    
    return round(total_score, 1)


def get_score_breakdown(booking):
    """Return detailed breakdown for UI display"""
    return {
        "buyer_quality": {
            "score": calculate_buyer_quality(booking),
            "weight": 30,
            "contribution": round(calculate_buyer_quality(booking) * 0.30, 1)
        },
        "application_health": {
            "score": calculate_application_health(booking),
            "weight": 25,
            "contribution": round(calculate_application_health(booking) * 0.25, 1)
        },
        "documentation": {
            "score": calculate_documentation_score(booking),
            "weight": 20,
            "contribution": round(calculate_documentation_score(booking) * 0.20, 1)
        },
        "time_factor": {
            "score": calculate_time_factor(booking),
            "weight": 15,
            "contribution": round(calculate_time_factor(booking) * 0.15, 1)
        },
        "team_confidence": {
            "score": calculate_team_confidence(booking),
            "weight": 10,
            "contribution": round(calculate_team_confidence(booking) * 0.10, 1)
        }
    }