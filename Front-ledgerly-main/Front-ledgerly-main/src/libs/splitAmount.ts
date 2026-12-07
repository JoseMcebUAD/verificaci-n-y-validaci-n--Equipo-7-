// Calculo del reparto de una deuda grupal.
// Se extrajo de addMembersGroupDebt.tsx sin cambiar su comportamiento para poder probarlo con Jest (CP-0006).

export type DeudorGrupal = { debtorId: string; amount: number };

// Reparto equitativo en centavos: trabaja con enteros para evitar perder centavos
// por redondeo de punto flotante. El sobrante se distribuye de 1 en 1 entre las primeras partes
// (INC-001 / CP-0006): 10.00 entre 3 -> 3.34, 3.33, 3.33 (suma exacta 10.00).
export function repartirEquitativo(total: number, ids: string[]): Record<string, string> {
    const montos: Record<string, string> = {};
    const n = ids.length;
    if (n === 0) return montos;

    const totalCentavos = Math.round(total * 100);
    const base = Math.trunc(totalCentavos / n);
    const sobrante = totalCentavos - base * n;

    ids.forEach((id, i) => {
        const centavos = base + (i < sobrante ? 1 : 0);
        montos[id] = (centavos / 100).toFixed(2);
    });
    return montos;
}

// Suma de los montos capturados en pantalla (texto con decimales).
export function sumarMontos(montos: Record<string, string>): number {
    return Object.values(montos)
        .map((v) => Number.parseFloat(v) || 0)
        .reduce((a, b) => a + b, 0);
}

// Convierte los montos a centavos para la peticion POST /groups/group-debt.
// El creador de la deuda no va en la lista de deudores.
export function aDeudoresEnCentavos(
    seleccionados: string[],
    montos: Record<string, string>,
    idCreador?: string
): DeudorGrupal[] {
    return seleccionados
        .filter((id) => id !== idCreador)
        .map((id) => ({
            debtorId: id,
            amount: Math.round(Number.parseFloat(montos[id]) * 100) || 0,
        }));
}
