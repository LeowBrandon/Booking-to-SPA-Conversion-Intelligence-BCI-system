"""
Intervention Workbench - Recommends specific actions based on risk factors
"""

def recommend_intervention(booking, risk_factors, risk_level):
    """Generate recommended intervention based on risk factors"""
    
    # No action needed if GREEN
    if risk_level == "GREEN":
        return "No immediate intervention required. Continue monitoring."
    
    interventions = []
    
    # Loan issues
    if booking.loan_status == "Rejected":
        interventions.append("Release unit immediately - no path to conversion")
    elif booking.loan_status == "Not Submitted" and any("not submitted" in r for r in risk_factors):
        interventions.append("Credit team to contact buyer within 48 hours for pre-qualification")
        interventions.append("Pre-qualification required before proceeding")
    elif "Bank processing" in " ".join(risk_factors):
        interventions.append("Credit team to follow up with bank immediately")
        interventions.append("Consider alternative lender if no response in 7 days")
    
    # Documentation issues
    if "Documents only" in " ".join(risk_factors):
        interventions.append("Legal and Sales to follow up on missing documents")
        interventions.append("Set deadline for document completion (7 days)")
    
    # Buyer concerns
    if "unresponsive" in " ".join(risk_factors):
        interventions.append("Sales outreach required - re-engage buyer within 48 hours")
        interventions.append("Consider offering extension or alternative payment options")
    elif booking.sales_confidence <= 3:
        interventions.append("Sales Manager to review buyer relationship")
        interventions.append("Consider whether to release unit for re-marketing")
    
    # Time-based
    if "held" in " ".join(risk_factors):
        interventions.append("Escalate to cross-functional weekly review")
    
    return " | ".join(interventions)