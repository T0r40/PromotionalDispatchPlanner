import Controller from "sap/ui/core/mvc/Controller";
import type UI5Event from "sap/ui/base/Event";
import JSONModel from "sap/ui/model/json/JSONModel";
import SearchField from "sap/m/SearchField";
import Input from "sap/m/Input";
import DateRangeSelection from "sap/m/DateRangeSelection";
import Table from "sap/m/Table";
import ColumnListItem from "sap/m/ColumnListItem";
import SelectDialog from "sap/m/SelectDialog";
import StandardListItem from "sap/m/StandardListItem";
import MessageBox from "sap/m/MessageBox";
import MessageToast from "sap/m/MessageToast";
import type Component from "../Component";
import type { Ticket, Customer } from "../model/Types";

function formatDate(date: Date | null): string {
    if (!date) return "";
    const year = String(date.getFullYear());
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export default class Master extends Controller {
    private customerDialog?: SelectDialog;

    private app(): Component {
        return this.getOwnerComponent() as Component;
    }

    public onInit(): void {
        // El cambio de filtros no elimina la seleccion del planificador.
        void this.app().loadTickets().catch((error: unknown) => {
            MessageBox.error(`No se pudo cargar la lista: ${String(error)}`);
        });
    }

    public async onSearch(): Promise<void> {
        const search = this.byId("generalSearch") as SearchField;
        const dates = this.byId("dateRange") as DateRangeSelection;
        const data = this.app().getModel("data") as JSONModel;
        data.setProperty("/query", {
            search: search.getValue().trim(),
            customerId: String(data.getProperty("/query/customerId") ?? ""),
            from: formatDate(dates.getDateValue()),
            to: formatDate(dates.getSecondDateValue())
        });
        try {
            await this.app().loadTickets();
        } catch (error) {
            MessageBox.error(`Error al filtrar: ${String(error)}`);
        }
    }

    public async onClear(): Promise<void> {
        (this.byId("generalSearch") as SearchField).setValue("");
        (this.byId("customerInput") as Input).setValue("");
        (this.byId("dateRange") as DateRangeSelection).setValue("");
        const data = this.app().getModel("data") as JSONModel;
        data.setProperty("/query", {search:"", customerId:"", from:"", to:""});
        try {
            await this.app().loadTickets();
        } catch (error) {
            MessageBox.error(`Error al limpiar filtros: ${String(error)}`);
        }
    }

    public onSelectionChange(event: UI5Event): void {
        const item = event.getParameter("listItem") as ColumnListItem;
        const selected = Boolean(event.getParameter("selected"));
        const ticket = item.getBindingContext("data")?.getObject() as Ticket | undefined;
        if (ticket) this.app().setSelected(ticket, selected);
    }

    public onUpdateFinished(): void {
        const table = this.byId("ticketsTable") as Table;
        const planner = this.app().getModel("planner") as JSONModel;
        const ids = new Set(planner.getProperty("/selectedIds") as string[]);
        for (const item of table.getItems()) {
            const ticket = item.getBindingContext("data")?.getObject() as Ticket | undefined;
            if (ticket) table.setSelectedItem(item, ids.has(ticket.id));
        }
    }

    public async onPrepare(): Promise<void> {
        const planner = this.app().getModel("planner") as JSONModel;
        if (Number(planner.getProperty("/selectedCount")) === 0) return;
        try {
            await this.app().recalculatePlan();
            this.app().getRouter().navTo("plan");
        } catch (error) {
            MessageBox.error(`No se pudieron consolidar posiciones: ${String(error)}`);
        }
    }

    public async onCustomerHelp(): Promise<void> {
        const app = this.app();
        const data = app.getModel("data") as JSONModel;
        try {
            data.setProperty("/customers", await app.repository.getCustomers(""));
        } catch (error) {
            MessageBox.error(`No se pudo consultar Customer: ${String(error)}`);
            return;
        }
        if (!this.customerDialog) {
            this.customerDialog = new SelectDialog({
                title: "Seleccionar cliente",
                items: {
                    path: "data>/customers",
                    template: new StandardListItem({
                        title: "{data>name}", description: "{data>id}"
                    })
                },
                confirm: (event: UI5Event) => {
                    const item = event.getParameter("selectedItem") as StandardListItem | undefined;
                    const customer = item?.getBindingContext("data")?.getObject() as Customer | undefined;
                    if (!customer) return;
                    data.setProperty("/query/customerId", customer.id);
                    (this.byId("customerInput") as Input).setValue(customer.name);
                    MessageToast.show(`Cliente elegido: ${customer.id}`);
                },
                search: (event: UI5Event) => {
                    const term = String(event.getParameter("value") ?? "");
                    void app.repository.getCustomers(term)
                        .then((rows) => data.setProperty("/customers", rows))
                        .catch((e: unknown) => MessageBox.error(String(e)));
                }
            });
            this.getView()?.addDependent(this.customerDialog);
        }
        this.customerDialog.open();
    }
}
