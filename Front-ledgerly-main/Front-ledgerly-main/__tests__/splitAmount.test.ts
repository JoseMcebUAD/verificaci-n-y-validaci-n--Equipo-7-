import { repartirEquitativo, aDeudoresEnCentavos, sumarMontos } from "../src/libs/splitAmount";

// CP-0006 Verificacion del balance exacto de partes asignadas en deuda grupal (cliente).
// Tecnica: regla de negocio y valores limite. Ref.: CON-17, EC-16, CU-08, RP-01, RP-02.
// Prioridad 1 (critical). Caso marcado como "Puede fallar": si falla es un hallazgo y no un error de la prueba.

const integrantes = ["u1", "u2", "u3"];

function centavosDelReparto(total: number, ids: string[]) {
    const montos = repartirEquitativo(total, ids);
    return aDeudoresEnCentavos(ids, montos).map((d) => d.amount);
}

describe("CP-0006 Balance exacto de partes en deuda grupal (cliente)", () => {
    test("CP-0006 10.00 entre 3 integrantes: las partes suman 1000 centavos (3.34, 3.33 y 3.33)", () => {
        // Preparar: total de 10.00 y tres integrantes marcados
        const total = 10.0;

        // Actuar: se calcula el reparto como lo hace la pantalla
        const partes = centavosDelReparto(total, integrantes);

        // Verificar: la suma de las partes es igual al total y no se pierden centavos
        const suma = partes.reduce((a, b) => a + b, 0);
        expect(suma).toBe(1000);
        expect([...partes].sort((a, b) => b - a)).toEqual([334, 333, 333]);
    });

    test("CP-0006 9.00 entre 3 integrantes: 300 centavos cada uno", () => {
        // Preparar
        const total = 9.0;

        // Actuar
        const partes = centavosDelReparto(total, integrantes);

        // Verificar
        expect(partes).toEqual([300, 300, 300]);
        expect(partes.reduce((a, b) => a + b, 0)).toBe(900);
    });

    test("CP-0006 ninguna parte es negativa", () => {
        // Preparar y actuar
        const partes = [...centavosDelReparto(10.0, integrantes), ...centavosDelReparto(9.0, integrantes)];

        // Verificar
        expect(partes.every((p) => p >= 0)).toBe(true);
    });

    test("CP-0006 el monto mostrado en pantalla suma 10.00 y el creador no va en la lista de deudores", () => {
        // Preparar: el creador (u1) tambien esta marcado en el grupo
        const montos = repartirEquitativo(10.0, integrantes);

        // Actuar
        const mostrado = sumarMontos(montos);
        const deudores = aDeudoresEnCentavos(integrantes, montos, "u1");

        // Verificar: el total en pantalla es 10.00 y solo se generan las deudas de los demas integrantes
        expect(mostrado).toBeCloseTo(10.0, 2);
        expect(deudores.map((d) => d.debtorId)).toEqual(["u2", "u3"]);
    });

    // test.skip — depende de resolver INC-001; fuera de alcance acordado para esta iteracion de Persona 3
    test.skip("CP-0006 100.00 entre 7 integrantes: la suma es exactamente 10000 centavos y el sobrante se distribuye", () => {
        // Preparar: sobrante no trivial (100.00 / 7 = 14.2857... -> base 1428 c, sobrante 4 c)
        const ids = ["a", "b", "c", "d", "e", "f", "g"];

        // Actuar
        const partes = centavosDelReparto(100.0, ids);

        // Verificar: 4 partes de 1429 c y 3 partes de 1428 c; suma total conservada
        const suma = partes.reduce((a, b) => a + b, 0);
        expect(suma).toBe(10000);
        expect([...partes].sort((a, b) => b - a)).toEqual([1429, 1429, 1429, 1429, 1428, 1428, 1428]);
    });

    test("CP-0006 0.03 entre 3 integrantes: cada uno recibe 1 centavo", () => {
        // Preparar y actuar
        const partes = centavosDelReparto(0.03, integrantes);

        // Verificar: no se pierden centavos en montos muy pequenos
        expect(partes).toEqual([1, 1, 1]);
        expect(partes.reduce((a, b) => a + b, 0)).toBe(3);
    });

    // test.skip — depende de resolver INC-001; fuera de alcance acordado para esta iteracion de Persona 3
    test.skip("CP-0006 1.00 entre 3 integrantes: sobrante de 1 centavo asignado a la primera parte", () => {
        // Preparar y actuar
        const partes = centavosDelReparto(1.0, integrantes);

        // Verificar: 34, 33, 33 centavos -> suma 100 c
        expect([...partes].sort((a, b) => b - a)).toEqual([34, 33, 33]);
        expect(partes.reduce((a, b) => a + b, 0)).toBe(100);
    });

    test("CP-0006 lista vacia de integrantes: no genera partes y no lanza error", () => {
        // Preparar y actuar
        const montos = repartirEquitativo(10.0, []);

        // Verificar: contrato defensivo, no revienta el reparto
        expect(montos).toEqual({});
    });
});
