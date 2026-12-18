---
name: org-resume-import
description: >-
  Parse single or batch user resumes (PDF, Word .docx, TXT, Markdown) in Chinese,
  English, or Japanese and convert them into validated OrgStudio resume-import JSON
  (schemaVersion 2.0, compatible with v1.0) ready to import into the OrgStudio web app.
  Use whenever the user asks to import resumes/CVs into OrgStudio or convert candidate
  resumes into OrgStudio JSON.
---

# OrgStudio Resume Import Skill (`org-resume-import`)

Convert single or batch resumes (`.pdf`, `.docx`, `.txt`, `.md`) into a validated `orgstudio-resumes.json` file that can be uploaded directly into **OrgStudio → Import Resumes (简历导入 / 履歴書取込)** and placed into the **Unassigned Pool (待安排 / 配置待ち)**.

## Supported Input Formats

- **PDF** (`.pdf`) — read natively via `read_file` (works on scanned & text PDFs) or extracted with `scripts/extract_and_validate.py`.
- **Word** (`.docx`) — extracted directly via `scripts/extract_and_validate.py` (standard library `zipfile` + XML, no third-party dependencies required).
- **Markdown / Plain Text** (`.md`, `.txt`) — read directly.
- **Batch folder** — pass a directory containing multiple resume files; every supported file is processed into one combined `people[]` JSON array.

## Workflow

### Step 1: Identify Target Template (Optional)

Ask or infer which OrgStudio template the user is using so `level`, `category`, and `customFields` map cleanly:

| `templateId` | Common `level` IDs | Common `category` IDs | Example `customFields` keys |
| :--- | :--- | :--- | :--- |
| `jp-enterprise` | `exec`, `bucho`, `kacho`, `kakaricho`, `kumicho`, `tanto` | `seigi`, `gino`, `dispatch` | `dispatchType`, `shokunoGrade`, `unionMember` |
| `us-enterprise` | `c-suite`, `vp`, `director`, `manager`, `staff-ic`, `ic` | `fte`, `contractor`, `intern` | `track`, `jobLevel`, `workMode`, `costCenter` |
| `cn-soe` | `exec`, `dept-head`, `division-head`, `section-head`, `employee` | `cadre`, `staff`, `external` | `politicalStatus`, `adminGrade`, `profTitle`, `establishmentType` |
| `cn-private` | `m5`, `m4`, `m3`, `m2`, `p8`, `p7`, `p5` | `rd`, `biz`, `func` | `pmLevel`, `okrOwner`, `equityPool` |
| `eu-enterprise` | `vorstand`, `svp`, `head`, `lead`, `specialist` | `permanent`, `fixed-term`, `apprentice` | `countryEntity`, `contractType`, `tariffGroup`, `worksCouncil` |
| `ngo` | `ed`, `prog-dir`, `field-lead`, `ops-mgr`, `volunteer` | `fulltime`, `project`, `volunteer` | `fundingSource`, `deploymentStatus`, `languages` |
| `university` | `president`, `dean`, `assoc-prof`, `admin-dir`, `lecturer` | `faculty`, `support`, `admin` | `academicTitle`, `tenureTrack`, `researchField`, `teachingLoad` |
| `government` | `bureau`, `division`, `section`, `clerk` | `civil-servant`, `public-inst`, `contract` | `civilRank`, `establishment`, `politicalStatus`, `tenureTerm` |

If the user does not specify a template, omit `templateId` or use general readable strings; OrgStudio will automatically match by ID or localized label and fall back gracefully.

### Step 2: Extract Resume Text

- For `.docx`, `.txt`, `.md`, or a folder of files, run the bundled helper script to inspect extracted text:
  ```bash
  python3 scripts/extract_and_validate.py extract <file_or_folder>
  ```
- For `.pdf` files, prefer reading the PDF directly with your file-reading tool (`read_file`) so tables, columns, and multi-language layouts are captured accurately.

### Step 3: Structure into OrgStudio Resume JSON (`schemaVersion: "2.0"`)

Create a JSON file following this exact schema:

```json
{
  "schemaVersion": "2.0",
  "templateId": "us-enterprise",
  "generatedAt": "2026-12-18T00:00:00Z",
  "people": [
    {
      "employeeId": "IMP-001",
      "name": "Jane Doe",
      "englishName": "Jane Doe",
      "department": "Platform Engineering",
      "title": "Senior Staff Engineer",
      "level": "staff-ic",
      "category": "fte",
      "gender": "F",
      "birthDate": "1989-04",
      "joinDate": "2021-06-01",
      "education": "MS",
      "major": "Stanford University — Computer Science",
      "location": "San Francisco, CA",
      "email": "jane.doe@example.com",
      "phone": "+1-415-555-0192",
      "tags": ["Distributed Systems", "Rust"],
      "certifications": "CKA, AWS Solutions Architect",
      "awards": "2024 Patent Award",
      "source": "Jane_Doe_CV.pdf",
      "notes": "Strong systems leadership background",
      "experience": [
        {
          "period": "2021.06 - Present",
          "description": "Senior Staff Engineer, Distributed Storage Team",
          "isCurrent": true
        },
        {
          "period": "2017.08 - 2021.05",
          "description": "Senior Software Engineer, Cloud Infrastructure"
        }
      ],
      "customFields": {
        "track": "IC",
        "jobLevel": "L7",
        "workMode": "Hybrid"
      }
    }
  ]
}
```

#### Strict Field Rules
1. `schemaVersion`: MUST be `"2.0"` (OrgStudio also accepts legacy `"1.0"`).
2. `people`: 1–500 objects.
3. Required per person: `employeeId` (unique within batch; if absent from resume, generate deterministic ID like `IMP-001`, `IMP-002`) and `name`.
4. Dates (`birthDate`, `joinDate`): MUST be `YYYY-MM` or `YYYY-MM-DD`, or omitted/empty string if unknown. Never put `"Unknown"` or `"2020年5月"`.
5. `gender`: `"M"`, `"F"`, `"Other"`, or `""`.
6. `experience`: Array of `{ "period": string, "description": string, "isCurrent"?: boolean }`, reverse chronological (most recent first).
7. Do **not** fabricate missing personal data (birth dates, phone numbers, emails). Leave unknown fields omitted or empty.

### Step 4: Validate Before Delivery

Always run the validator on the generated JSON before handing it to the user:

```bash
python3 scripts/extract_and_validate.py validate <output.json>
```

### Step 5: Guide the User to Import into OrgStudio

Once validated, give the user:
1. The clickable path to the generated `.json` file.
2. A quick summary table of extracted candidates (ID, Name, Title, Education, Experience count).
3. One-line import instruction: open **OrgStudio** → click **Import Resumes (简历导入)** → select or drag-drop the `.json` file → preview and click **Confirm Import**; all candidates appear in the left **Pool / Vacancies (待安排)** panel ready to drag onto any role or unit!
