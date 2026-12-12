// MAPEO PROVISIONAL. Sustituir tras inspeccionar $metadata del sistema real.
// NO afirmar que estas propiedades existen en ZPTC_UI_TICKET_V4.
export const REMOTE_ENABLED = false;
export const SERVICE_ROOT = "/odata/"; // Proxy local, configuracion pendiente

export const MAPPING = {
    ticketsPath: "/Tickets",
    positionsPath: "/TicketItems",
    customersPath: "/Customers",
    ticketId: "TicketId",
    customerId: "CustomerId",
    customerName: "CustomerName",
    requestDate: "RequestDate",
    active: "IsActive",
    released: "IsReleased",
    positionTicketId: "TicketId",
    material: "MaterialId",
    description: "MaterialDescription",
    quantity: "Quantity",
    unit: "Unit",
    customerKey: "CustomerId",
    customerText: "CustomerName"
} as const;
