# OrgStudio Resume Import JSON Schema (`v2.0` & `v1.0`)

OrgStudio supports importing candidates in bulk via JSON files produced by the companion [`org-resume-import`](../skills/org-resume-import/SKILL.md) Skill or any external HR script.

## Schema Example (`v2.0`)

```json
{
  "schemaVersion": "2.0",
  "templateId": "us-enterprise",
  "generatedAt": "2026-12-18T00:00:00Z",
  "people": [
    {
      "employeeId": "IMP-2026-001",
      "name": "Alex Morgan",
      "englishName": "Alex Morgan",
      "department": "Engineering",
      "title": "Staff Systems Architect",
      "level": "staff-ic",
      "category": "fte",
      "gender": "M",
      "birthDate": "1988-06",
      "joinDate": "2026-01-15",
      "education": "MSc",
      "major": "Computer Science",
      "location": "Singapore",
      "email": "alex.morgan@example.com",
      "phone": "+65-8000-0101",
      "tags": ["Cloud", "Architecture"],
      "certifications": "AWS Solutions Architect Pro",
      "awards": "2025 Excellence Award",
      "source": "Resume_Alex_Morgan.pdf",
      "notes": "Imported via org-resume-import Skill",
      "experience": [
        {
          "period": "2022.03 - Present",
          "description": "Principal Engineer — Cloud Platform",
          "isCurrent": true
        }
      ],
      "customFields": {
        "track": "IC",
        "jobLevel": "L6 / Staff",
        "workMode": "Remote"
      }
    }
  ]
}
```

## Validation Rules

- `schemaVersion`: `"2.0"` or `"1.0"` (backward-compatible with legacy `org-resume-v1` payloads).
- `people`: 1 to 500 entries per batch.
- Required fields per entry: `employeeId` (unique within batch; existing IDs in workspace are skipped safely during import) and `name`.
- Date fields (`birthDate`, `joinDate`): `YYYY-MM` or `YYYY-MM-DD`, or omitted.
- All imported records are added cleanly into the **Unassigned Pool** without overwriting existing employees.
