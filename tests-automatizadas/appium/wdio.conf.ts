// ADA09 · Persona 2 · WebdriverIO + Appium (UiAutomator2) para Ledgerly Android.
// Casos: CP-0001 (registro), CP-0003 (inicio de sesión), CP-0008 (aceptar deuda pendiente).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import allure from '@wdio/allure-reporter'

const AQUI = path.dirname(fileURLToPath(import.meta.url))
const RAIZ = path.resolve(AQUI, '..')                                   // tests-automatizadas/
const EJECUCION = process.env.EJECUCION ?? new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
export const SALIDA = path.join(RAIZ, 'resultados', 'persona2-appium', EJECUCION)
const ALLURE = path.join(RAIZ, 'allure-results', 'persona2-appium')
for (const d of ['capturas', 'videos', 'fuente-pantalla', 'junit']) fs.mkdirSync(path.join(SALIDA, d), { recursive: true })
process.env.SALIDA = SALIDA

const APK = process.env.LEDGERLY_APK ?? path.join(AQUI, 'apk', 'ledgerly-test.apk')
const PKG = 'com.frontledgerly'
const nombreSeguro = (s: string) => s.replace(/[^\w.-]+/g, '_').slice(0, 120)

export const config: WebdriverIO.Config = {
    runner: 'local',
    hostname: '127.0.0.1',
    port: Number(process.env.APPIUM_PORT ?? 4723),
    path: '/',
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:udid': process.env.ANDROID_SERIAL ?? 'emulator-5554',
        'appium:platformVersion': '10',
        'appium:app': APK,
        'appium:appPackage': PKG,
        'appium:appActivity': '.MainActivity',
        'appium:autoGrantPermissions': true,
        'appium:noReset': false,
        'appium:newCommandTimeout': 240,
        'appium:uiautomator2ServerInstallTimeout': 120000,
        'appium:adbExecTimeout': 60000,
    }],
    logLevel: 'info',
    outputDir: path.join(SALIDA, 'wdio-logs'),
    waitforTimeout: 20000,
    connectionRetryTimeout: 180000,
    connectionRetryCount: 1,
    framework: 'mocha',
    mochaOpts: { ui: 'bdd', timeout: 240000 },
    reporters: [
        'spec',
        ['allure', { outputDir: ALLURE, disableWebdriverStepsReporting: true, disableWebdriverScreenshotsReporting: false, addConsoleLogs: true }],
        ['junit', { outputDir: path.join(SALIDA, 'junit'), outputFileFormat: (o: { cid: string }) => `junit-${o.cid}.xml` }],
    ],

    beforeTest: async function () {
        // Estado limpio por prueba: sin sesión guardada (AsyncStorage) ni datos de una prueba anterior.
        await driver.terminateApp(PKG)
        await driver.execute('mobile: clearApp', { appId: PKG })
        await driver.startRecordingScreen({ timeLimit: '180', bitRate: '2000000' } as never)
        await driver.activateApp(PKG)
        allure.addLabel('tool', 'Appium UiAutomator2 + WebdriverIO')
        allure.addLabel('responsable', 'Persona 2 - Eduardo Matos')
        allure.addLabel('layer', 'e2e-android')
    },

    afterTest: async function (test, _context, { passed }) {
        const base = nombreSeguro(`${test.parent} - ${test.title}`) + (passed ? '' : '__FALLO')
        const video = await driver.stopRecordingScreen()
        const rutaVideo = path.join(SALIDA, 'videos', `${base}.mp4`)
        fs.writeFileSync(rutaVideo, Buffer.from(video, 'base64'))
        const rutaCaptura = path.join(SALIDA, 'capturas', `${base}__final.png`)
        await driver.saveScreenshot(rutaCaptura)
        allure.addAttachment('Captura final', fs.readFileSync(rutaCaptura), 'image/png')
        allure.addAttachment('Video (ruta)', rutaVideo, 'text/plain')
        if (!passed) {
            const fuente = await driver.getPageSource()
            fs.writeFileSync(path.join(SALIDA, 'fuente-pantalla', `${base}.xml`), fuente)
            allure.addAttachment('Jerarquía de pantalla al fallar', fuente, 'application/xml')
        }
    },
}
