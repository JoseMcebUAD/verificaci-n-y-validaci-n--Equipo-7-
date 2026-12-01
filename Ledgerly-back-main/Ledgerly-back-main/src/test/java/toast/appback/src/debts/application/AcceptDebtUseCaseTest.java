package toast.appback.src.debts.application;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import toast.appback.src.debts.application.communication.command.EditDebtStatusCommand;
import toast.appback.src.debts.application.communication.result.DebtBetweenUsersView;
import toast.appback.src.debts.application.usecase.implementation.AcceptDebtUseCase;
import toast.appback.src.debts.domain.DebtBetweenUsers;
import toast.appback.src.debts.domain.Status;
import toast.appback.src.debts.domain.event.DebtAccepted;
import toast.appback.src.debts.domain.repository.DebtRepository;
import toast.appback.src.debts.domain.vo.Context;
import toast.appback.src.debts.domain.vo.DebtId;
import toast.appback.src.debts.domain.vo.DebtMoney;
import toast.appback.src.shared.application.DomainEventBus;
import toast.appback.src.shared.domain.DomainEvent;
import toast.appback.src.users.domain.Name;
import toast.appback.src.users.domain.User;
import toast.appback.src.users.domain.UserId;
import toast.appback.src.users.domain.repository.UserRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * CP-0008 Aceptar una deuda con estado pendiente.
 * Nivel: caso de uso con DebtRepository, UserRepository y DomainEventBus simulados.
 * Ref.: CON-37, EC-37, CU-10, RP-05. Prioridad 1 (critical).
 */
@Tag("CP-0008")
@DisplayName("CP-0008 Aceptar una deuda con estado pendiente (caso de uso)")
class AcceptDebtUseCaseTest {

    private DebtRepository debtRepository;
    private UserRepository userRepository;
    private DomainEventBus domainEventBus;
    private AcceptDebtUseCase useCase;

    private final DebtId idDeuda = DebtId.load(UUID.randomUUID());
    private final UserId idDeudor = UserId.load(UUID.randomUUID());
    private final UserId idAcreedor = UserId.load(UUID.randomUUID());

    private DebtBetweenUsers deudaPendiente;

    @BeforeEach
    void preparar() {
        debtRepository = mock(DebtRepository.class);
        userRepository = mock(UserRepository.class);
        domainEventBus = mock(DomainEventBus.class);
        useCase = new AcceptDebtUseCase(debtRepository, userRepository, domainEventBus);

        // Deuda PENDING entre dos usuarios
        deudaPendiente = DebtBetweenUsers.load(
                idDeuda,
                Context.load("Cine", "Boletos del sabado"),
                DebtMoney.load(new BigDecimal("250.00"), "MXN"),
                idDeudor,
                idAcreedor,
                Status.PENDING
        );

        User deudor = mock(User.class);
        when(deudor.getUserId()).thenReturn(idDeudor);
        when(deudor.getName()).thenReturn(Name.create("Beto", "Deudor").get());

        User acreedor = mock(User.class);
        when(acreedor.getUserId()).thenReturn(idAcreedor);
        when(acreedor.getName()).thenReturn(Name.create("Ana", "Acreedora").get());

        // DebtRepository devuelve la deuda y UserRepository devuelve a los dos usuarios
        when(debtRepository.findDebtBetweenUsersById(idDeuda)).thenReturn(Optional.of(deudaPendiente));
        when(userRepository.findById(idDeudor)).thenReturn(Optional.of(deudor));
        when(userRepository.findById(idAcreedor)).thenReturn(Optional.of(acreedor));
    }

    @Test
    @SuppressWarnings("unchecked")
    @DisplayName("CP-0008 el deudor acepta: la deuda pasa a ACCEPTED, save y publishAll se llaman una vez y se publica DebtAccepted")
    void cp0008_deudorAcepta_pasaAAccepted_guardaYPublicaUnaVez() {
        // Preparar: el actor es el usuario que recibe la deuda (deudor)
        EditDebtStatusCommand comando = new EditDebtStatusCommand(idDeuda, idDeudor);

        // Actuar
        DebtBetweenUsersView vista = useCase.execute(comando);

        // Verificar: la deuda cambia a ACCEPTED en la entidad y en la vista
        assertEquals(Status.ACCEPTED, deudaPendiente.getStatus());
        assertEquals(Status.ACCEPTED.name(), vista.status());
        assertEquals(idDeuda.getValue(), vista.debtId());

        // Verificar: save y publishAll se llaman una sola vez cada uno
        verify(debtRepository, times(1)).save(deudaPendiente);
        ArgumentCaptor<List<DomainEvent>> eventos = ArgumentCaptor.forClass(List.class);
        verify(domainEventBus, times(1)).publishAll(eventos.capture());

        // Verificar: se publica DebtAccepted, que es el evento que genera la notificacion al otro participante
        long eventosAceptada = eventos.getValue().stream()
                .filter(evento -> evento instanceof DebtAccepted)
                .count();
        assertEquals(1, eventosAceptada);

        // Verificar: primero se guarda y despues se publican los eventos
        var orden = inOrder(debtRepository, domainEventBus);
        orden.verify(debtRepository).save(deudaPendiente);
        orden.verify(domainEventBus).publishAll(eventos.getValue());
    }
}
