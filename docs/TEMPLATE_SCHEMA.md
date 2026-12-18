# OrgStudio Custom Template Schema

OrgStudio supports exporting any built-in template as JSON and importing your own custom JSON template via **Templates → Import Custom Template (JSON)**.

## Required Top-Level Fields

```json
{
  "id": "my-custom-org",
  "version": "1.0",
  "icon": "🏢",
  "accentColor": "#2563eb",
  "name": { "zh": "自定义模板", "en": "Custom Organization", "ja": "カスタム組織" },
  "region": { "zh": "全球", "en": "Global", "ja": "グローバル" },
  "description": { "zh": "...", "en": "...", "ja": "..." },
  "levels": [
    {
      "id": "hq",
      "label": { "zh": "总部", "en": "HQ", "ja": "本社" },
      "shortLabel": { "zh": "HQ", "en": "HQ", "ja": "HQ" },
      "color": "#2563eb",
      "defaultSlotRole": { "zh": "负责人", "en": "Head", "ja": "責任者" },
      "allowSuccessors": true,
      "showBudget": true,
      "order": 0
    }
  ],
  "ranks": [
    { "id": "exec", "label": { "zh": "高管", "en": "Executive", "ja": "役員" }, "isManagement": true }
  ],
  "categories": [
    {
      "id": "fte",
      "label": { "zh": "全职", "en": "Full-Time", "ja": "正社員" },
      "color": "#2563eb",
      "countsTowardTotal": true,
      "countsTowardRatioNumerator": false
    }
  ],
  "customFields": [
    {
      "key": "costCenter",
      "label": { "zh": "成本中心", "en": "Cost Center", "ja": "コストセンター" },
      "type": "text",
      "showInTable": true
    }
  ],
  "rules": {
    "ratioCheck": {
      "enabled": true,
      "label": { "zh": "外包占比", "en": "Contractor Ratio", "ja": "委託比率" },
      "numeratorCategory": "contractor",
      "maxPercent": 20
    },
    "retirementAge": { "enabled": false, "male": 60, "female": 55, "defaultAge": 60, "warnYears": 3 },
    "spanOfControl": { "minReports": 3, "maxReports": 12 },
    "flagOneToOne": true,
    "flagEmptyUnit": true,
    "budgetLabel": { "zh": "目标编制", "en": "Headcount Plan", "ja": "定員計画" }
  },
  "sampleData": {
    "people": {},
    "baselineName": { "zh": "基线方案", "en": "Baseline", "ja": "基準案" },
    "proposalName": { "zh": "调整方案", "en": "Proposal", "ja": "改編案" },
    "baseline": {
      "rootId": "n_root",
      "pool": [],
      "nodes": {
        "n_root": {
          "id": "n_root",
          "name": "My Organization",
          "levelId": "hq",
          "children": [],
          "slots": [],
          "members": [],
          "successors": []
        }
      }
    },
    "proposal": {
      "rootId": "n_root",
      "pool": [],
      "nodes": {
        "n_root": {
          "id": "n_root",
          "name": "My Organization",
          "levelId": "hq",
          "children": [],
          "slots": [],
          "members": [],
          "successors": []
        }
      }
    }
  }
}
```
