"""
Seed script: inserts the standard set of departments with their SLA hours,
plus 8 demo civic issues with varied categories, priorities, statuses,
locations, and upvotes for local/hackathon demos.
Run this once after the tables have been created (i.e. after the app has
started at least once, or after running init_db() directly).

Usage:
    python -m app.seed
"""
from datetime import datetime, timedelta, timezone

from app.auth import hash_password
from app.db import SessionLocal, init_db
from app.models import (
    Account,
    AccountRole,
    Category,
    Department,
    Grievance,
    GrievanceStatus,
    GrievanceUpvote,
    Priority,
    StatusHistory,
)

DEPARTMENTS = [
    {"name": "Water Board", "sla_hours": 24, "escalation_contact": None},
    {"name": "Roads", "sla_hours": 48, "escalation_contact": None},
    {"name": "Sanitation", "sla_hours": 24, "escalation_contact": None},
    {"name": "Electricity", "sla_hours": 12, "escalation_contact": None},
    {"name": "Parks", "sla_hours": 72, "escalation_contact": None},
]

CATEGORY_TO_DEPT_NAME = {
    Category.water_supply: "Water Board",
    Category.roads: "Roads",
    Category.sanitation: "Sanitation",
    Category.electricity: "Electricity",
    Category.streetlights: "Electricity",
    Category.drainage: "Sanitation",
    Category.garbage: "Sanitation",
    Category.parks: "Parks",
    Category.other: "Roads",
}

DEMO_UPVOTER_EMAILS = [f"demo.citizen{i}@civicsahayak.local" for i in range(1, 9)]

DEMO_ISSUES = [
    {
        "tracking_id": "GRV-10001",
        "category": Category.roads,
        "priority": Priority.high,
        "status": GrievanceStatus.new,
        "description": "Deep pothole near Anil Kumble Circle causing two-wheelers to swerve into traffic.",
        "lat": 12.9756,
        "lng": 77.6066,
        "address": "MG Road, near Anil Kumble Circle, Bengaluru",
        "upvotes": 8,
        "hours_ago": 36,
    },
    {
        "tracking_id": "GRV-10002",
        "category": Category.water_supply,
        "priority": Priority.critical,
        "status": GrievanceStatus.in_progress,
        "description": "Main drinking water pipeline burst flooding 100 Feet Road junction since morning.",
        "lat": 12.9784,
        "lng": 77.6408,
        "address": "100 Feet Road, Indiranagar, Bengaluru",
        "upvotes": 6,
        "hours_ago": 18,
    },
    {
        "tracking_id": "GRV-10003",
        "category": Category.streetlights,
        "priority": Priority.high,
        "status": GrievanceStatus.escalated,
        "description": "Row of 6 streetlights out along 4th Block main stretch, leaving pedestrian crossing dark.",
        "lat": 12.9299,
        "lng": 77.5838,
        "address": "11th Main, Jayanagar 4th Block, Bengaluru",
        "upvotes": 5,
        "hours_ago": 52,
    },
    {
        "tracking_id": "GRV-10004",
        "category": Category.garbage,
        "priority": Priority.medium,
        "status": GrievanceStatus.assigned,
        "description": "Overflowing garbage dump outside Sony World signal not cleared for three days.",
        "lat": 12.9352,
        "lng": 77.6245,
        "address": "80 Feet Road, Koramangala 4th Block, Bengaluru",
        "upvotes": 4,
        "hours_ago": 12,
    },
    {
        "tracking_id": "GRV-10005",
        "category": Category.drainage,
        "priority": Priority.critical,
        "status": GrievanceStatus.reopened,
        "description": "Blocked stormwater drain overflowing with sewage water into ground-floor shops.",
        "lat": 12.9698,
        "lng": 77.7499,
        "address": "ITPL Main Road, Whitefield, Bengaluru",
        "upvotes": 3,
        "hours_ago": 72,
    },
    {
        "tracking_id": "GRV-10006",
        "category": Category.electricity,
        "priority": Priority.medium,
        "status": GrievanceStatus.resolved,
        "description": "Leaning electricity feeder box with loose cover near Sampige Road bus stop.",
        "lat": 13.0031,
        "lng": 77.5643,
        "address": "Sampige Road, Malleswaram, Bengaluru",
        "upvotes": 2,
        "hours_ago": 40,
    },
    {
        "tracking_id": "GRV-10007",
        "category": Category.sanitation,
        "priority": Priority.low,
        "status": GrievanceStatus.closed,
        "description": "Public toilet near Sector 2 park needs regular cleaning and water tap repair.",
        "lat": 12.9121,
        "lng": 77.6446,
        "address": "27th Main Road, HSR Layout Sector 2, Bengaluru",
        "upvotes": 1,
        "hours_ago": 96,
    },
    {
        "tracking_id": "GRV-10008",
        "category": Category.parks,
        "priority": Priority.low,
        "status": GrievanceStatus.new,
        "description": "Broken swing chains and damaged bench in the neighborhood children's park.",
        "lat": 13.0358,
        "lng": 77.5970,
        "address": "Hebbal Lake Park Road, Hebbal, Bengaluru",
        "upvotes": 0,
        "hours_ago": 4,
    },
]


def seed() -> None:
    init_db()
    db = SessionLocal()
    try:
        dept_by_name = {}
        for dept in DEPARTMENTS:
            existing = db.query(Department).filter(Department.name == dept["name"]).first()
            if existing:
                print(f"  - {dept['name']} already exists, skipping")
                dept_by_name[existing.name] = existing
                continue
            created = Department(**dept)
            db.add(created)
            db.flush()
            dept_by_name[created.name] = created
            print(f"  + created {dept['name']} (sla_hours={dept['sla_hours']})")

        demo_accounts = []
        demo_pw_hash = hash_password("demo1234")
        for idx, email in enumerate(DEMO_UPVOTER_EMAILS, start=1):
            acct = db.query(Account).filter(Account.email == email).first()
            if acct is None:
                acct = Account(
                    name=f"Demo Citizen {idx}",
                    email=email,
                    password_hash=demo_pw_hash,
                    role=AccountRole.citizen,
                )
                db.add(acct)
                db.flush()
            demo_accounts.append(acct)

        now = datetime.now(timezone.utc)
        for item in DEMO_ISSUES:
            existing_g = db.query(Grievance).filter(Grievance.tracking_id == item["tracking_id"]).first()
            if existing_g is not None:
                print(f"  - {item['tracking_id']} already exists, skipping")
                continue

            dept = dept_by_name.get(CATEGORY_TO_DEPT_NAME[item["category"]])
            created_at = now - timedelta(hours=item["hours_ago"])
            sla_due_at = created_at + timedelta(hours=dept.sla_hours) if dept else None
            grievance = Grievance(
                tracking_id=item["tracking_id"],
                account_id=demo_accounts[0].id,
                category=item["category"],
                description=item["description"],
                original_text=item["description"],
                language="english",
                priority=item["priority"],
                status=item["status"],
                confidence=0.92,
                needs_human_review=False,
                lat=item["lat"],
                lng=item["lng"],
                address=item["address"],
                department_id=dept.id if dept else None,
                created_at=created_at,
                updated_at=created_at,
                sla_due_at=sla_due_at,
                resolved_at=now if item["status"] in (GrievanceStatus.resolved, GrievanceStatus.closed) else None,
            )
            db.add(grievance)
            db.flush()

            db.add(
                StatusHistory(
                    grievance_id=grievance.id,
                    status=GrievanceStatus.new,
                    changed_by="system",
                    note="Demo issue seeded",
                    changed_at=created_at,
                )
            )
            if item["status"] != GrievanceStatus.new:
                db.add(
                    StatusHistory(
                        grievance_id=grievance.id,
                        status=item["status"],
                        changed_by="officer",
                        note=f"Status updated to {item['status'].value}",
                        changed_at=created_at + timedelta(hours=2),
                    )
                )

            for upvoter in demo_accounts[: item["upvotes"]]:
                db.add(GrievanceUpvote(grievance_id=grievance.id, account_id=upvoter.id))

            print(f"  + seeded {item['tracking_id']} ({item['category'].value}, {item['status'].value}, {item['upvotes']} upvotes)")

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seeding complete.")
