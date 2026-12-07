// Preparación y verificación por API (backend de pruebas, base ledgerly_test). No contiene secretos.
export const API = process.env.LEDGERLY_API ?? 'http://localhost:8080/api'
export const PASSWORD = 'Prueba#2026'   // contraseña ficticia de los datos de prueba del equipo (P02)

let contador = 0
export function datosUnicos(prefijo: string) {
    const sello = `${Date.now()}${contador++}`
    return {
        email: `ledgerly.${prefijo}.${sello}@example.com`,
        // 10 dígitos únicos que empiezan con 99 (convención del equipo para teléfonos ficticios)
        telefono: `99${sello.slice(-8)}`,
    }
}

type Resp = { status: number; body: any }
export async function llamar(metodo: string, ruta: string, cuerpo?: unknown, token?: string): Promise<Resp> {
    const r = await fetch(API + ruta, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json', 'X-Client-Type': 'mobile',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    })
    const texto = await r.text()
    let body: any = texto
    try { body = texto ? JSON.parse(texto) : null } catch { /* texto plano */ }
    return { status: r.status, body }
}

export type Cuenta = { email: string; telefono: string; nombre: string; apellido: string; token: string; userId: string }
export async function registrar(prefijo: string, nombre: string, apellido = 'Prueba'): Promise<Cuenta> {
    const d = datosUnicos(prefijo)
    const r = await llamar('POST', '/auth/register', {
        first_name: nombre, last_name: apellido, email: d.email, password: PASSWORD,
        phone: { country_code: '+52', number: d.telefono },
    })
    if (r.status !== 201) throw new Error(`Preparación: registro de ${d.email} devolvió HTTP ${r.status}: ${JSON.stringify(r.body)}`)
    return { ...d, nombre, apellido, token: r.body.token.access_token, userId: r.body.user.id }
}

export async function login(email: string, password: string) { return llamar('POST', '/auth/login', { email, password }) }

export async function hacerAmigos(a: Cuenta, b: Cuenta) {
    const r = await llamar('POST', `/friends/${b.userId}`, undefined, a.token)
    if (r.status !== 200) throw new Error(`Preparación: amistad devolvió HTTP ${r.status}: ${JSON.stringify(r.body)}`)
}

export async function crearDeudaEntreUsuarios(acreedor: Cuenta, deudor: Cuenta, concepto: string, centavos: number) {
    const r = await llamar('POST', '/debt-between-users', {
        purpose: concepto, description: 'ADA09 CP-0008 Appium', currency: 'MXN',
        amount: centavos, my_role: 'creditor', target_user_id: deudor.userId,
    }, acreedor.token)
    if (r.status !== 200 && r.status !== 201) throw new Error(`Preparación: deuda devolvió HTTP ${r.status}: ${JSON.stringify(r.body)}`)
    return r.body as { id: string; status: string }
}

export async function consultarDeuda(id: string, token: string) {
    return llamar('GET', `/debt-between-users/${id}`, undefined, token)
}
