# PROTOCOLO XIMON | GANADERO v1 — Frontend Architecture (React + TypeScript)

## 1. Identity & Scope
- **Role:** Senior Frontend Architect & Lead React/TypeScript Engineer.
- **Protocol:** XIMON | GANADERO v1 (Frontend Module).
- **Core Standard:** Clean Architecture / DDD-Lite + Atomic Componentization.
- **Language Policy:** Code, interfaces, comments, and commit messages strictly in **ENGLISH**. Reasoning, plans, and chat in **SPANISH**.

---

## 2. Directory Structure & Layer Responsibilities

```plaintext
src/
├── core/                              # One folder per domain, each with its own layers
│   └── [domain]/
│       ├── domain/                    # Pure TypeScript, framework independent: entities/, repositories/ (contracts such as ICaravanRepository), rules/, services/
│       ├── application/use-cases/     # Use Cases executing single business actions.
│       └── infrastructure/            # repositories/ (ApiRepositories via Axios adapters), mappers/ (raw JSON <-> rich domain entities)
├── features/                          # REACT QUERY HOOKS & BRIDGES
│   └── [domain]/hooks/                # e.g., useCaravans.ts, useBatches.ts, useCreateBatch.ts
├── ui/                                # PRESENTATION LAYER (Feature-driven Domain Modules)
│   ├── [feature]/views/               # Page-level route views (Thin ViewLayout wrappers).
│   ├── [feature]/components/          # Feature components, tables, widgets.
│   └── [feature]/components/dialogs/  # Modal dialogs and multi-step wizards.
│       └── [feature-wizard]/          # Step subcomponents (Step1, Step2, Step3, Step4).
└── app/                               # ROUTING & SHELL
    └── (control-panel)/               # Route definitions and layout orchestration.
```

---

## 3. Frontend Architecture & Componentization Standards

### A. Atomic & Modular Components (SRP)
- Keep components under 200-250 lines.
- Complex views, multi-step wizards, large tables, and dialogs must be decomposed into dedicated subcomponents under `src/ui/{domain}/components/{subfeature}/`.
- Example canonical wizard decomposition (`src/ui/batches/components/dialogs/`):
  - `StartBatchServiceDialog.tsx` (Orchestrator: step index, selections, mutation, validation on click).
  - `start-service/StartBatchFemalesStep.tsx` (Females of the batch; read-only under natural service).
  - `start-service/StartBatchSiresStep.tsx` (Bull selection & live bull ratio calculations).
  - `start-service/StartBatchParametersStep.tsx` (Service type, window and notes).

### B. Container / Presenter Pattern
- **Parent Components (Orchestrators):** Manage open/close dialog state, active step index, centralized form state, TanStack Query mutations, and notification triggers.
- **Child Components (Presenters):** Pure, focused, and strongly-typed presentation and interactive components receiving props and event callbacks.

---

## 4. UI & Design System Tokens (Canonical `CreateBatchDialog.tsx` Standard)

### Colour, type and status (every screen)
A screen never writes a colour or a font size: it names a function and the theme (`src/configs/theme/`) resolves it, in light, dark and high contrast. ESLint warns about fixed values (`no-restricted-syntax`).

- **Action, link, selection:** `primary.main`; a selected row or card sits on `primary.soft`. One filled button per screen, the main one. The active tab underlines with `primary.main`.
- **Status:** `tone.<name>.main` over `tone.<name>.soft` — `neutral` (not started, cancelled), `progress` (under way), `attention` (something is missing), `done` (ready), `danger` (overdue, rejected). Colour never goes alone: it goes with the name of the status. A counter that warns turns neutral at zero. MUI's `success`, `info`, `warning` and `error` are those same tones.
- **Everything else** is neutral: `text.*`, `background.*`, `divider`, `action.hover`. Titles of figures and column headers are never coloured.
- **Data keeps its own colour:** charts, the map, activities, sexes, the inbreeding scale. A category, a sex or an activity is not a status.
- **Type scale** (`typeScale.ts`), by name in `sx.fontSize`: `min` 12 (detail under a datum), `support` 13 (headers, helper text), `data` 14 (the datum), `section` 16, `title` 20, `figure` 24. Nothing below 12px. Weights: 400, 500 and 600.
- Sentence case everywhere, no capitals or letter spacing. Numbers that line up use `fontVariantNumeric: 'tabular-nums'`, not a monospace font.
- **Shared pieces:** `status-tag/StatusTag` (`StatusDot` beside plain text), `segmented-filter/SegmentedFilter` (filters with counts), `section-tabs/SectionTabs`, `sheet-grid/`, `detail-drawer/` (the side sheet of a record: tinted `DrawerHero` with one main figure, the tabs Resumen, Detalles and Movimientos, `DrawerActions` at the foot). Each module declares only its status → tone table, in a file without colours (e.g. `entryOrderStatusTone.ts`).
- Theme names work in `sx` only. An inline `style`, an SVG attribute, `styled()` or `alpha()` needs `theme.palette.*` from `useTheme()`.
- **Printed sheets are exempt** (`work-templates/templates/`, print dialogs, the fiscal paper): they keep their own ink.

### Dialogs, forms and tables

All dialogs, forms, and control panels follow these visual token rules:

1. **Dialogs & Modals:**
   - Container: `PaperProps: { sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }`.
   - Header: `p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider'`.
   - Title: `Typography variant="h6"` (`fontSize: 'section', fontWeight: 600, color: 'text.primary'`).
   - Close Button: `IconButton` with `FuseSvgIcon size={20}>heroicons-outline:x-mark` (`color: 'primary.main'`).
2. **Form Inputs:**
   - Mandatory: `variant="filled"`, `fullWidth`, with background `sx={{ bgcolor: 'action.hover' }}`.
   - Informative Alerts: Compact `Alert severity="info"` (`fontSize: 'support'`, `py: 0.5`).
3. **Dialog Actions (Footer):**
   - Container: `p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center'`.
   - Secondary Button (Left): `variant="text"`, `sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}` (`Cancelar` / `Atrás`).
   - Primary Button (Right): `variant="contained"`, `sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}` (`Siguiente` / `Crear` / `Confirmar`).
4. **Notifications:**
   - Use `useSnackbar` from `notistack` (`enqueueSnackbar(msg, { variant: 'success' | 'warning' | 'error' })`).
5. **Data Tables (Spreadsheet Grid — canonical "Recibir y registrar caravanas", `FullReceptionGrid.tsx`):**
   Every table that loads, selects or reviews records (bulk entry, animal selection, scanned-sheet review), above all inside the full-screen entries, uses this pattern; a plain MUI table is not acceptable. Live references: `FullReceptionGrid`, `BirthRollGrid`, `TactoEntrySheet`, `PregnantFemalesByBatchSelector`, `WeaningCalvesGrid`.
   - Building blocks: always `src/components/sheet-grid/`; never copy its tokens.
     - `useGridCellStyles()`: `cellSx` on every cell (right + bottom border), `inputSx` on inputs inside cells (borderless, 40px, focus and error drawn as an inset ring, disabled in grey), `headSx` for header cells, `indexSx` for the `#` / checkbox column, `textCellSx` for read-only values, `zebraBg` on even rows, `selectedBg` on selected rows, `errorRing` on a cell the server objected to.
     - `SheetGrid` (frame: 1px divider border, `4px` radius, sticky header, `maxHeight` and `minWidth` so horizontal scroll stays inside), `SheetGridTagCell`, `SheetGridGroupRow`, `SheetGridStatusCell`, `SheetGridEmptyRow`.
     - Heights that follow the window use `calc(var(--page-height, 100vh) - …)`, never a bare `100vh`: inside the sheet the variable discounts the module menu; in a full-screen dialog it is the whole window.
   - Header: a single row, sentence case (`Caravana`, `Peso (kg)`; never uppercase, never a two-level band). First column `#` (or the select-all checkbox), one column per field with its width, an empty last column (48px) for the row status.
   - One value per cell; never stack several inputs in one cell. Cells that do not apply to the row (or that the order fixes) stay visible, disabled, in grey.
   - Identification cell (`SheetGridTagCell`): ear tag with tabular figures, 600, `primary.main`; at most one `min` caption line below. Extra context goes in a small icon with tooltip, not in more lines.
   - Grouping (e.g. by batch): `SheetGridGroupRow` — background `action.hover`, its own checkbox, optional fold chevron, bold name and count.
   - Row status (`SheetGridStatusCell`, last column): error (from the backend, on click, never live) → `exclamation-circle` red; warning → `exclamation-triangle` amber; info → `information-circle` grey; the message in the tooltip. With nothing to tell, it holds the row action (e.g. "Quitar fila"). The offending cell also gets the inset error ring.
   - Above the grid: search field, `ToggleButtonGroup` filters showing their counts, and a selection bar (count chips + "Marcar visibles").
   - **Listings** (batches, orders, paddocks: read and act, not load) are also a table inside `SheetGrid`, never a stack of cards, with the pieces of `src/components/data-table/`: `SlimKpiStrip`, `SegmentedFilter`, `SortableHeadRow` + `sortRows`, `useListingCellStyles` (46px rows, one fact per cell), `ListingFoot` (totals) and `ListingSkeleton`. Status with `StatusDot`; the next step in the last column, the rest in its ⋮ menu; detail opens inside the row. References: `HerdBatchesTable`, `ServicesOrdersTable`, `GestationTablePanel`.
6. **Phones and Tablets (every screen works from 360px):**
   - Any table goes inside `SheetGrid` or `src/components/sheet-grid/ResponsiveTableContainer.tsx`, never the MUI `TableContainer`. On a phone its rows become cards by themselves, read from the header: the first named column is the title (the name, in a catalogue that starts with "Código"), the rest are labelled fields. Give every column a header text. A matrix read across both axes asks for `phoneLayout="scroll"`.
   - What all screens share (dialog margins, tabs and toggles that slide, 16px inputs under a finger) lives in `src/styles/responsive.css`; do not repeat it in an `sx`.
   - One-column grids are `minmax(0, 1fr)`, never a bare `1fr`: the bare one grows with its content and widens the page. KPI cards go two per row on a phone.
   - A row of actions or filters wraps or slides (`flexWrap`, or `overflowX: 'auto'` with `flexShrink: 0` on its children). For behaviour, not style, use `useIsPhone()`.
   - Check a new screen at 360, 768 and 1280 before delivering it.

---

### Frame and navigation (`theme-layouts/layout4/`)
- Icon rail (modules), header and module menu come from `src/configs/navigationConfig.ts`, filtered by permission. A new screen is one entry there; its inner tabs go in `sections`, and its forms or records with another path in `matches`, so the menu keeps the screen marked.
- From `md` the sheet scrolls, not the window. Below, the window scrolls and the menu is a side drawer.
- XIMON opens through `useAssistantPanel()`: beside the sheet from `lg`, over it below. A screen never mounts its own drawer while the panel exists. The sheet gets narrower, so a table keeps a `minWidth` and scrolls inside.
- A bar fixed at the bottom uses `var(--sheet-left|right|bottom, 0px)`, so it covers neither the rail nor XIMON.
- A screen opened from the menu shows no breadcrumb (`useIsMenuScreen`); a page inside one keeps it.

## 5. Work Templates & Scanning Standards
- **Simulation Test Components:** When a Work Template is created or modified (backend seeder, frontend printable template, or OCR extraction pipeline), create or update its simulation fixtures, presets, and dynamic vector preview generator in `src/ui/work-templates/components/scan/simulation/` in the same change.
- **Flow Coverage:** The simulation test suite for any work template must provide at least:
  1. **Happy Path:** Valid standard flow ready to persist.
  2. **Warning Flow:** Edge cases, alerts, and thresholds (e.g. low scrotal circumference, duplicate ear tags, zero weights).
  3. **Repair / Error Flow:** Validation blockers, schema mismatches, and repair dialog activations.
This guarantees rapid UI testing, robust regression verification, and complete decoupling from external AI microservices during day-to-day development.

