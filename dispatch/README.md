
# Dispatch - Promotion Dispatch Planner

SAPUI5 freestyle educational project developed with TypeScript for Activities 1–5 of the Final Master's Project.

The application includes a local demonstration mode that runs without an SAP backend, as well as a provisional OData V4 adapter for future integration.

**Important:** Access to the `S4HANA2025` practice system was not provided. Therefore, the application was developed using simulated data, and no real connection to the SAP system has been established or tested.

## Getting Started

1. Install the latest supported Node.js LTS version.
2. Open a terminal in the project directory and install the dependencies:

   ```bash
   npm install
   ```

3. Start the application:

   ```bash
   npm start
   ```

4. Open the application in your browser.

5. Ensure that demo mode is enabled in `webapp/service/ODataConfig.ts`:

   ```typescript
   export const REMOTE_ENABLED = false;
   ```

6. Select tickets `1000000112` and `1000000290`. The simulated total demand should be **436 ST**.

7. Deselect ticket `1000000290`. The simulated demand should decrease to **201 ST**.

8. Test the following shift capacity values:

   | Capacity | Expected Result |
   |----------|-----------------|
   | 0 ST | Invalid capacity |
   | 400 ST | Demand exceeds capacity by 36 ST |
   | 436 ST | Exact capacity limit |
   | 450 ST | 14 ST of remaining capacity |

## Connecting to SAP

To enable the application to communicate with the real SAP system, the following steps are required:

1. Inspect the actual `$metadata` document of the `ZPTC_UI_TICKET_V4` OData V4 service.

2. Replace the provisional `MAPPING` configuration with the verified entity sets, property names, eligibility conditions, and service root URL.

3. Configure the UI5 proxy to connect to the SAP backend and set up the required authentication.

4. Enable remote mode in `webapp/service/ODataConfig.ts`:

   ```typescript
   export const REMOTE_ENABLED = true;
   ```

5. Never include passwords, authentication tokens, or other sensitive credentials in the GitHub repository.

6. If ticket positions are only accessible through navigation properties, update the `getPositions()` implementation accordingly.

7. Adapt the date filters to the actual OData property type (`Edm.Date` or `Edm.DateTimeOffset`).

8. Validate the returned totals, result pagination, eligibility filters, and search functionality against the real SAP system.

## Limitations

The demonstration data is intended exclusively for educational and testing purposes.

The simulated quantities deliberately match the reference totals shown in the assignment screenshots. However, **they do not represent actual results retrieved from the SAP system**.

The technical entity names and field mappings currently used in the OData adapter are provisional placeholders and must be verified against the actual service metadata.

Since access to `S4HANA2025` was not provided, the application has not been tested against the real SAP backend.

This project should therefore be considered an **academic prototype and technical implementation proposal**, rather than a fully validated SAP-integrated application.

