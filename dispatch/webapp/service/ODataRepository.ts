import ODataModel from "sap/ui/model/odata/v4/ODataModel";
import Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import type ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import type { TicketRepository } from "./ITicketRepository";
import type { Ticket, Position, Customer, Query } from "../model/Types";
import { MAPPING as M } from "./ODataConfig";

export default class ODataRepository implements TicketRepository {
    constructor(private readonly model: ODataModel) {}

    private async readAll(path: string, filters: Filter[]): Promise<Record<string, unknown>[]> {
        // Los filtros se envian al backend (no se filtra una pagina local).
        const list = this.model.bindList(path, undefined, undefined, filters) as ODataListBinding;
        const result: Record<string, unknown>[] = [];
        const size = 100;
        for (let offset = 0; ; offset += size) {
            const contexts = await list.requestContexts(offset, size);
            for (const context of contexts) {
                result.push(context.getObject() as Record<string, unknown>);
            }
            if (contexts.length < size) break;
        }
        list.destroy();
        return result;
    }

    async getTickets(q: Query): Promise<Ticket[]> {
        const filters: Filter[] = [
            new Filter(M.active, FilterOperator.EQ, true),
            new Filter(M.released, FilterOperator.EQ, true)
        ];
        if (q.search) {
            filters.push(new Filter({filters:[
                new Filter(M.ticketId, FilterOperator.Contains, q.search),
                new Filter(M.customerName, FilterOperator.Contains, q.search)
            ],and:false}));
        }
        if (q.customerId) filters.push(new Filter(M.customerId, FilterOperator.EQ, q.customerId));
        if (q.from) filters.push(new Filter(M.requestDate, FilterOperator.GE, q.from));
        if (q.to) filters.push(new Filter(M.requestDate, FilterOperator.LE, q.to));
        const rows = await this.readAll(M.ticketsPath, filters);
        return rows.map((r) => ({
            id: String(r[M.ticketId] ?? ""),
            customerId: String(r[M.customerId] ?? ""),
            customerName: String(r[M.customerName] ?? ""),
            requestDate: String(r[M.requestDate] ?? "").substring(0, 10),
            active: Boolean(r[M.active]), released: Boolean(r[M.released])
        }));
    }

    async getPositions(ticketId: string): Promise<Position[]> {
        // Se asume que hay un EntitySet de posiciones filtrable por ticket.
        // Si el servicio solo expone una navegacion, adaptar el acceso tras $metadata.
        const rows = await this.readAll(M.positionsPath, [
            new Filter(M.positionTicketId, FilterOperator.EQ, ticketId)
        ]);
        return rows.map((r) => ({
            ticketId,
            material: String(r[M.material] ?? ""),
            description: String(r[M.description] ?? ""),
            quantity: Number(r[M.quantity] ?? 0),
            unit: String(r[M.unit] ?? "")
        }));
    }

    async getCustomers(search: string): Promise<Customer[]> {
        const filters = search ? [new Filter({filters:[
            new Filter(M.customerKey, FilterOperator.Contains, search),
            new Filter(M.customerText, FilterOperator.Contains, search)
        ],and:false})] : [];
        const rows = await this.readAll(M.customersPath, filters);
        return rows.map((r) => ({
            id: String(r[M.customerKey] ?? ""),
            name: String(r[M.customerText] ?? "")
        }));
    }
}
