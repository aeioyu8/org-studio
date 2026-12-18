#!/usr/bin/env python3
"""
OrgStudio Resume Extractor & Validator (zero required third-party dependencies).

Usage:
  python3 extract_and_validate.py extract <file_or_directory>
  python3 extract_and_validate.py validate <resumes.json>
"""

import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

DATE_RE = re.compile(r"^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$")
SUPPORTED_EXTS = {".txt", ".md", ".docx", ".pdf"}


def extract_docx(path: Path) -> str:
    """Extract paragraph & table text from a .docx archive using stdlib only."""
    texts = []
    with zipfile.ZipFile(path, "r") as zf:
        if "word/document.xml" not in zf.namelist():
            return ""
        xml_bytes = zf.read("word/document.xml")
    root = ET.fromstring(xml_bytes)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    for para in root.findall(".//w:p", ns):
        runs = [t.text for t in para.findall(".//w:t", ns) if t.text]
        if runs:
            texts.append("".join(runs))
    return "\n".join(texts)


def extract_pdf(path: Path) -> str:
    """Best-effort PDF text extraction via pypdf, pdfplumber, or pdftotext."""
    try:
        import pypdf  # type: ignore
        reader = pypdf.PdfReader(str(path))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception:
        pass
    try:
        res = subprocess.run(
            ["pdftotext", str(path), "-"],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout
    except Exception:
        pass
    return f"[PDF binary: read {path} directly with native PDF reader tool]"


def extract_file(path: Path) -> str:
    ext = path.suffix.lower()
    if ext in {".txt", ".md"}:
        return path.read_text(encoding="utf-8", errors="replace")
    if ext == ".docx":
        return extract_docx(path)
    if ext == ".pdf":
        return extract_pdf(path)
    return ""


def cmd_extract(target: Path) -> int:
    files = []
    if target.is_dir():
        for root, _, names in os.walk(target):
            for n in sorted(names):
                p = Path(root) / n
                if p.suffix.lower() in SUPPORTED_EXTS and not n.startswith("~$"):
                    files.append(p)
    elif target.is_file():
        files.append(target)
    else:
        print(f"Error: path not found: {target}", file=sys.stderr)
        return 1

    if not files:
        print("No supported resume files (.pdf, .docx, .md, .txt) found.", file=sys.stderr)
        return 1

    for f in files:
        print("=" * 72)
        print(f"FILE: {f.name} ({f})")
        print("=" * 72)
        print(extract_file(f).strip())
        print()
    return 0


def validate_payload(data: object) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["Root JSON must be an object."]
    sv = data.get("schemaVersion")
    if sv not in ("1.0", "2.0"):
        errors.append('schemaVersion must be "1.0" or "2.0".')
    people = data.get("people")
    if not isinstance(people, list) or not (1 <= len(people) <= 500):
        errors.append('"people" must be a list with 1 to 500 records.')
        return errors

    seen_ids: set[str] = set()
    for idx, rec in enumerate(people, start=1):
        if not isinstance(rec, dict):
            errors.append(f"Row {idx}: record must be a JSON object.")
            continue
        emp_id = rec.get("employeeId")
        name = rec.get("name")
        if not isinstance(emp_id, str) or not emp_id.strip() or len(emp_id) > 120:
            errors.append(f'Row {idx}: "employeeId" must be a non-empty string (<=120 chars).')
        else:
            key = emp_id.strip()
            if key in seen_ids:
                errors.append(f'Row {idx}: duplicate employeeId "{key}".')
            seen_ids.add(key)
        if not isinstance(name, str) or not name.strip() or len(name) > 120:
            errors.append(f'Row {idx}: "name" must be a non-empty string (<=120 chars).')

        for date_key in ("birthDate", "joinDate"):
            val = rec.get(date_key)
            if val is not None and val != "":
                if not isinstance(val, str) or not DATE_RE.match(val.strip()):
                    errors.append(f'Row {idx}: "{date_key}" must match YYYY-MM or YYYY-MM-DD (got {val!r}).')

        gender = rec.get("gender")
        if gender is not None and gender not in ("", "M", "F", "Other"):
            errors.append(f'Row {idx}: "gender" must be "M", "F", "Other", or "".')

        exp = rec.get("experience")
        if exp is not None:
            if not isinstance(exp, list) or len(exp) > 100:
                errors.append(f'Row {idx}: "experience" must be a list of at most 100 entries.')
            else:
                for e_idx, item in enumerate(exp, start=1):
                    if (
                        not isinstance(item, dict)
                        or not isinstance(item.get("period"), str)
                        or not isinstance(item.get("description"), str)
                    ):
                        errors.append(
                            f'Row {idx}, experience #{e_idx}: must have string "period" and "description".'
                        )

        cf = rec.get("customFields")
        if cf is not None and not isinstance(cf, dict):
            errors.append(f'Row {idx}: "customFields" must be an object.')

    return errors


def cmd_validate(json_path: Path) -> int:
    if not json_path.is_file():
        print(f"Error: file not found: {json_path}", file=sys.stderr)
        return 1
    try:
        text = json_path.read_text(encoding="utf-8-sig")
        data = json.loads(text)
    except Exception as exc:
        print(f"JSON parse error: {exc}", file=sys.stderr)
        return 1

    errors = validate_payload(data)
    if errors:
        print("VALIDATION FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    count = len(data["people"])
    print(f"OK: Valid OrgStudio resume JSON (schemaVersion={data['schemaVersion']}, people={count}).")
    return 0


def main() -> int:
    if len(sys.argv) < 3 or sys.argv[1] not in ("extract", "validate"):
        print("Usage: extract_and_validate.py <extract|validate> <path>", file=sys.stderr)
        return 2
    cmd, raw_path = sys.argv[1], Path(sys.argv[2])
    if cmd == "extract":
        return cmd_extract(raw_path)
    return cmd_validate(raw_path)


if __name__ == "__main__":
    raise SystemExit(main())
