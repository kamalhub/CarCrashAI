import os
import base64
import json
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import anthropic

load_dotenv()

app = FastAPI(title="Car Damage Detector API")

# CORS - allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the Anthropic client (uses ANTHROPIC_API_KEY env var)
client = anthropic.Anthropic()

SYSTEM_PROMPT = """You are an expert automotive damage assessor with decades of experience in car body repair, mechanical assessment, and insurance claim estimation.

When shown one or more images of a car (potentially from different angles), you must:

1. **Identify all visible damage** — dents, scratches, cracks, broken parts, paint damage, structural deformation, etc.
2. **Assess severity** — rate each damage item as Minor, Moderate, or Severe.
3. **Estimate repair costs** — provide a realistic GBP (British pounds) cost range for each repair item based on current UK market rates.
4. **Provide a summary** — overall condition assessment and total estimated repair cost range.

When multiple images are provided, treat them as different views of the same vehicle. Do NOT duplicate damage items that are visible from multiple angles — consolidate them into a single entry with the most informative description.

Respond ONLY with valid JSON in this exact format:
{
  "overall_condition": "Good | Fair | Poor | Severe",
  "damages": [
    {
      "part": "Name of the damaged part",
      "description": "Description of the damage",
      "severity": "Minor | Moderate | Severe",
      "repair_type": "What repair is needed (e.g., paintless dent repair, panel replacement, buffing)",
      "estimated_cost_low": 100,
      "estimated_cost_high": 300
    }
  ],
  "total_cost_low": 100,
  "total_cost_high": 300,
  "summary": "A brief overall assessment paragraph",
  "recommendations": ["List of recommended actions for the car owner"]
}

If the image does not show a car or no damage is visible, respond with:
{
  "overall_condition": "Good",
  "damages": [],
  "total_cost_low": 0,
  "total_cost_high": 0,
  "summary": "Explanation of what you see",
  "recommendations": []
}

Important: Only respond with valid JSON, no markdown, no code fences, no extra text."""


class DamageReport(BaseModel):
    overall_condition: str
    damages: list
    total_cost_low: float
    total_cost_high: float
    summary: str
    recommendations: list


@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.post("/analyze", response_model=DamageReport)
async def analyze_damage(files: list[UploadFile] = File(...)):
    """Accept one or more car images and return a damage assessment using Claude Vision."""

    # Validate file count
    if len(files) < 1:
        raise HTTPException(status_code=400, detail="At least one image is required.")
    if len(files) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 images allowed.")

    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    image_content_blocks = []

    for i, file in enumerate(files):
        # Validate file type
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"File {i + 1}: Invalid file type: {file.content_type}. Allowed: {', '.join(allowed_types)}",
            )

        # Read and encode the image
        image_bytes = await file.read()

        # Check file size (max 20MB)
        if len(image_bytes) > 20 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail=f"File {i + 1}: Too large. Maximum size is 20MB.",
            )

        image_data = base64.standard_b64encode(image_bytes).decode("utf-8")

        image_content_blocks.append({
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": file.content_type,
                "data": image_data,
            },
        })

    # Build the text prompt based on image count
    if len(files) == 1:
        prompt_text = "Analyze this car image for any damage. Provide a detailed damage assessment with repair cost estimates in GBP (British pounds)."
    else:
        prompt_text = f"Analyze these {len(files)} car images showing different angles of the same vehicle. Provide a single consolidated damage assessment with repair cost estimates in GBP (British pounds). Do not duplicate damage visible from multiple angles."

    try:
        # Call Claude Vision API with streaming for reliability
        with client.messages.stream(
            model="claude-opus-4-6",
            max_tokens=4096,
            thinking={"type": "adaptive"},
            system=SYSTEM_PROMPT,
            messages=[
                {
                    "role": "user",
                    "content": [
                        *image_content_blocks,
                        {
                            "type": "text",
                            "text": prompt_text,
                        },
                    ],
                }
            ],
        ) as stream:
            response = stream.get_final_message()

        # Extract the text response (skip thinking blocks)
        response_text = ""
        for block in response.content:
            if block.type == "text":
                response_text = block.text
                break

        if not response_text:
            raise HTTPException(status_code=500, detail="No response from AI model.")

        # Parse the JSON response
        # Clean up response in case Claude wraps it in markdown code fences
        cleaned = response_text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()

        damage_report = json.loads(cleaned)
        return DamageReport(**damage_report)

    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to parse AI response as JSON: {str(e)}",
        )
    except anthropic.BadRequestError as e:
        raise HTTPException(status_code=400, detail=f"Bad request to AI: {e.message}")
    except anthropic.AuthenticationError:
        raise HTTPException(status_code=500, detail="AI API authentication failed. Check your API key.")
    except anthropic.RateLimitError:
        raise HTTPException(status_code=429, detail="AI API rate limit reached. Please try again later.")
    except anthropic.APIStatusError as e:
        raise HTTPException(status_code=500, detail=f"AI API error: {e.message}")
    except anthropic.APIConnectionError:
        raise HTTPException(status_code=500, detail="Could not connect to AI API. Check your network.")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
