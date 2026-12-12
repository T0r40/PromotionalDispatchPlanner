import type { Ticket, Position, Customer, Query } from "../model/Types";

export interface TicketRepository {
    getTickets(query: Query): Promise<Ticket[]>;
    getPositions(ticketId: string): Promise<Position[]>;
    getCustomers(search: string): Promise<Customer[]>;
}
