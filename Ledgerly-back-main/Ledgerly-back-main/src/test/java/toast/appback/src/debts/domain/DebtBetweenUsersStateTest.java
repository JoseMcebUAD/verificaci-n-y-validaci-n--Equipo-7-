package toast.appback.src.debts.domain;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import toast.appback.src.debts.domain.vo.Context;
import toast.appback.src.debts.domain.vo.DebtMoney;
import toast.appback.src.shared.domain.DomainError;
import toast.appback.src.shared.utils.result.Result;
import toast.appback.src.users.domain.UserId;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Pruebas de transicion de estados de DebtBetweenUsers (dominio, sin Spring ni base de datos).
 * CP-0007 Edicion exitosa de una deuda en estado pendiente (CON-35, EC-35, CU-06). Prioridad 2 (normal).
 * CP-0009 Confirmacion por parte del acreedor de una deuda saldada (CON-39, EC-40, CU-11, RP-05). Prioridad 1 (critical).
 */
@DisplayName("CP-0007 y CP-0009 Transiciones de estado de la deuda entre usuarios (dominio)")
class DebtBetweenUsersStateTest {

    private DebtBetweenUsers nuevaDeudaPendiente() {
        Context contexto = Context.create("Cena", "Cena del viernes").get();
        DebtMoney monto = DebtMoney.create("MXN", 15000L).get();
        return DebtBetweenUsers.create(contexto, monto, UserId.generate(), UserId.generate());
    }

    @Test
    @Tag("CP-0007")
    @DisplayName("CP-0007 editar monto, concepto y descripcion de una deuda PENDING la actualiza y sigue en PENDING")
    void cp0007_editarDeudaPendiente_actualizaValores_ySigueEnPending() {
        // Preparar: deuda en estado PENDING y nuevos valores validos
        DebtBetweenUsers deuda = nuevaDeudaPendiente();
        DebtMoney nuevoMonto = DebtMoney.create("MXN", 18050L).get();
        Context nuevoContexto = Context.create("Cena editada", "Se agrego el postre").get();

        // Actuar
        Result<Void, DomainError> resultadoMonto = deuda.editDebtMoney(nuevoMonto);
        Result<Void, DomainError> resultadoContexto = deuda.editContext(nuevoContexto);

        // Verificar: las dos ediciones se aceptan
        assertTrue(resultadoMonto.isOk(), "La edicion del monto debio aceptarse en PENDING");
        assertTrue(resultadoContexto.isOk(), "La edicion del concepto debio aceptarse en PENDING");

        // Verificar: la deuda tiene los nuevos valores y sigue en PENDING
        assertEquals(new BigDecimal("180.50"), deuda.getDebtMoney().getAmount());
        assertEquals("MXN", deuda.getDebtMoney().getCurrency());
        assertEquals("Cena editada", deuda.getContext().getPurpose());
        assertEquals("Se agrego el postre", deuda.getContext().getDescription());
        assertEquals(Status.PENDING, deuda.getStatus());
    }

    @Test
    @Tag("CP-0009")
    @DisplayName("CP-0009 los estados siguen el orden ACCEPTED, PAYMENT_CONFIRMATION_PENDING y PAYMENT_CONFIRMED")
    void cp0009_deudorReportaPago_yAcreedorConfirma_siguenElOrdenDeEstados() {
        // Preparar: deuda aceptada por el deudor
        DebtBetweenUsers deuda = nuevaDeudaPendiente();
        assertTrue(deuda.accept().isOk());
        List<Status> estados = new ArrayList<>();
        estados.add(deuda.getStatus());

        // Actuar: el deudor la marca como pagada y el acreedor confirma la recepcion
        Result<Void, DomainError> reporte = deuda.reportPayment();
        estados.add(deuda.getStatus());
        Result<Void, DomainError> confirmacion = deuda.confirmPayment();
        estados.add(deuda.getStatus());

        // Verificar: las dos operaciones se aceptan y los estados siguen el orden esperado
        assertTrue(reporte.isOk(), "El reporte de pago debio aceptarse desde ACCEPTED");
        assertTrue(confirmacion.isOk(), "La confirmacion debio aceptarse desde PAYMENT_CONFIRMATION_PENDING");
        assertEquals(
                List.of(Status.ACCEPTED, Status.PAYMENT_CONFIRMATION_PENDING, Status.PAYMENT_CONFIRMED),
                estados
        );
        // Verificar: la deuda queda pagada
        assertEquals(Status.PAYMENT_CONFIRMED, deuda.getStatus());
    }

    @Test
    @Tag("CP-0009")
    @DisplayName("CP-0009 (verificacion adicional) confirmar un pago que el deudor no ha reportado debe rechazarse")
    void cp0009_adicional_confirmarPagoNoReportado_debeRechazarse() {
        // Preparar: deuda ACCEPTED, el deudor todavia no reporta el pago
        DebtBetweenUsers deuda = nuevaDeudaPendiente();
        assertTrue(deuda.accept().isOk());

        // Actuar: el acreedor intenta confirmar sin pasar por PAYMENT_CONFIRMATION_PENDING
        Result<Void, DomainError> confirmacion = deuda.confirmPayment();

        // Verificar: la transicion ACCEPTED a PAYMENT_CONFIRMED no es valida (RP-05)
        assertTrue(confirmacion.isFailure(),
                "Se permitio confirmar un pago no reportado. Estado final: " + deuda.getStatus());
        assertEquals(Status.ACCEPTED, deuda.getStatus());
    }
}
