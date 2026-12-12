import type { Position, MaterialDemand, CapacityResult } from "./Types";

export function consolidate(items: Position[]): MaterialDemand[] {
    const result = new Map<string, MaterialDemand>();
    for (const item of items) {
        if (!Number.isFinite(item.quantity) || item.quantity < 0) {
            throw new Error("La cantidad debe ser un numero no negativo");
        }
        // No mezclar unidades diferentes sin conversion autorizada.
        const key = JSON.stringify([item.material, item.unit]);
        const found = result.get(key);
        if (found) {
            found.quantity += item.quantity;
        } else {
            result.set(key, {
                material: item.material,
                description: item.description,
                quantity: item.quantity,
                unit: item.unit
            });
        }
    }
    return [...result.values()].sort((a, b) => a.material.localeCompare(b.material));
}

export function totalDemand(rows: MaterialDemand[]): number {
    const units = new Set(rows.map((row) => row.unit));
    if (units.size > 1) {
        throw new Error("Hay unidades incompatibles: convertir antes de calcular el cupo");
    }
    return rows.reduce((acc, row) => acc + row.quantity, 0);
}

export function checkCapacity(
    total: number,
    rawCapacity: string,
    selectedCount: number
): CapacityResult {
    const value = Number(rawCapacity);
    const valid = rawCapacity.trim() !== "" && Number.isFinite(value) && value > 0;
    if (!valid) {
        return {
            valid: false, balance: 0, occupancy: 0, canReview: false,
            state: "Invalid", description: "Introduzca un cupo numerico mayor que cero"
        };
    }
    const balance = value - total;
    const occupancy = total / value * 100;
    const canReview = selectedCount > 0 && balance >= 0;
    return {
        valid: true, balance, occupancy, canReview,
        state: balance < 0 ? "Error" : balance === 0 ? "Warning" : "Success",
        description: balance < 0 ? `Exceso: ${Math.abs(balance)} ST`
            : balance === 0 ? "Cupo exacto" : `Margen: ${balance} ST`
    };
}
