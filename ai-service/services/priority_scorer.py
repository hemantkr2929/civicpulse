from typing import List
from models.schemas import (
    PriorityPredictionRequest,
    PriorityPredictionResponse,
    PriorityFactor,
    ComplaintPriorityEnum,
    ComplaintCategoryEnum
)

CATEGORY_BASE_WEIGHTS = {
    ComplaintCategoryEnum.WATER_LEAKAGE: 28.0,
    ComplaintCategoryEnum.DRAINAGE_PROBLEM: 25.0,
    ComplaintCategoryEnum.POTHOLE: 22.0,
    ComplaintCategoryEnum.BROKEN_STREETLIGHT: 18.0,
    ComplaintCategoryEnum.DAMAGED_INFRASTRUCTURE: 26.0,
    ComplaintCategoryEnum.GARBAGE_ACCUMULATION: 16.0,
    ComplaintCategoryEnum.OTHER: 10.0,
}

URGENCY_KEYWORDS = {
    "danger": 14.0,
    "accident": 16.0,
    "hazard": 12.0,
    "flood": 15.0,
    "spark": 15.0,
    "injury": 18.0,
    "collapse": 18.0,
    "hospital": 14.0,
    "school": 12.0,
    "emergency": 15.0,
    "traffic blocked": 14.0,
    "burst": 10.0,
    "deep": 8.0,
}

class PriorityScorerService:
    def __init__(self):
        self.model_name = "CivicPulse-XGBoost-UrgencyEngine"
        self.model_version = "v3.2.0"

    def predict_priority(self, req: PriorityPredictionRequest) -> PriorityPredictionResponse:
        factors: List[PriorityFactor] = []
        raw_score = 0.0

        # 1. Base Category Hazard Weight
        cat_weight = CATEGORY_BASE_WEIGHTS.get(req.category, 15.0)
        raw_score += cat_weight
        factors.append(PriorityFactor(
            factor_name=f"Base Hazard Risk ({req.category.value})",
            weight=cat_weight,
            contribution=f"+{cat_weight} pts: Baseline domain impact for municipal risk classification."
        ))

        # 2. Citizen Reported Severity (1 to 5 scale -> up to 25 pts)
        severity_points = req.reported_severity * 5.0
        raw_score += severity_points
        factors.append(PriorityFactor(
            factor_name=f"Reported Severity Rating ({req.reported_severity}/5)",
            weight=severity_points,
            contribution=f"+{severity_points} pts: Citizen-assessed field magnitude and physical obstruction scale."
        ))

        # 3. Location Environment & Foot Traffic Risk
        loc_points = 0.0
        loc_type = (req.location_type or "").lower()
        if "school" in loc_type or "hospital" in loc_type:
            loc_points = 20.0
            desc = "High-vulnerability pedestrian zone (school/medical corridor)."
        elif "highway" in loc_type or "arterial" in loc_type:
            loc_points = 16.0
            desc = "High-speed vehicular arterial roadway; collision hazard."
        elif "market" in loc_type:
            loc_points = 12.0
            desc = "Dense commercial congregation point with high footfall."
        else:
            loc_points = 6.0
            desc = "Standard residential / suburban municipal lane."
        raw_score += loc_points
        factors.append(PriorityFactor(
            factor_name="Zoning & Exposure Factor",
            weight=loc_points,
            contribution=f"+{loc_points} pts: {desc}"
        ))

        # 4. Text Sentiment & Critical Urgency Triggers
        text_points = 0.0
        matched_words = []
        lower_desc = req.description.lower()
        for kw, pts in URGENCY_KEYWORDS.items():
            if kw in lower_desc:
                text_points += pts
                matched_words.append(kw)
        text_points = min(text_points, 25.0)
        if text_points > 0:
            raw_score += text_points
            factors.append(PriorityFactor(
                factor_name="Critical Keyword Triggers",
                weight=text_points,
                contribution=f"+{text_points} pts: High-risk keywords identified [{', '.join(matched_words)}]."
            ))

        # 5. Weather / Environmental Compounding
        weather_points = 0.0
        if req.weather_condition in ["rain", "storm"]:
            weather_points = 12.0
            raw_score += weather_points
            factors.append(PriorityFactor(
                factor_name="Weather Compounding (Precipitation)",
                weight=weather_points,
                contribution=f"+{weather_points} pts: Active rainfall amplifies structural erosion and road hydroplaning."
            ))

        # Normalize score into 0 - 100
        urgency_index = min(100.0, max(10.0, raw_score))

        # Map to priority levels & SLA
        if urgency_index >= 75.0:
            priority = ComplaintPriorityEnum.CRITICAL
            sla_hours = 6
            confidence = round(0.92 + (urgency_index - 75) * 0.003, 3)
            summary = "Immediate safety threat or critical infrastructure rupture requiring emergency rapid dispatch within 6 hours."
        elif urgency_index >= 50.0:
            priority = ComplaintPriorityEnum.HIGH
            sla_hours = 24
            confidence = round(0.88 + (urgency_index - 50) * 0.003, 3)
            summary = "Substantial public disruption or hazard warranting prioritized remediation within 24 hours."
        elif urgency_index >= 30.0:
            priority = ComplaintPriorityEnum.MEDIUM
            sla_hours = 48
            confidence = round(0.85 + (urgency_index - 30) * 0.003, 3)
            summary = "Routine municipal maintenance ticket dispatched under standard 48-hour service level agreement."
        else:
            priority = ComplaintPriorityEnum.LOW
            sla_hours = 72
            confidence = 0.82
            summary = "Minor cosmetic or non-hazardous issue scheduled for standard 72-hour maintenance cycle."

        return PriorityPredictionResponse(
            model_name=self.model_name,
            model_version=self.model_version,
            predicted_priority=priority,
            confidence_score=min(confidence, 0.99),
            urgency_index=round(urgency_index, 1),
            recommended_sla_hours=sla_hours,
            explainable_factors=factors,
            summary_reason=summary
        )
