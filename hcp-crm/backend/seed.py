"""
Seed the MongoDB database with sample HCPs and interactions.
Run once: python seed.py
"""
import asyncio
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient

import os
from dotenv import load_dotenv
load_dotenv()

MONGO_URI = os.getenv(
    "MONGODB_URI",
    "mongodb+srv://preethiparameshwaran17_db_user:<db_password>@cluster0.io8vwct.mongodb.net/?appName=Cluster0",
)
DB_NAME = os.getenv("MONGODB_DB", "hcp_crm")

HCPS = [
    {
        "name": "Dr. Sarah Mitchell",
        "specialty": "Cardiology",
        "institution": "St. Mary's Medical Center",
        "email": "s.mitchell@stmarys.org",
        "phone": "+1-555-0101",
        "npi_number": "1234567890",
        "territory": "Northeast",
        "tier": "A",
        "created_at": datetime.utcnow(),
    },
    {
        "name": "Dr. James Patel",
        "specialty": "Oncology",
        "institution": "City Cancer Institute",
        "email": "j.patel@cci.org",
        "phone": "+1-555-0202",
        "npi_number": "0987654321",
        "territory": "Midwest",
        "tier": "A",
        "created_at": datetime.utcnow(),
    },
    {
        "name": "Dr. Linda Chen",
        "specialty": "Endocrinology",
        "institution": "University Hospital",
        "email": "l.chen@univhosp.edu",
        "phone": "+1-555-0303",
        "npi_number": "1122334455",
        "territory": "West",
        "tier": "B",
        "created_at": datetime.utcnow(),
    },
    {
        "name": "Dr. Robert Kim",
        "specialty": "Neurology",
        "institution": "Regional Neuro Center",
        "email": "r.kim@rnc.org",
        "phone": "+1-555-0404",
        "npi_number": "5544332211",
        "territory": "South",
        "tier": "B",
        "created_at": datetime.utcnow(),
    },
    {
        "name": "Dr. Angela Torres",
        "specialty": "Rheumatology",
        "institution": "Metro General Hospital",
        "email": "a.torres@metro.org",
        "phone": "+1-555-0505",
        "npi_number": "9988776655",
        "territory": "Southeast",
        "tier": "C",
        "created_at": datetime.utcnow(),
    },
]


async def seed():
    client = AsyncIOMotorClient(MONGO_URI, tls=True, serverSelectionTimeoutMS=10_000)
    db = client[DB_NAME]

    # Clear existing
    await db.hcps.delete_many({})
    await db.interactions.delete_many({})

    result = await db.hcps.insert_many(HCPS)
    hcp_ids = [str(i) for i in result.inserted_ids]

    interactions = [
        {
            "hcp_id": hcp_ids[0],
            "hcp_name": "Dr. Sarah Mitchell",
            "rep_name": "Alex Johnson",
            "interaction_type": "Visit",
            "date": "2026-07-10",
            "location": "St. Mary's Medical Center",
            "products_discussed": ["CardioMax 10mg", "HeartGuard Plus"],
            "outcomes": "HCP showed strong interest in CardioMax 10mg trial data.",
            "follow_up_required": True,
            "follow_up_date": "2026-07-25",
            "notes": "Requested samples and patient brochures.",
            "sentiment": "Positive",
            "ai_summary": "Productive visit with Dr. Mitchell. She expressed interest in the latest CardioMax trial data and requested sample packs for her patients.",
            "ai_extracted": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
        {
            "hcp_id": hcp_ids[1],
            "hcp_name": "Dr. James Patel",
            "rep_name": "Maria Santos",
            "interaction_type": "Call",
            "date": "2026-07-08",
            "location": "Phone",
            "products_discussed": ["OncoPro 5mg"],
            "outcomes": "Discussed updated dosing guidelines.",
            "follow_up_required": False,
            "notes": "Dr. Patel was satisfied with the current formulation.",
            "sentiment": "Neutral",
            "ai_summary": "Brief call with Dr. Patel to discuss OncoPro 5mg dosing updates. No concerns raised.",
            "ai_extracted": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        },
    ]

    await db.interactions.insert_many(interactions)
    print(f"Seeded {len(HCPS)} HCPs and {len(interactions)} interactions.")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
