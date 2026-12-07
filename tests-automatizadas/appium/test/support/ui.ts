// Selectores estables: testID de React Native → resource-id en Android (UiAutomator2).
import allure from '@wdio/allure-reporter'
import fs from 'node:fs'
import path from 'node:path'

export const porId = (id: string) => $(`android=new UiSelector().resourceId("${id}")`)
export const porTexto = (t: string) => $(`android=new UiSelector().text("${t}")`)
// En el APK release la alerta es de AppCompat: título con id <paquete>:id/alert_title (Android nativo: android:id/alertTitle).
export const alertaTitulo = () => $('android=new UiSelector().resourceIdMatches(".*:id/(alert_title|alertTitle)")')
export const alertaMensaje = () => $('id=android:id/message')
export const alertaBoton = () => $('id=android:id/button1')

export async function escribir(id: string, valor: string) {
    const campo = await porId(id)
    await campo.waitForDisplayed()
    await campo.click()
    await campo.setValue(valor)
}

export async function ocultarTeclado() {
    if (await driver.isKeyboardShown()) await driver.hideKeyboard()
}

/** Captura de un paso con nombre del caso; se guarda en la carpeta de la ejecución y en Allure. */
export async function evidencia(caso: string, paso: string) {
    const ruta = path.join(process.env.SALIDA!, 'capturas', `${caso}_${paso}.png`.replace(/[^\w.-]+/g, '_'))
    await driver.saveScreenshot(ruta)
    allure.addAttachment(`${caso} · ${paso}`, fs.readFileSync(ruta), 'image/png')
}

export async function esperarPantallaLogin() {
    await (await porId('login-email')).waitForDisplayed({ timeout: 60000, timeoutMsg: 'No apareció la pantalla de inicio de sesión' })
}

export async function iniciarSesion(email: string, password: string) {
    await esperarPantallaLogin()
    await escribir('login-email', email)
    await escribir('login-password', password)
    await ocultarTeclado()
    await (await porId('login-submit')).click()
}

/** Lee la alerta nativa (Alert.alert) y la cierra. */
export async function leerYCerrarAlerta() {
    const t = await alertaTitulo()
    await t.waitForDisplayed({ timeout: 30000, timeoutMsg: 'No apareció ningún mensaje (alerta) tras el intento' })
    const titulo = await t.getText()
    const m = await alertaMensaje()
    const mensaje = (await m.isExisting()) ? await m.getText() : ''
    return { titulo, mensaje, cerrar: async () => { await (await alertaBoton()).click(); await t.waitForDisplayed({ reverse: true }) } }
}

export const PATRON_INGLES = /\b(the|bad|credentials|does not|exist|provided|account|error occurred|invalid|not found)\b/i
