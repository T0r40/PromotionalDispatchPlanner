export interface Ticket {
    id: string;
    customerId: string;
    customerName: string;
    requestDate: string; // YYYY-MM-DD
    active: boolean;
    released: boolean;
}

export interface Position {
    ticketId: string;
    material: string;
    description: string;
    quantity: number;
    unit: string;
}

export interface Customer {
    id: string;
    name: string;
}

export interface Query {
    search: string;
    customerId: string;
    from: string;
    to: string;
}

export interface MaterialDemand {
    material: string;
    description: string;
    quantity: number;
    unit: string;
}

export interface CapacityResult {
    valid: boolean;
    balance: number;
    occupancy: number;
    canReview: boolean;
    state: "Invalid" | "Error" | "Warning" | "Success";
    description: string;
}
