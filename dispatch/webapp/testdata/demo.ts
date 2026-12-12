import type { Ticket, Position, Customer } from "../model/Types";

// Datos didacticos creados para trabajar SIN sistema SAP.
// NO representan una extraccion del backend S4HANA2025.
export const demoTickets: Ticket[] = [
    {id:"1000000112",customerId:"0012100001",customerName:"Cliente practica A",
     requestDate:"2026-05-16",active:true,released:true},
    {id:"1000000290",customerId:"0012100002",customerName:"Cliente practica B",
     requestDate:"2026-05-16",active:true,released:true},
    {id:"1000000469",customerId:"0012100003",customerName:"Cliente practica C",
     requestDate:"2026-05-17",active:true,released:true},
    {id:"1000000477",customerId:"0012100004",customerName:"Cliente practica D",
     requestDate:"2026-05-17",active:true,released:true},
    {id:"1000000475",customerId:"0012100005",customerName:"Cliente practica E",
     requestDate:"2026-05-18",active:false,released:true},
    {id:"1000000600",customerId:"0012100006",customerName:"Cliente practica F",
     requestDate:"2026-05-18",active:true,released:false}
];

// Reproduce solo los totales de referencia del enunciado: 201 + 235 = 436 ST.
export const demoPositions: Position[] = [
    {ticketId:"1000000112",material:"EWMS4-01",description:"Articulos diversos",quantity:100,unit:"ST"},
    {ticketId:"1000000112",material:"MZ-TG-V120",description:"Material V120",quantity:44,unit:"ST"},
    {ticketId:"1000000112",material:"MZ-TG-V200",description:"Material V200",quantity:35,unit:"ST"},
    {ticketId:"1000000112",material:"MZ-FG-M550",description:"Material M550",quantity:22,unit:"ST"},
    {ticketId:"1000000290",material:"EWMS4-01",description:"Articulos diversos",quantity:96,unit:"ST"},
    {ticketId:"1000000290",material:"MZ-FG-M500",description:"Material M500",quantity:76,unit:"ST"},
    {ticketId:"1000000290",material:"MZ-TG-V200",description:"Material V200",quantity:50,unit:"ST"},
    {ticketId:"1000000290",material:"MZ-FG-M525",description:"Material M525",quantity:13,unit:"ST"},
    {ticketId:"1000000469",material:"MZ-TG-V120",description:"Material V120",quantity:10,unit:"ST"},
    {ticketId:"1000000477",material:"MZ-FG-M500",description:"Material M500",quantity:15,unit:"ST"}
];

export const demoCustomers: Customer[] = demoTickets.map(
    (ticket) => ({id:ticket.customerId,name:ticket.customerName})
);
