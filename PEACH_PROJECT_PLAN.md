# PEACH Web App - Implementation Plan

## Overview
Build a web-based version of PEACH (Production Environmental Accountability CHecklist) - a sustainability best practices assessment tool for film & TV productions. The app tracks sustainable actions across 20 departments, calculates points, and generates reports for EMA Green Seal / Gold Seal certification.

## What is PEACH?
- **Purpose**: Track and assess sustainability practices throughout production lifecycle
- **Users**: Department heads, sustainability coordinators, producers
- **Workflow**:
  - **Prep**: Review with departments, plan actions, check "Prep" column
  - **Wrap**: Check completed actions in "Wrap" column
  - **Submit**: Export for EMA certification
- **Scoring**: Base points (275), Innovation bonus points, N/A adjustments
- **Output**: Green Seal or Gold Seal certification from Environmental Media Association

## Data Structure from Excel

### Departments (20 total)
1. Producer (10 questions)
2. Sustainability (14 questions)
3. Accounting (2 questions)
4. Assistant Directors (2 questions)
5. Art Department (5 questions)
6. Camera (3 questions)
7. Catering (15 questions)
8. Construction (10 questions)
9. Costume (6 questions)
10. Craft Services (12 questions)
11. Electric (8 questions)
12. Greens Department (7 questions)
13. Hair & Makeup (4 questions)
14. Locations (11 questions)
15. Production Office (14 questions)
16. Props (6 questions)
17. Set Decoration (6 questions)
18. Sound (3 questions)
19. Special Effects (7 questions)
20. Transportation (19 questions)

**Total: ~140 questions**

### Question Structure
Each question has:
- **ID**: Sequential number
- **Department**: Department name
- **Code**: Short code (e.g., PD1, CAT1, TRANS1)
- **Question Text**: Description of sustainable action
- **Base Points**: Points for standard practice
- **Innovation Points**: Bonus points (optional)
- **Answer Options**:
  - Yes/No/N/A (most questions)
  - Percentage ranges (some questions, e.g., "50-100%", "25-49%")
- **Prep Status**: Checked at prep phase
- **Wrap Status**: Checked at wrap phase
- **Documentation**: Evidence or explanation field

### Point Calculation
- **Base Points**: 275 total available
- **Adjusted Available Points**: Base points minus N/A'd questions
- **Points Earned**: Sum of base points for "Yes" answers
- **Innovation Points**: Bonus for going beyond standard practices
- **Percentage**: (Points Earned / Adjusted Available) × 100
- **Certification**:
  - Green Seal: TBD threshold
  - Gold Seal: TBD threshold (higher)

### Impact Categories
Questions are grouped by environmental impact:
- **Energy** (~50 questions, ~35% weight)
- **Materials & Circularity** (~69 questions, ~49% weight)
- **Communications & Leadership** (~21 questions, ~15% weight)

## Tech Stack
Same as Carbon Calculator:
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand with persist
- **Form Handling**: react-hook-form + Zod validation
- **Routing**: React Router
- **Export**: jsPDF (PDF), PapaParse (CSV)
- **Icons**: lucide-react
- **Deploy**: Vercel

## Project Structure

```
peach-checklist/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   ├── ui/
│   │   ├── shared/
│   │   └── modules/
│   │       ├── productionInfo/
│   │       ├── checklist/      # Main checklist components
│   │       └── departments/    # Department-specific views
│   ├── pages/
│   │   ├── DashboardPage.tsx   # Overview, progress, points
│   │   ├── ProductionInfoPage.tsx
│   │   ├── ChecklistPage.tsx   # All departments checklist
│   │   ├── DepartmentPage.tsx  # Individual department view
│   │   └── ExportPage.tsx      # Generate reports
│   ├── store/
│   │   ├── useProductionInfoStore.ts
│   │   ├── useChecklistStore.ts # Main checklist state
│   │   └── useProgressStore.ts  # Track prep/wrap status
│   ├── types/
│   │   ├── checklist.types.ts   # Question, Answer, Department types
│   │   └── productionInfo.types.ts
│   ├── services/
│   │   ├── calculations/
│   │   │   └── pointsCalculator.ts  # Calculate scores
│   │   └── export/
│   │       ├── pdfExport.ts         # EMA submission PDF
│   │       └── csvExport.ts
│   ├── data/
│   │   └── questions.ts             # All 140 questions from Excel
│   └── utils/
```

## TypeScript Interfaces

```typescript
// Question
interface Question {
  id: number;
  department: Department;
  code: string;
  questionText: string;
  basePoints: number;
  innovationPoints?: number;
  answerType: 'yes-no-na' | 'percentage' | 'custom';
  percentageOptions?: string[]; // e.g., ["50-100%", "25-49%", "N/A"]
  impactCategory: 'Energy' | 'Materials & Circularity' | 'Communications & Leadership';
  requiresDocumentation: boolean;
  documentationPrompt?: string;
}

// Answer
interface Answer {
  questionId: number;
  prepStatus: boolean;        // Checked at prep?
  wrapStatus: boolean;        // Checked at wrap?
  answer: 'yes' | 'no' | 'na' | string; // String for percentage answers
  documentation?: string;     // Evidence or explanation
  naExplanation?: string;     // Required if answer is 'na'
  pointsEarned: number;
  innovationPointsEarned: number;
}

// Department Progress
interface DepartmentProgress {
  department: Department;
  totalQuestions: number;
  answeredQuestions: number;
  prepCompleted: number;
  wrapCompleted: number;
  pointsEarned: number;
  pointsAvailable: number;
  percentage: number;
}

// Production Info
interface ProductionInfo {
  productionName: string;
  season?: string; // TV only
  productionType: 'Film' | 'TV';
  subType: string; // Film categories or TV types
  primaryLocation: string;
  otherLocations?: string;
  wrapDate?: Date;
  sustainabilityLead: string;
  upm: string;
  studioAffiliation?: string;
}

// Overall Score
interface OverallScore {
  basePoints: number;              // 275
  adjustedAvailablePoints: number; // Base - N/A points
  totalPointsEarned: number;
  percentage: number;
  innovationPoints: number;
  naAnswersCount: number;
  byImpactCategory: {
    energy: CategoryScore;
    materials: CategoryScore;
    communications: CategoryScore;
  };
  byDepartment: Record<Department, DepartmentProgress>;
}
```

## Implementation Phases

### Phase 1: Project Setup & Foundation
**Tasks:**
1. Initialize Vite + React + TypeScript project
2. Install dependencies (same as carbon calculator)
3. Set up Tailwind CSS
4. Create folder structure
5. Create Layout components
6. Set up routing

**Files:**
- `package.json`
- `tailwind.config.js`
- `src/main.tsx`
- `src/App.tsx`
- `src/components/layout/Layout.tsx`

### Phase 2: Data Import & Type Definitions
**Tasks:**
1. Export questions from Excel to JSON/TypeScript
2. Create all TypeScript interfaces
3. Create `src/data/questions.ts` with all 140 questions
4. Create validation schemas

**Critical Files:**
- `src/types/checklist.types.ts` ⭐
- `src/types/productionInfo.types.ts`
- `src/data/questions.ts` ⭐ (need to extract from Excel)

### Phase 3: State Management
**Tasks:**
1. Create Production Info store (reuse from carbon calculator)
2. Create Checklist store (answers, progress)
3. Implement localStorage persistence
4. Create points calculator service

**Critical Files:**
- `src/store/useChecklistStore.ts` ⭐
- `src/store/useProductionInfoStore.ts`
- `src/services/calculations/pointsCalculator.ts` ⭐

### Phase 4: Production Info Page
**Tasks:**
1. Create production info form (similar to carbon calculator)
2. Implement validation
3. Connect to store

**Files:**
- `src/pages/ProductionInfoPage.tsx`
- `src/components/modules/productionInfo/ProductionInfoForm.tsx`

### Phase 5: Checklist Components
**Tasks:**
1. Create QuestionCard component (shows question, answer options, prep/wrap checkboxes)
2. Create DocumentationField component
3. Create PercentageSelector component
4. Create N/A modal (requires explanation)

**Critical Files:**
- `src/components/modules/checklist/QuestionCard.tsx` ⭐
- `src/components/modules/checklist/AnswerInput.tsx`
- `src/components/modules/checklist/DocumentationField.tsx`

### Phase 6: Department Pages
**Tasks:**
1. Create DepartmentPage (shows all questions for one department)
2. Filter questions by department
3. Show department progress
4. Implement prep/wrap toggle view

**Critical Files:**
- `src/pages/DepartmentPage.tsx` ⭐
- `src/components/modules/departments/DepartmentProgress.tsx`

### Phase 7: Full Checklist Page
**Tasks:**
1. Create ChecklistPage (all departments in one scrollable view)
2. Department navigation sidebar
3. Progress indicators
4. Filter by prep/wrap/answered/unanswered

**Files:**
- `src/pages/ChecklistPage.tsx` ⭐

### Phase 8: Dashboard & Summary
**Tasks:**
1. Create Dashboard with overall score
2. Show points earned, percentage, certification status
3. Department breakdown cards
4. Impact category breakdown
5. Progress visualization (charts/graphs)

**Critical Files:**
- `src/pages/DashboardPage.tsx` ⭐
- `src/components/shared/ProgressChart.tsx`
- `src/components/shared/ScoreCard.tsx`

### Phase 9: Export & Reporting
**Tasks:**
1. Create PDF export for EMA submission
2. Include all answered questions, documentation, points
3. Create CSV export
4. Create JSON export (for backup/sharing)

**Files:**
- `src/services/export/emaPdfExport.ts` ⭐
- `src/services/export/csvExport.ts`
- `src/pages/ExportPage.tsx`

### Phase 10: Polish & Features
**Tasks:**
1. Add search/filter functionality
2. Add "Best Practices" quick view
3. Add department comparison view
4. Add comments/notes feature
5. Responsive design
6. Testing
7. Documentation

## Critical User Inputs Required

### 1. All 140 Questions (Phase 2)
Need to extract from Excel PEACH sheet:
- Question text
- Point values
- Answer types
- Documentation requirements
- Impact categories

**Action**: Export PEACH sheet to CSV or parse with Python

### 2. Certification Thresholds (Phase 8)
What percentage/points are required for:
- Green Seal
- Gold Seal

**Action**: User to provide or research EMA requirements

### 3. Answer Options for Percentage Questions (Phase 2)
Some questions have custom percentage ranges. Need to identify all unique answer patterns.

## Key Design Decisions

### Question Organization
- **View 1**: By Department (most common workflow)
- **View 2**: All Questions (scrollable master list)
- **View 3**: By Impact Category (Energy, Materials, etc.)

### Prep vs Wrap Workflow
- Toggle between "Prep" and "Wrap" modes
- At Prep: Check planned actions
- At Wrap: Check completed actions
- Show both side-by-side in review mode

### N/A Handling
- Modal popup requiring explanation
- Adjusts available points
- Requires approval (note in documentation)

### Progress Tracking
- Overall percentage
- Department completion status
- Prep vs Wrap completion
- Innovation points earned

### Mobile-Friendly
- Responsive design for use on set
- Department heads can fill out on tablets/phones

## Key Differences from Carbon Calculator

| Feature | Carbon Calculator | PEACH |
|---------|------------------|-------|
| **Data Entry** | Quantitative (numbers) | Qualitative (yes/no/checkboxes) |
| **Modules** | 7 modules | 20 departments |
| **Calculations** | Emission factors × quantities | Point accumulation |
| **Workflow** | One-time entry | Prep → Wrap progression |
| **Export** | Internal reports | EMA certification submission |
| **Complexity** | Mathematical | Organizational/tracking |

## Next Steps

1. **Extract Questions from Excel**: Parse PEACH sheet to JSON
2. **Confirm Certification Thresholds**: Research EMA requirements
3. **Create Project**: Initialize Vite + React + TypeScript
4. **Begin Phase 1**: Set up project foundation

## Estimated Timeline
- Phase 1-3: 2-3 days (setup, data, state)
- Phase 4-7: 4-5 days (UI components, pages)
- Phase 8-9: 2-3 days (dashboard, export)
- Phase 10: 1-2 days (polish)

**Total**: ~2 weeks for MVP

## Questions for User
1. Do you want to start with all 20 departments, or prioritize certain ones?
2. Should users be able to customize/add questions?
3. Do you need multi-user support (different logins for department heads)?
4. Should there be a "review/approval" workflow (sustainability lead approves answers)?
5. What's the exact scoring threshold for Green Seal vs Gold Seal?
