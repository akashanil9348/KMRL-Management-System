import requests

BASE_URL = "http://127.0.0.1:8000"

trains = [
    {
        "train_id": "KM-002",
        "name": "Edappally Flyer",
        "fleet": "Series A",
        "fitness": "Valid",
        "job_card": "In Progress",
        "branding": "Medium",
        "mileage": 98500,
        "score": 87,
        "status": "Pending",
        "last_service": "2025-12-01",
        "next_due": "2026-06-01"
    },
    {
        "train_id": "KM-003",
        "name": "Maharaja Rake",
        "fleet": "Series B",
        "fitness": "Expired",
        "job_card": "Completed",
        "branding": "Critical",
        "mileage": 201400,
        "score": 61,
        "status": "Issues",
        "last_service": "2025-08-15",
        "next_due": "2026-02-15"
    },
    {
        "train_id": "KM-004",
        "name": "Kochi Central",
        "fleet": "Series B",
        "fitness": "Valid",
        "job_card": "Completed",
        "branding": "Low",
        "mileage": 67200,
        "score": 91,
        "status": "Ready",
        "last_service": "2026-01-20",
        "next_due": "2026-07-20"
    },
    {
        "train_id": "KM-005",
        "name": "Palarivattom Rapid",
        "fleet": "Series C",
        "fitness": "Pending",
        "job_card": "Not Started",
        "branding": "High",
        "mileage": 178900,
        "score": 55,
        "status": "Issues",
        "last_service": "2025-07-30",
        "next_due": "2026-01-30"
    },
    {
        "train_id": "KM-006",
        "name": "Kakanad Link",
        "fleet": "Series C",
        "fitness": "Valid",
        "job_card": "Completed",
        "branding": "Medium",
        "mileage": 112600,
        "score": 83,
        "status": "Ready",
        "last_service": "2025-10-25",
        "next_due": "2026-04-25"
    },
    {
        "train_id": "KM-007",
        "name": "Tripunithura Star",
        "fleet": "Series A",
        "fitness": "Valid",
        "job_card": "In Progress",
        "branding": "Low",
        "mileage": 45100,
        "score": 79,
        "status": "Pending",
        "last_service": "2026-02-01",
        "next_due": "2026-08-01"
    },
    {
        "train_id": "KM-008",
        "name": "Infopark Connect",
        "fleet": "Series B",
        "fitness": "Expired",
        "job_card": "Not Started",
        "branding": "Critical",
        "mileage": 234700,
        "score": 42,
        "status": "Issues",
        "last_service": "2025-06-12",
        "next_due": "2025-12-12"
    }
]

print("Adding trains to database...")
for train in trains:
    response = requests.post(f"{BASE_URL}/trains", json=train)
    if response.status_code == 200:
        print(f"✅ Added {train['train_id']} - {train['name']}")
    else:
        print(f"❌ Failed {train['train_id']} - {response.text}")

print("\nDone! All trains added successfully!")