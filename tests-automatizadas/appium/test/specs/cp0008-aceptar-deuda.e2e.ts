// CP-0008 · Aceptar una deuda en estado PENDING (deudor) en Android; verificación en app y backend.
import allure from '@wdio/allure-reporter'
import { registrar, hacerAmigos, crearDeudaEntreUsuarios, consultarDeuda, PASSWORD } from '../support/api.js'
import { porId, iniciarSesion, evidencia } from '../support/ui.js'

describe('CP-0008 · Aceptación de deuda pendiente en Android', () => {
    it('CP-0008: el deudor acepta la deuda y el estado pasa a ACCEPTED en la app y en el backend', async () => {
        allure.addLabel('testId', 'CP-0008'); allure.addSeverity('critical'); allure.addFeature('Confirmar deuda (CU-10)')

        allure.startStep('Preparación por API: acreedor y deudor amigos, deuda PENDING de $250.00 MXN')
        const acreedor = await registrar('p2cp0008acr', 'Hugo')
        const deudor = await registrar('p2cp0008deu', 'Irene')
        await hacerAmigos(acreedor, deudor)
        const concepto = `Comida ${Date.now() % 100000}`
        const deuda = await crearDeudaEntreUsuarios(acreedor, deudor, concepto, 25000)
        const inicial = await consultarDeuda(deuda.id, deudor.token)
        allure.addAttachment('Estado inicial (API)', JSON.stringify({ id: deuda.id, http: inicial.status, status: inicial.body?.status }), 'application/json')
        expect(inicial.body?.status).toBe('PENDING')
        allure.endStep()

        allure.startStep('1. Iniciar sesión como deudor')
        await iniciarSesion(deudor.email, PASSWORD)
        await (await porId('debts-screen')).waitForDisplayed({ timeout: 45000 })
        allure.endStep()

        allure.startStep('2. Abrir Notificaciones (donde la app lista las deudas PENDING por aceptar)')
        await (await porId('tab-notifications')).click()
        const tarjeta = await porId(`notification-debt-${deuda.id}`)
        await tarjeta.waitForDisplayed({ timeout: 30000, timeoutMsg: 'La deuda pendiente no apareció en Notificaciones' })
        await evidencia('CP-0008', '01_notificacion_pendiente')
        allure.endStep()

        allure.startStep('3. Aceptar la deuda y esperar a que deje de estar pendiente')
        await (await porId(`debt-accept-${deuda.id}`)).click()
        await tarjeta.waitForDisplayed({ reverse: true, timeout: 30000, timeoutMsg: 'La deuda siguió en Notificaciones tras aceptarla' })
        await evidencia('CP-0008', '02_notificacion_atendida')
        allure.endStep()

        allure.startStep('4. Ver en Deudas › Por pagar el estado "Aceptada" (ACCEPTED)')
        await (await porId('tab-debts')).click()
        await (await porId('debts-tab-payable')).click()
        const estado = await porId(`debt-status-${deuda.id}`)
        const visibleSinRefrescar = await estado.waitForDisplayed({ timeout: 10000 }).then(() => true, () => false)
        if (!visibleSinRefrescar) {
            // Observación OBS-P2-01: la lista "Por pagar" no se actualiza sola tras aceptar desde Notificaciones.
            console.log('OBS-P2-01: la deuda aceptada no apareció en Por pagar sin refrescar; se usa "deslizar para actualizar"')
            allure.addAttachment('OBS-P2-01', 'La lista "Por pagar" no se actualizó automáticamente tras aceptar; se refrescó deslizando hacia abajo (RefreshControl).', 'text/plain')
            await evidencia('CP-0008', '03a_por_pagar_sin_refrescar')
            const lista = await porId('payable-list')
            await driver.execute('mobile: swipeGesture', { elementId: lista.elementId, direction: 'down', percent: 0.75 })
        }
        await estado.waitForDisplayed({ timeout: 30000, timeoutMsg: 'La deuda no apareció en Por pagar (ni después de refrescar)' })
        await driver.waitUntil(async () => (await estado.getText()) === 'Aceptada', { timeout: 20000, timeoutMsg: 'El estado mostrado no cambió a "Aceptada"' })
        await evidencia('CP-0008', '03_por_pagar_aceptada')
        allure.endStep()

        allure.startStep('5. Verificación por API: estado persistido ACCEPTED')
        const final = await consultarDeuda(deuda.id, deudor.token)
        allure.addAttachment('Estado final (API)', JSON.stringify({ id: deuda.id, http: final.status, status: final.body?.status }), 'application/json')
        expect(final.status).toBe(200)
        expect(final.body?.status).toBe('ACCEPTED')
        allure.endStep()
    })
})
