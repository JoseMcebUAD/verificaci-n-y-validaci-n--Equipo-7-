// CP-0001 · Registro exitoso de usuario con datos válidos (Android, APK de pruebas).
import allure from '@wdio/allure-reporter'
import { datosUnicos, PASSWORD, login } from '../support/api.js'
import { porId, escribir, ocultarTeclado, evidencia, esperarPantallaLogin, alertaTitulo } from '../support/ui.js'

describe('CP-0001 · Registro exitoso en Android', () => {
    it('CP-0001: crea la cuenta, muestra la pantalla principal de deudas y no expone la contraseña', async () => {
        allure.addLabel('testId', 'CP-0001'); allure.addSeverity('critical'); allure.addFeature('Registro (CU-01)')
        const d = datosUnicos('p2cp0001')
        allure.addArgument('correo', d.email); allure.addArgument('teléfono', d.telefono)

        allure.startStep('1. Abrir la app y la pantalla de registro')
        await esperarPantallaLogin()
        await evidencia('CP-0001', '01_login')
        await (await porId('login-go-signup')).click()
        await (await porId('signup-screen')).waitForDisplayed()
        allure.endStep()

        allure.startStep('2. Capturar nombre, apellido, teléfono, correo único y contraseña')
        await escribir('signup-first-name', 'Ana')
        await escribir('signup-last-name', 'Prueba')
        await escribir('signup-phone', d.telefono)
        await escribir('signup-email', d.email)
        await escribir('signup-password', PASSWORD)
        await ocultarTeclado()
        await (await porId('signup-accept-policy')).click()
        await evidencia('CP-0001', '02_formulario_lleno')
        allure.endStep()

        allure.startStep('3. Verificar que la contraseña no es legible en pantalla ni en elementos accesibles')
        const fuenteFormulario = await driver.getPageSource()
        expect(fuenteFormulario.includes(PASSWORD)).toBe(false)
        allure.endStep()

        allure.startStep('4. Enviar y esperar la pantalla principal (condición observable: debts-screen)')
        await (await porId('signup-submit')).click()
        await (await porId('debts-screen')).waitForDisplayed({ timeout: 45000, timeoutMsg: 'No se mostró la pantalla principal de deudas tras el registro' })
        expect(await (await alertaTitulo()).isExisting()).toBe(false)
        await expect(await porId('debts-tab-payable')).toBeDisplayed()
        await evidencia('CP-0001', '03_pantalla_principal')
        allure.endStep()

        allure.startStep('5. La contraseña no aparece en la pantalla principal ni en el log del dispositivo')
        expect((await driver.getPageSource()).includes(PASSWORD)).toBe(false)
        const logcat = (await driver.getLogs('logcat')) as Array<{ message: string }>
        expect(logcat.some((l) => l.message.includes(PASSWORD))).toBe(false)
        allure.endStep()

        allure.startStep('6. Verificación por API: la cuenta quedó persistida (login 200)')
        const r = await login(d.email, PASSWORD)
        allure.addAttachment('Login posterior (estado HTTP)', String(r.status), 'text/plain')
        expect(r.status).toBe(200)
        expect(JSON.stringify(r.body).includes(PASSWORD)).toBe(false)
        allure.endStep()
    })
})
