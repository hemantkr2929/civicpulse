from models.schemas import SummarizationRequest, SummarizationResponse, ComplaintCategoryEnum

ACTION_TEMPLATES = {
    ComplaintCategoryEnum.POTHOLE: "Dispatch asphalt patch crew with hot-mix bitumen truck and roller.",
    ComplaintCategoryEnum.GARBAGE_ACCUMULATION: "Deploy municipal solid waste compactor vehicle and sanitization crew.",
    ComplaintCategoryEnum.WATER_LEAKAGE: "Mobilize water supply emergency plumbing unit with valve isolation equipment.",
    ComplaintCategoryEnum.BROKEN_STREETLIGHT: "Assign utility bucket truck and electrician team for LED/wiring inspection.",
    ComplaintCategoryEnum.DRAINAGE_PROBLEM: "Dispatch suction tanker and desilting machinery for storm sewer unblocking.",
    ComplaintCategoryEnum.DAMAGED_INFRASTRUCTURE: "Deploy civil engineering structural assessment team with temporary hazard barriers.",
    ComplaintCategoryEnum.OTHER: "Schedule municipal inspection officer for on-site assessment.",
}

class SummarizerService:
    def summarize(self, req: SummarizationRequest) -> SummarizationResponse:
        # Extract location clue
        location_part = f"at {req.address}" if req.address else "in reported zone"
        
        # Clean description snippet
        snippet = req.description.strip().replace('\n', ' ')
        if len(snippet) > 85:
            snippet = snippet[:82] + "..."
            
        brief = f"[{req.category.value}] {req.title} {location_part}. Issue: {snippet}"
        action = ACTION_TEMPLATES.get(req.category, "Dispatch field inspection unit.")

        entities = {
            "category": req.category.value,
            "priority": req.priority.value if req.priority else "MEDIUM",
            "reported_address": req.address or "Coordinates provided",
            "ticket_ref": req.ticket_number
        }

        return SummarizationResponse(
            brief_summary=brief,
            action_item=action,
            key_entities=entities
        )
