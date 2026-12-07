// Calculo del reparto de una deuda grupal.
// Se extrajo de addMembersGroupDebt.tsx sin cambiar su comportamiento para poder probarlo con Jest (CP-0006).

export type DeudorGrupal = { debtorId: string; amount: number };

// Reparto equitativo: divide el total entre los integrantes y redondea cada parte a dos decimales.
// Es el mismo calculo que usaba la pantalla: (total / n).toFixed(2) para cada integrante.
export function repartirEquitativo(total: number, ids: string[]): Record<string, string> {
    const per = ids.length ? (total / ids.length).toFixed(2) : "0.00";
    const montos: Record<string, string> = {};
    for (const id of ids) montos[id] = per;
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
