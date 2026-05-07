# PEACH - Production Environmental Accountability CHecklist

A web-based sustainability checklist for film and television productions, based on the EMA Green Seal best practices.

## Overview

PEACH helps production teams track their environmental sustainability efforts across 20 departments with 164 questions. The tool provides:

- **Points-based scoring** (275 base points + innovation bonuses)
- **Dual-phase tracking** (Prep and Wrap checkboxes)
- **Department progress monitoring**
- **PDF and CSV export** for EMA Green Seal submission
- **Production metadata** tracking

## Features

### Dashboard
- Overall score and completion status
- Points earned and percentage
- Innovation points tracking
- Department-by-department progress with visual indicators

### Production Information
- Film vs TV production types
- Season tracking for TV shows
- Key personnel (Sustainability Lead, UPM)
- Location and studio affiliation

### Checklist
- All 164 questions across 20 departments
- Filter by department, status (answered/unanswered/prep/wrap)
- Search functionality
- Prep and Wrap phase checkboxes
- Yes/No/N/A answers with point calculations
- Documentation field for evidence
- N/A explanations with approval guidelines

### Department Views
- Focused view for single departments
- Progress summary (completion %, prep/wrap counts, points)
- Status breakdown (answered, unanswered, innovation)
- Easy navigation between departments

### Export
- **PDF Report**: Professional formatted report for EMA submission
  - Cover page with production info and overall score
  - Department summary table
  - Detailed questions with answers and documentation
- **CSV Data**: Detailed spreadsheet export for analysis
  - Production info section
  - Score summary
  - Full question and answer data

## Technology Stack

- **React 18** with **TypeScript**
- **Vite** for fast builds
- **Tailwind CSS** for styling
- **Zustand** for state management
- **react-hook-form** + **Zod** for form validation
- **jsPDF** + **autoTable** for PDF export
- **PapaParse** for CSV export
- **React Router** for navigation
- **lucide-react** for icons

## Getting Started

### Installation

```bash
npm install --cache /tmp/npm-cache
```

> **Note:** Use the `--cache /tmp/npm-cache` flag to avoid npm permission issues.

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173` (or next available port)

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── layout/           # Header, Footer, Layout
│   ├── ui/               # Button, Input, Select, Card
│   ├── shared/           # Shared components
│   └── modules/
│       ├── checklist/    # QuestionCard
│       └── productionInfo/
├── pages/
│   ├── DashboardPage.tsx
│   ├── ProductionInfoPage.tsx
│   ├── ChecklistPage.tsx
│   ├── DepartmentPage.tsx
│   └── ExportPage.tsx
├── store/
│   ├── useChecklistStore.ts      # Main checklist state
│   └── useProductionInfoStore.ts # Production metadata
├── types/
│   ├── checklist.types.ts
│   └── productionInfo.types.ts
├── data/
│   ├── questions.json            # All 164 questions
│   └── questions.ts              # Helper functions
├── services/
│   └── export/
│       ├── pdfExport.ts
│       └── csvExport.ts
└── App.tsx
```

## Departments (20 Total)

1. Producer (10 questions)
2. Sustainability (14 questions)
3. Accounting (2 questions)
4. Assistant Directors (2 questions)
5. Art (5 questions)
6. Camera (3 questions)
7. Catering (15 questions)
8. Construction (10 questions)
9. Costume (6 questions)
10. Craft Services (12 questions)
11. Electric (8 questions)
12. Greens (7 questions)
13. Hair & Makeup (4 questions)
14. Locations (11 questions)
15. Production Office (14 questions)
16. Props (6 questions)
17. Set Decoration (6 questions)
18. Sound (3 questions)
19. Special Effects (7 questions)
20. Transportation (19 questions)

## Scoring System

- **Base Points**: 275 total points across all questions
- **N/A Adjustment**: N/A answers reduce available points (not a penalty)
- **Innovation Points**: Bonus points for going above and beyond
- **Percentage Score**: Points earned / Adjusted available points × 100

### Answer Types
- **Yes**: Earns full base points (+ innovation if applicable)
- **No**: Earns 0 points
- **N/A**: Requires explanation, reduces denominator

### Prep & Wrap Phases
- Independent tracking for preparation and wrap phases
- Helps ensure sustainability efforts throughout production lifecycle

## EMA Green Seal Submission

The app generates reports suitable for submission to the Environmental Media Association's Green Seal certification program.

### Certification Levels
- **Green Seal**: Demonstrates commitment to sustainability
- **Gold Seal**: Exemplary sustainability performance

Visit: [EMA Green Seal Program](https://www.green4ema.org/)

## Data Storage

All data is stored locally in the browser using `localStorage`:
- Checklist answers and progress
- Production information
- Timestamps for tracking

No data is sent to external servers.

## Browser Support

Requires a modern browser with:
- ES2020 support
- localStorage
- Modern CSS (Flexbox, Grid)

## License

Proprietary - Environmental Media Association

## Credits

Built from PEACH v2.0 Final.xlsx
Environmental Media Association best practices checklist
