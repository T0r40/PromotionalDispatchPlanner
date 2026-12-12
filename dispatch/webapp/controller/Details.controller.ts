import Controller from "sap/ui/core/mvc/Controller";
import type UI5Event from "sap/ui/base/Event";
import JSONModel from "sap/ui/model/json/JSONModel";
import MessageBox from "sap/m/MessageBox";
import type FlexibleColumnLayout from "sap/f/FlexibleColumnLayout";
import type App from "sap/m/App";
import type View from "sap/ui/core/mvc/View";
import type Component from "../Component";

export default class Details extends Controller {
    private app(): Component {
        return this.getOwnerComponent() as Component;
    }

    private layout(): FlexibleColumnLayout | undefined {
        const root = this.app().getRootControl() as View;
        const nav = root.byId("app") as App;
        const container = nav.getCurrentPage() as View | undefined;
        return container?.byId("layout") as FlexibleColumnLayout | undefined;
    }

    public onInit(): void {
        this.app().getRouter().getRoute("plan")?.attachPatternMatched(() => {
            this.layout()?.setLayout("TwoColumnsMidExpanded");
        });
        this.app().getRouter().getRoute("master")?.attachPatternMatched(() => {
            this.layout()?.setLayout("OneColumn");
        });
    }

    public onCapacityChanged(event: UI5Event): void {
        const value = String(event.getParameter("value") ?? "");
        (this.app().getModel("planner") as JSONModel).setProperty("/capacity", value);
        this.app().updateCapacity();
    }

    public onReview(): void {
        const model = this.app().getModel("planner") as JSONModel;
        this.app().updateCapacity();
        if (!model.getProperty("/canReview")) {
            MessageBox.warning("La propuesta no cabe en el cupo o faltan datos validos.");
            return;
        }
        MessageBox.information(
            `Tickets seleccionados: ${model.getProperty("/selectedCount")}. ` +
            `Demanda: ${model.getProperty("/demand")} de ` +
            `${model.getProperty("/capacity")} unidades.`,
            {title: "Propuesta de despacho"}
        );
    }

    public onFullScreen(): void {
        const layout = this.layout();
        if (layout) layout.setLayout(
            layout.getLayout() === "MidColumnFullScreen"
                ? "TwoColumnsMidExpanded" : "MidColumnFullScreen"
        );
    }

    public onClose(): void {
        this.layout()?.setLayout("OneColumn");
        this.app().getRouter().navTo("master");
    }
}
