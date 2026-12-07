// CP-0003 · Inicio de sesión en Android: credenciales correctas, contraseña incorrecta y correo no registrado.
import allure from '@wdio/allure-reporter'
import { registrar, PASSWORD, login, type Cuenta } from '../support/api.js'
import { porId, iniciarSesion, evidencia, leerYCerrarAlerta, PATRON_INGLES } from '../support/ui.js'

let cuenta: Cuenta
const CORREO_NO_REGISTRADO = () => `ledgerly.noexiste.${Date.now()}@example.com`
const mensajes: Record<string, { titulo: string; mensaje: string; http?: number }> = {}

async function verificarSinSesion(caso: string) {
    // Tras cerrar la alerta sigue la pantalla de login y no hay contenido privado.
    await (await porId('login-submit')).waitForDisplayed()
    expect(await (await porId('debts-screen')).isExisting()).toBe(false)
    expect(await (await porId('tab-debts')).isExisting()).toBe(false)
    // Reinicio de la app: no debe quedar una sesión guardada que abra pantallas privadas.
    await driver.terminateApp('com.frontledgerly'); await driver.activateApp('com.frontledgerly')
    await (await porId('login-email')).waitForDisplayed({ timeout: 60000 })
    expect(await (await porId('debts-screen')).isExisting()).toBe(false)
    await evidencia(caso, 'sin_sesion_tras_reinicio')
}

describe('CP-0003 · Inicio de sesión en Android', () => {
    before(async () => { cuenta = await registrar('p2cp0003', 'Bruno') })

    it('CP-0003 V1: credenciales correctas inician sesión y muestran la pantalla principal', async () => {
        allure.addLabel('testId', 'CP-0003'); allure.addSeverity('critical'); allure.addFeature('Inicio de sesión (CU-02)')
        allure.addArgument('variante', 'V1 credenciales correctas')
        await iniciarSesion(cuenta.email, PASSWORD)
        await (await porId('debts-screen')).waitForDisplayed({ timeout: 45000, timeoutMsg: 'No se mostró la pantalla principal' })
        await expect(await porId('tab-debts')).toBeDisplayed()
        await evidencia('CP-0003_V1', 'pantalla_principal')
    })

    it('CP-0003 V2: contraseña incorrecta rechaza el acceso sin abrir sesión', async () => {
        allure.addLabel('testId', 'CP-0003'); allure.addSeverity('critical'); allure.addFeature('Inicio de sesión (CU-02)')
        allure.addArgument('variante', 'V2 contraseña incorrecta')
        await iniciarSesion(cuenta.email, 'Incorrecta#2026')
        const a = await leerYCerrarAlerta()
        mensajes.V2 = { ...a, http: (await login(cuenta.email, 'Incorrecta#2026')).status }
        allure.addAttachment('Mensaje mostrado', `Título: ${a.titulo}\nMensaje: ${a.mensaje}`, 'text/plain')
        await evidencia('CP-0003_V2', 'alerta_cerrada')
        await a.cerrar()
        await verificarSinSesion('CP-0003_V2')
    })

    it('CP-0003 V2: el mensaje de rechazo está en español', async () => {
        allure.addLabel('testId', 'CP-0003'); allure.addSeverity('normal'); allure.addFeature('Inicio de sesión (CU-02)')
        allure.addArgument('variante', 'V2 contraseña incorrecta · idioma del mensaje')
        expect(mensajes.V2).toBeDefined()
        allure.addAttachment('Mensaje evaluado', JSON.stringify(mensajes.V2, null, 2), 'application/json')
        expect(mensajes.V2.mensaje).not.toMatch(PATRON_INGLES)
    })

    it('CP-0003 V3: correo no registrado rechaza el acceso sin abrir sesión', async () => {
        allure.addLabel('testId', 'CP-0003'); allure.addSeverity('critical'); allure.addFeature('Inicio de sesión (CU-02)')
        allure.addArgument('variante', 'V3 correo no registrado')
        const correo = CORREO_NO_REGISTRADO()
        await iniciarSesion(correo, PASSWORD)
        const a = await leerYCerrarAlerta()
        mensajes.V3 = { ...a, http: (await login(correo, PASSWORD)).status }
        allure.addAttachment('Mensaje mostrado', `Título: ${a.titulo}\nMensaje: ${a.mensaje}`, 'text/plain')
        await evidencia('CP-0003_V3', 'alerta')
        await a.cerrar()
        await verificarSinSesion('CP-0003_V3')
    })

    it('CP-0003 V3: el mensaje de rechazo está en español', async () => {
        allure.addLabel('testId', 'CP-0003'); allure.addSeverity('normal'); allure.addFeature('Inicio de sesión (CU-02)')
        allure.addArgument('variante', 'V3 correo no registrado · idioma del mensaje')
        expect(mensajes.V3).toBeDefined()
        allure.addAttachment('Mensaje evaluado', JSON.stringify(mensajes.V3, null, 2), 'application/json')
        // Registro de INC-004: se comparan mensaje y código HTTP de V2 y V3 (solo se documenta, no decide el resultado).
        allure.addAttachment('INC-004 · comparación V2 vs V3', JSON.stringify({ V2: mensajes.V2, V3: mensajes.V3,
            distinguibles: mensajes.V2?.mensaje !== mensajes.V3.mensaje || mensajes.V2?.http !== mensajes.V3.http }, null, 2), 'application/json')
        console.log(`INC-004 V2=${JSON.stringify(mensajes.V2)} V3=${JSON.stringify(mensajes.V3)}`)
        expect(mensajes.V3.mensaje).not.toMatch(PATRON_INGLES)
    })
})
