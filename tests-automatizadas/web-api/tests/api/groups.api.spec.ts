import { test, expect } from "@playwright/test";
import { adjuntarFallo } from "../../helpers/api";
import { auth, metadatosApi, prepararAmigos } from "../../helpers/api-casos";

test.describe("Escenario 2 grupos (API)", () => {
  test("CP-0004 crea un grupo con nombre, descripcion e integrantes", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0004",
      feature: "FS-03 grupos",
      story: "CU-07 Crear grupo",
      severity: "normal",
    });

    // Preparar: usuario con sesion iniciada y al menos un amigo (preparado por la API)
    const { a, b } = await prepararAmigos(request);
    const nombre = `Grupo CP-0004 ${Date.now()}`;
    const descripcion = "Viaje de fin de semana";

    // Actuar: A crea el grupo con B como integrante
    const respuesta = await request.post("groups", {
      headers: auth(a.token),
      data: { name: nombre, description: descripcion, members: [b.userId] },
    });
    if (!respuesta.ok()) await adjuntarFallo(respuesta, testInfo);

    // Verificar: el grupo queda guardado con su nombre, descripcion e integrantes
    expect(respuesta.status(), await respuesta.text()).toBe(200);
    const creado = await respuesta.json();
    expect(creado.group.name).toBe(nombre);
    expect(creado.group.description).toBe(descripcion);
    const idsIntegrantes = creado.members.map((m: { id: string }) => m.id);
    expect(idsIntegrantes).toEqual(expect.arrayContaining([a.userId, b.userId]));

    // Verificar: el grupo esta disponible para el integrante B
    const idGrupo = creado.group.groupId;
    expect(idGrupo).toBeTruthy();
    const comoB = await request.get(`groups/${idGrupo}`, { headers: auth(b.token) });
    expect(comoB.status(), await comoB.text()).toBe(200);
    const vistaB = await comoB.json();
    expect(vistaB.group.name).toBe(nombre);
    expect(vistaB.group.description).toBe(descripcion);
  });
});
