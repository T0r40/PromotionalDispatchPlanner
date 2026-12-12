import type { TicketRepository } from "./ITicketRepository";
import type { Ticket, Position, Customer, Query } from "../model/Types";
import { demoTickets, demoPositions, demoCustomers } from "../testdata/demo";

export default class MockRepository implements TicketRepository {
    async getTickets(q: Query): Promise<Ticket[]> {
        const term = q.search.toLocaleLowerCase();
        return demoTickets.filter((t) => t.active && t.released)
            .filter((t) => !term || t.id.toLocaleLowerCase().includes(term) ||
                        t.customerName.toLocaleLowerCase().includes(term))
            .filter((t) => !q.customerId || t.customerId === q.customerId)
            .filter((t) => !q.from || t.requestDate >= q.from)
            .filter((t) => !q.to || t.requestDate <= q.to);
    }

    async getPositions(ticketId: string): Promise<Position[]> {
        return demoPositions.filter((p) => p.ticketId === ticketId);
    }

    async getCustomers(search: string): Promise<Customer[]> {
        const term = search.toLocaleLowerCase();
        return demoCustomers.filter((c) => !term ||
            c.id.includes(term) || c.name.toLocaleLowerCase().includes(term));
    }
}
