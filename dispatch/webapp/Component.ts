import UIComponent from "sap/ui/core/UIComponent";
import JSONModel from "sap/ui/model/json/JSONModel";
import ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type { Ticket, Query, Position } from "./model/Types";
import { consolidate, totalDemand, checkCapacity } from "./model/Planning";
import type { TicketRepository } from "./service/ITicketRepository";
import MockRepository from "./service/MockRepository";
import ODataRepository from "./service/ODataRepository";
import { REMOTE_ENABLED, SERVICE_ROOT } from "./service/ODataConfig";

export default class Component extends UIComponent {
    public static metadata = { manifest: "json" };
    public repository!: TicketRepository;
    private planVersion = 0;

    public init(): void {
        super.init();
        this.setModel(new JSONModel({
            query: {search:"", customerId:"", from:"", to:""},
            tickets: [], customers: [], total: 0, loading: false
        }), "data");
        this.setModel(new JSONModel({
            selectedIds: [], selectedTickets: [], selectedCount: 0, planError: "",
            materials: [], demand: 0, capacity: "", balance: 0,
            occupancy: 0, barPercent: 0, capacityText: "Sin cupo",
            capacityState: "None", canPrepare: false, canReview: false,
            loading: false
        }), "planner");
        if (REMOTE_ENABLED) {
            const backend = new ODataModel({
                serviceUrl: SERVICE_ROOT, synchronizationMode: "None",
                operationMode: "Server", groupId: "$auto"
            });
            this.setModel(backend, "backend");
            this.repository = new ODataRepository(backend);
        } else {
            this.repository = new MockRepository();
        }
        this.getRouter().initialize();
    }

    public async loadTickets(): Promise<void> {
        const data = this.getModel("data") as JSONModel;
        data.setProperty("/loading", true);
        try {
            const result = await this.repository.getTickets(
                data.getProperty("/query") as Query
            );
            data.setProperty("/tickets", result);
            data.setProperty("/total", result.length);
        } finally {
            data.setProperty("/loading", false);
        }
    }

    public setSelected(ticket: Ticket, selected: boolean): void {
        const planner = this.getModel("planner") as JSONModel;
        const previous = planner.getProperty("/selectedTickets") as Ticket[];
        const next = selected
            ? [...previous.filter((t) => t.id !== ticket.id), ticket]
            : previous.filter((t) => t.id !== ticket.id);
        planner.setProperty("/selectedTickets", next);
        planner.setProperty("/selectedIds", next.map((t) => t.id));
        planner.setProperty("/selectedCount", next.length);
        planner.setProperty("/canPrepare", next.length > 0);
        void this.recalculatePlan().catch((error: unknown) => {
            planner.setProperty("/planError", String(error));
            planner.setProperty("/canReview", false);
        });
    }

    public async recalculatePlan(): Promise<void> {
        const run = ++this.planVersion;
        const planner = this.getModel("planner") as JSONModel;
        const selected = planner.getProperty("/selectedTickets") as Ticket[];
        planner.setProperty("/loading", true);
        planner.setProperty("/canReview", false);
        planner.setProperty("/planError", "");
        try {
            const lists = await Promise.all(
                selected.map((ticket) => this.repository.getPositions(ticket.id))
            );
            if (run !== this.planVersion) return;
            const all: Position[] = lists.flat();
            const rows = consolidate(all);
            planner.setProperty("/materials", rows);
            planner.setProperty("/demand", totalDemand(rows));
            this.updateCapacity();
        } catch (error) {
            if (run === this.planVersion) {
                planner.setProperty("/materials", []);
                planner.setProperty("/demand", 0);
                planner.setProperty("/planError", String(error));
            }
            throw error;
        } finally {
            if (run === this.planVersion) {
                planner.setProperty("/loading", false);
                this.updateCapacity();
            }
        }
    }

    public updateCapacity(): void {
        const planner = this.getModel("planner") as JSONModel;
        const check = checkCapacity(
            Number(planner.getProperty("/demand")),
            String(planner.getProperty("/capacity") ?? ""),
            Number(planner.getProperty("/selectedCount"))
        );
        planner.setProperty("/balance", check.balance);
        planner.setProperty("/occupancy", check.occupancy);
        planner.setProperty("/barPercent", Math.max(0, Math.min(100, check.occupancy)));
        planner.setProperty("/capacityText", check.description);
        planner.setProperty("/capacityState", check.state === "Invalid" ? "None" : check.state);
        planner.setProperty("/canReview", !planner.getProperty("/loading") &&
            !planner.getProperty("/planError") && check.canReview);
    }
}
