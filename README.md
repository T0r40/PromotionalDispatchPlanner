# PromotionalDispatchPlanner
SAPUI5 Freestyle · TypeScript · OData V4


# Dispatch Planner — SAPUI5 Freestyle Final Master's Project

A **SAPUI5 freestyle application built with TypeScript** to help a distribution team prepare a dispatch plan for an upcoming shift. Users can look up eligible promotion tickets, select multiple tickets, consolidate their material requirements, and check whether the resulting demand fits within the shift's available capacity.

This repository is the implementation proposal for my final master's project. It follows the five activities described in the assignment and includes a **local demo mode** so that the main planning rules can be explored without an SAP backend.

> **Project context and access limitation**
>
> I was not provided with access to the `S4HANA2025` practice system. For this reason, I developed the application's structure, UI controllers, planning logic, and sample dataset locally. The OData V4 integration layer is included as a starting point, but its entity names, field mappings, authentication, and behavior **have not been verified against the actual SAP service**. The demonstration results are simulated and must not be interpreted as live SAP results.

## Project goals

The aim is to turn a selection of released promotion tickets into a dispatch proposal that can be reviewed before the shift begins. The application is designed to:

- Display tickets that meet the active/released eligibility conditions.
- Search for tickets and filter them by customer and request date.
- Let users select multiple tickets without changing the backend records.
- Load their positions and consolidate quantities by **material and unit of measure**.
- Show total demand, available capacity, occupancy, and remaining balance.
- Disable the review action when the capacity is invalid or insufficient.
- Keep the selected tickets and capacity in the **current application session**.

## Technology stack

| Technology | Purpose |
| --- | --- |
| SAPUI5 `1.136.0` | UI framework used in the project configuration |
| TypeScript | Application logic and controllers |
| XML Views | Definition of the SAPUI5 screens |
| SAP Fiori tools / UI5 Tooling | Project generation and local development workflow |
| `sap.f.FlexibleColumnLayout` | Master/detail navigation |
| `sap.uxap.ObjectPageLayout` | Dispatch-plan detail page |
| `sap.ui.comp.filterbar.FilterBar` | Search and filtering interface |
| JSON models | Local query, selection, capacity, and proposal state |
| OData V4 model | Intended interface with the SAP practice service |
| Node.js and npm | Dependency management and development scripts |

**SAP system identified by the assignment:** `S4HANA2025`  
**OData V4 service:** `ZPTC_UI_TICKET_V4` / `ZPTC_UI_TICKET (0001)`  
**Application ID / namespace:** `com.logali.dispatch`

## Functional scope: the five activities

### Activity 1 — Create the application

The project defines an SAPUI5 freestyle application with TypeScript, XML views, and an MVC-style separation between views and controllers. The navigation shell uses an `App` root view, a `Container` view with `FlexibleColumnLayout`, a `Master` ticket list, and a `Details` dispatch-plan page.

### Activity 2 — Read and filter eligible tickets

The master screen provides a filter bar and a ticket table. The OData repository is designed to apply **active** and **released** criteria in addition to the user's search filters. The table uses a growing threshold of 20 rows.

**Implementation note:** the current repository adapter retrieves records into an array before binding the table, so its list growth is UI-side. Server-side pagination and the actual OData `$count` must still be validated and, if required, completed when access to the service becomes available.

### Activity 3 — Prepare a shift and consolidate materials

Selected tickets are stored in the planner JSON model. The application loads their positions, groups them using a composite **material + unit** key, and calculates the demand total. A single material can therefore contribute quantities from more than one ticket.

The planning logic rejects invalid quantities and avoids silently summing incompatible units of measure.

### Activity 4 — Validate capacity and review the proposal

The dispatch page contains a capacity input, occupancy and balance indicators, and a **Review Proposal** action. The button is enabled only when the capacity is a positive finite number, at least one ticket is selected, and demand does not exceed capacity.

The review action displays an informational summary; it **does not post or update tickets** in SAP.

### Activity 5 — Advanced search

The interface includes a general search field, a customer value-help dialog, and a request-date range. In demo mode, the customer list comes from the included sample data. In connected mode, it is intended to come from the service's customer collection after confirming the actual metadata.

Case/accent comparison tests such as *García* vs *GARCIA* or *Domestique* vs *DOMÉSTIQUE* require the real service and cannot be verified with the provided demo dataset.

## Project structure

```text
dispatch/
├── .gitignore
├── README.md
├── package.json
├── tsconfig.json
├── ui5.yaml
├── test/
│   └── logic.test.mjs
└── webapp/
    ├── Component.ts
    ├── index.html
    ├── manifest.json
    ├── controller/
    │   ├── Master.controller.ts
    │   └── Details.controller.ts
    ├── view/
    │   ├── App.view.xml
    │   ├── Container.view.xml
    │   ├── Master.view.xml
    │   └── Details.view.xml
    ├── model/
    │   ├── Planning.ts
    │   └── Types.ts
    ├── service/
    │   ├── ITicketRepository.ts
    │   ├── MockRepository.ts
    │   ├── ODataConfig.ts
    │   └── ODataRepository.ts
    ├── testdata/
    │   └── demo.ts
    └── i18n/
        └── i18n.properties
```

### Main files

| File | Responsibility |
| --- | --- |
| `webapp/Component.ts` | Creates the shared JSON models, selects the repository, manages ticket selection, and recalculates the plan. |
| `webapp/manifest.json` | Defines the application ID, dependencies, and master/detail routes. |
| `webapp/view/App.view.xml` | Hosts the application's root navigation control. |
| `webapp/view/Container.view.xml` | Hosts the flexible-column layout. |
| `webapp/view/Master.view.xml` | Contains the search filters and ticket list. |
| `webapp/view/Details.view.xml` | Displays capacity, consolidated materials, and selected tickets. |
| `webapp/controller/Master.controller.ts` | Handles searching, clearing filters, selecting tickets, and customer value help. |
| `webapp/controller/Details.controller.ts` | Handles capacity changes, proposal review, and layout navigation. |
| `webapp/model/Planning.ts` | Implements material consolidation and capacity calculations. |
| `webapp/model/Types.ts` | Declares the TypeScript data interfaces. |
| `webapp/service/ITicketRepository.ts` | Defines the shared ticket/customer/position retrieval contract. |
| `webapp/service/MockRepository.ts` | Serves the local demonstration data. |
| `webapp/service/ODataConfig.ts` | Contains the remote-mode flag and **provisional** service mapping. |
| `webapp/service/ODataRepository.ts` | Implements the proposed OData V4 reads and filtering. |
| `webapp/testdata/demo.ts` | Contains synthetic tickets, customers, and material positions. |
| `test/logic.test.mjs` | Checks the reference totals and capacity arithmetic. |

## Getting started locally

### Requirements

Install:

1. [Node.js](https://nodejs.org/) and npm (an actively supported LTS release).
2. [Visual Studio Code](https://code.visualstudio.com/).
3. [Git](https://git-scm.com/) (recommended for version control).
4. [SAP Fiori tools — Extension Pack](https://marketplace.visualstudio.com/items?itemName=SAPSE.sap-ux-fiori-tools-extension-pack) in VS Code (recommended for SAPUI5 development).
5. A modern browser such as Chrome.

### Install and run

Open a terminal in the folder containing `package.json`:

```bash
cd dispatch
npm install
npm start
```

The configured start script runs UI5 Tooling on **port 8080** and opens `index.html`. If the browser does not open automatically, navigate to `http://localhost:8080/index.html`.

The demo repository is enabled by default:

```typescript
// webapp/service/ODataConfig.ts
export const REMOTE_ENABLED = false;
```

In this mode, the app uses the example tickets and positions in `webapp/testdata/demo.ts` and does not require SAP authentication.

### Other available commands

```bash
npm run build       # UI5 build (requires installed dependencies)
npm run typecheck   # TypeScript type checking
npm run test:logic  # Standalone checks for reference arithmetic
```

`npm run test:logic` uses Node.js built-in assertions. It checks the simulated totals and balances; it is **not** an end-to-end UI test or an OData integration test.

## Walkthrough with the sample data

The demo data is intentionally small. It contains six ticket records, of which four meet the active/released conditions. It therefore **does not reproduce the assignment's original 124-ticket list or its 40-result customer filter**.

To check the consolidation and capacity rules:

1. Start the application in demo mode and clear any filters.
2. Select tickets `1000000112` and `1000000290`.
3. Choose **Preparar turno** to open the plan.
4. Check the combined demand and the total for material `EWMS4-01`.
5. Try capacities `0`, `400`, `436`, and `450`.
6. Remove `1000000290` to check that the demand is recalculated.

### Expected reference calculations

| Scenario | Expected result |
| --- | ---: |
| Ticket `1000000112` only | **201 ST** |
| Tickets `1000000112` + `1000000290` | **436 ST** |
| Consolidated material `EWMS4-01` | **196 ST** |
| Capacity 400 ST, demand 436 ST | **−36 ST**, review disabled |
| Capacity 436 ST, demand 436 ST | **0 ST**, exact limit |
| Capacity 450 ST, demand 436 ST | **14 ST** available, review enabled |

These figures are based on the **assignment's reference values** and deliberately reproduced in the local sample data. They are not measurements obtained from `S4HANA2025`.

## Intended SAP OData V4 integration

The application separates data access through `ITicketRepository`, with a mock implementation and a proposed OData implementation. Once access to the system has been granted, the following work is still required:

1. Open the real `ZPTC_UI_TICKET_V4` service and inspect its **`$metadata`** document.
2. Confirm ticket, position, and customer entity sets and their field names.
3. Confirm how the service represents **active** and **released** tickets, plus date types and associations.
4. Replace the placeholder paths and properties in `webapp/service/ODataConfig.ts`.
5. Configure a local proxy and the required SAP authentication **outside the repository**.
6. Adjust position retrieval if the service exposes positions only through navigation properties.
7. Complete and verify server-side paging, total count, and combined query behavior.
8. Enable remote mode only after these steps:

   ```typescript
   export const REMOTE_ENABLED = true;
   ```

9. Re-run the functional tests against live data and document the actual results.

The current placeholder mappings (for example `/Tickets`, `/TicketItems`, and `/Customers`) are **examples, not verified entity-set names**. Likewise, the `/odata/` service root is a local placeholder until a proxy is configured.

## Design decisions

- **Read-only business data:** the application is intended to read existing tickets, not modify them to prepare a plan.
- **Session-based planning:** selection, consolidated demand, and capacity are held in JSON models; a page reload resets this state.
- **Repository abstraction:** the UI logic can be developed with simulated data while keeping a defined boundary for a future SAP connection.
- **Unit-aware aggregation:** material quantities are grouped by material and unit, and mixed units require explicit conversion before a total is accepted.
- **Separation of concerns:** controllers manage interaction, the planning module holds calculation rules, and repository classes handle data retrieval.

## Verification status and limitations

**Verified locally:** the standalone arithmetic test (`npm run test:logic`) passes for the reference values `201`, `436`, `196`, `−36`, `0`, and `14`.

**Not verified:** a complete SAPUI5 browser run, a successful TypeScript/UI5 production build, connection or authentication to `S4HANA2025`, the live metadata, backend pagination/count, real search behavior, and the original E1–E9 browser/network evidence.

This repository should be assessed as an **academic prototype and technical implementation proposal**, not as evidence of a deployed or fully tested SAP-integrated application.

## Academic context

**Final Master's Project — SAPUI5 / SAP Fiori Development**  
Focus: SAPUI5 freestyle, TypeScript, XML views, MVC, OData V4, master/detail navigation, material-demand aggregation, and capacity validation.

The accompanying technical report documents the design, source files, test scenarios, and the constraints caused by the lack of access to the practice system.
