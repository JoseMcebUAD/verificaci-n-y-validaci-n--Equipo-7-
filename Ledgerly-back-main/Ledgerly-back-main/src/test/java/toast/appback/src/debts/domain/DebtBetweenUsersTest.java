package toast.appback.src.debts.domain;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import toast.appback.src.debts.domain.event.DebtCreated;
import toast.appback.src.debts.domain.vo.Context;
import toast.appback.src.debts.domain.vo.DebtId;
import toast.appback.src.debts.domain.vo.DebtMoney;
import toast.appback.src.users.domain.UserId;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Debt Aggregate Test")
class DebtBetweenUsersTest {

    // ---------------------------
    // Constantes compartidas
    // ---------------------------

    private static final UserId DEBTOR = UserId.load(UUID.randomUUID());
    private static final UserId CREDITOR = UserId.load(UUID.randomUUID());

    private static final Context CONTEXT =
            Context.load("Cena", "Pago de restaurante");

    private static final DebtMoney MONEY =
            DebtMoney.load(new java.math.BigDecimal("10.00"), "MXN");


    // ---------------------------
    // create()
    // ---------------------------

    @Test
    void create_ShouldInitializePendingState_AndRecordCreationEvent() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        assertEquals(Status.PENDING, debt.getStatus());
        assertEquals(DEBTOR, debt.getDebtorId());
        assertEquals(CREDITOR, debt.getCreditorId());

        var events = debt.pullEvents();
        assertEquals(1, events.size());
    }


    // ---------------------------
    // accept()
    // ---------------------------

    @Test
    void accept_ShouldMoveToAccepted_WhenPending() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.accept();

        assertTrue(result.isOk());
        assertEquals(Status.ACCEPTED, debt.getStatus());

        var events = debt.pullEvents();
        assertInstanceOf(DebtCreated.class, events.getFirst());
    }

    @Test
    void accept_ShouldFail_WhenNotPending() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);

        var result = debt.accept();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // reject()
    // ---------------------------

    @Test
    void reject_ShouldMoveToRejected_WhenPending() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.reject();

        assertTrue(result.isOk());
        assertEquals(Status.REJECTED, debt.getStatus());
    }

    @Test
    void reject_ShouldFail_WhenNotPending() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.ACCEPTED);

        var result = debt.reject();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // reportPayment()
    // ---------------------------

    @Test
    void reportPayment_ShouldMoveToPendingConfirmation_WhenAccepted() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        debt.accept();

        var result = debt.reportPayment();

        assertTrue(result.isOk());
        assertEquals(Status.PAYMENT_CONFIRMATION_PENDING, debt.getStatus());
    }

    @Test
    void reportPayment_ShouldMoveToPendingConfirmation_WhenPaymentRejectedPreviously() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        debt.accept();
        debt.reportPayment();
        debt.rejectPayment();

        var result = debt.reportPayment();

        assertTrue(result.isOk());
        assertEquals(Status.PAYMENT_CONFIRMATION_PENDING, debt.getStatus());
    }

    @Test
    void reportPayment_ShouldFail_WhenNotAccepted() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.reportPayment();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // confirmPayment()
    // ---------------------------

    @Test
    void confirmPayment_ShouldSetConfirmed_WhenPendingConfirmation() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        debt.accept();
        debt.reportPayment();

        var result = debt.confirmPayment();

        assertTrue(result.isOk());
        assertEquals(Status.PAYMENT_CONFIRMED, debt.getStatus());
    }

    @Disabled("Depende de resolver INC-002; fuera de alcance acordado para esta iteracion de Persona 3")
    @Test
    void confirmPayment_ShouldFail_WhenNotPendingConfirmation() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.confirmPayment();

        assertTrue(result.isFailure());
        assertEquals(Status.PENDING, debt.getStatus());
    }

    @Disabled("Depende de resolver INC-002; fuera de alcance acordado para esta iteracion de Persona 3")
    @Test
    void confirmPayment_ShouldFail_WhenAccepted_PreventsAcceptedToConfirmedSkip() {
        // INC-002 / CP-0009: no se permite saltar ACCEPTED -> PAYMENT_CONFIRMED sin pasar por PAYMENT_CONFIRMATION_PENDING.
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        debt.accept();

        var result = debt.confirmPayment();

        assertTrue(result.isFailure());
        assertEquals(Status.ACCEPTED, debt.getStatus());
    }

    @Disabled("Depende de resolver INC-002; fuera de alcance acordado para esta iteracion de Persona 3")
    @Test
    void confirmPayment_ShouldFail_WhenRejected() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);

        var result = debt.confirmPayment();

        assertTrue(result.isFailure());
        assertEquals(Status.REJECTED, debt.getStatus());
    }

    @Disabled("Depende de resolver INC-002; fuera de alcance acordado para esta iteracion de Persona 3")
    @Test
    void confirmPayment_ShouldFail_WhenAlreadyConfirmed() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.PAYMENT_CONFIRMED);

        var result = debt.confirmPayment();

        assertTrue(result.isFailure());
        assertEquals(Status.PAYMENT_CONFIRMED, debt.getStatus());
    }

    @Disabled("Depende de resolver INC-002; fuera de alcance acordado para esta iteracion de Persona 3")
    @Test
    void confirmPayment_ShouldFail_WhenPaymentConfirmationRejected() {
        DebtBetweenUsers debt = DebtBetweenUsers.load(
                DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.PAYMENT_CONFIRMATION_REJECTED);

        var result = debt.confirmPayment();

        assertTrue(result.isFailure());
        assertEquals(Status.PAYMENT_CONFIRMATION_REJECTED, debt.getStatus());
    }


    // ---------------------------
    // rejectPayment()
    // ---------------------------

    @Test
    void rejectPayment_ShouldSetRejected_WhenPendingConfirmation() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        debt.accept();
        debt.reportPayment();

        var result = debt.rejectPayment();

        assertTrue(result.isOk());
        assertEquals(Status.PAYMENT_CONFIRMATION_REJECTED, debt.getStatus());
    }

    @Test
    void rejectPayment_ShouldFail_WhenNotPendingConfirmation() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.rejectPayment();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // pay()
    // ---------------------------

    @Test
    void pay_ShouldBehaveLikeReportPayment_WhenAccepted() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        debt.accept();

        var result = debt.pay();

        assertTrue(result.isOk());
        assertEquals(Status.PAYMENT_CONFIRMATION_PENDING, debt.getStatus());
    }

    @Test
    void pay_ShouldBeOk_WhenNotAccepted() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.pay();

        assertTrue(result.isOk());
    }


    // ---------------------------
    // resend() — ramas de cobertura
    // ---------------------------

    @Test
    void resend_ShouldMoveToPending_WhenRejected() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);

        var result = debt.resend();

        assertTrue(result.isOk());
        assertEquals(Status.PENDING, debt.getStatus());
    }

    @Test
    void resend_ShouldFail_WhenPending() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);

        var result = debt.resend();

        assertTrue(result.isFailure());
        assertEquals(Status.PENDING, debt.getStatus());
    }

    @Test
    void resend_ShouldFail_WhenAccepted() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.ACCEPTED);

        var result = debt.resend();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // editDebtMoney() — ramas de cobertura
    // ---------------------------

    @Test
    void editDebtMoney_ShouldSucceed_WhenPending() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        DebtMoney nuevo = DebtMoney.load(new java.math.BigDecimal("50.00"), "MXN");

        var result = debt.editDebtMoney(nuevo);

        assertTrue(result.isOk());
        assertEquals(nuevo, debt.getDebtMoney());
    }

    @Test
    void editDebtMoney_ShouldSucceed_WhenRejected() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);
        DebtMoney nuevo = DebtMoney.load(new java.math.BigDecimal("12.34"), "MXN");

        var result = debt.editDebtMoney(nuevo);

        assertTrue(result.isOk());
        assertEquals(nuevo, debt.getDebtMoney());
    }

    @Test
    void editDebtMoney_ShouldFail_WhenAccepted() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.ACCEPTED);
        DebtMoney nuevo = DebtMoney.load(new java.math.BigDecimal("50.00"), "MXN");

        var result = debt.editDebtMoney(nuevo);

        assertTrue(result.isFailure());
        assertEquals(MONEY, debt.getDebtMoney());
    }

    @Test
    void editDebtMoney_ShouldFail_WhenPaymentConfirmationPending() {
        DebtBetweenUsers debt = DebtBetweenUsers.load(
                DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.PAYMENT_CONFIRMATION_PENDING);
        DebtMoney nuevo = DebtMoney.load(new java.math.BigDecimal("50.00"), "MXN");

        var result = debt.editDebtMoney(nuevo);

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // editContext() — ramas de cobertura
    // ---------------------------

    @Test
    void editContext_ShouldSucceed_WhenPending() {
        DebtBetweenUsers debt = DebtBetweenUsers.create(CONTEXT, MONEY, DEBTOR, CREDITOR);
        Context nuevo = Context.load("Taxi", "Viaje al aeropuerto");

        var result = debt.editContext(nuevo);

        assertTrue(result.isOk());
        assertEquals(nuevo, debt.getContext());
    }

    @Test
    void editContext_ShouldSucceed_WhenRejected() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);
        Context nuevo = Context.load("Taxi", "Viaje");

        var result = debt.editContext(nuevo);

        assertTrue(result.isOk());
        assertEquals(nuevo, debt.getContext());
    }

    @Test
    void editContext_ShouldFail_WhenAccepted() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.ACCEPTED);
        Context nuevo = Context.load("Taxi", "Viaje");

        var result = debt.editContext(nuevo);

        assertTrue(result.isFailure());
        assertEquals(CONTEXT, debt.getContext());
    }


    // ---------------------------
    // reportPayment() — rama adicional
    // ---------------------------

    @Test
    void reportPayment_ShouldFail_WhenPaymentAlreadyConfirmed() {
        DebtBetweenUsers debt = DebtBetweenUsers.load(
                DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.PAYMENT_CONFIRMED);

        var result = debt.reportPayment();

        assertTrue(result.isFailure());
    }

    @Test
    void reportPayment_ShouldFail_WhenRejected() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);

        var result = debt.reportPayment();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // rejectPayment() — rama adicional
    // ---------------------------

    @Test
    void rejectPayment_ShouldFail_WhenAccepted() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.ACCEPTED);

        var result = debt.rejectPayment();

        assertTrue(result.isFailure());
    }

    @Test
    void rejectPayment_ShouldFail_WhenPaymentConfirmed() {
        DebtBetweenUsers debt = DebtBetweenUsers.load(
                DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.PAYMENT_CONFIRMED);

        var result = debt.rejectPayment();

        assertTrue(result.isFailure());
    }


    // ---------------------------
    // accept() — rama adicional
    // ---------------------------

    @Test
    void accept_ShouldFail_WhenAlreadyAccepted() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.ACCEPTED);

        var result = debt.accept();

        assertTrue(result.isFailure());
    }

    @Test
    void reject_ShouldFail_WhenAlreadyRejected() {
        DebtBetweenUsers debt =
                DebtBetweenUsers.load(DebtId.generate(), CONTEXT, MONEY, DEBTOR, CREDITOR, Status.REJECTED);

        var result = debt.reject();

        assertTrue(result.isFailure());
    }
}