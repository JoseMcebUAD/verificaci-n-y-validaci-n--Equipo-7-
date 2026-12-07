package toast.appback.src.debts.application;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import toast.appback.src.debts.application.communication.command.CreateDebtBetweenUsersCommand;
import toast.appback.src.debts.application.communication.result.DebtBetweenUsersView;
import toast.appback.src.debts.application.usecase.implementation.CreateDebtBetweenUsersUseCase;
import toast.appback.src.debts.domain.DebtBetweenUsers;
import toast.appback.src.debts.domain.Status;
import toast.appback.src.debts.domain.event.DebtCreated;
import toast.appback.src.debts.domain.repository.DebtRepository;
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
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * CP-0005 Registro exitoso de deuda individual entre amigos.
 * Nivel: caso de uso con repositorios simulados (Mockito).
 * Ref.: CON-13, EC-13, CU-05. Prioridad 1 (critical).
 */
@Tag("CP-0005")
@DisplayName("CP-0005 Registro exitoso de deuda individual entre amigos (caso de uso)")
class CreateDebtBetweenUsersUseCaseTest {

    private UserRepository userRepository;
    private DebtRepository debtRepository;
    private DomainEventBus domainEventBus;
    private CreateDebtBetweenUsersUseCase useCase;

    private final UserId idDeudor = UserId.load(UUID.randomUUID());
    private final UserId idAcreedor = UserId.load(UUID.randomUUID());

    @BeforeEach
    void preparar() {
        userRepository = mock(UserRepository.class);
        debtRepository = mock(DebtRepository.class);
        domainEventBus = mock(DomainEventBus.class);
        useCase = new CreateDebtBetweenUsersUseCase(userRepository, debtRepository, domainEventBus);

        // Los dos usuarios ya existen (son amigos en el escenario)
        User deudor = mock(User.class);
        when(deudor.getUserId()).thenReturn(idDeudor);
        when(deudor.getName()).thenReturn(Name.create("Beto", "Deudor").get());

        User acreedor = mock(User.class);
        when(acreedor.getUserId()).thenReturn(idAcreedor);
        when(acreedor.getName()).thenReturn(Name.create("Ana", "Acreedora").get());

        when(userRepository.findById(idDeudor)).thenReturn(Optional.of(deudor));
        when(userRepository.findById(idAcreedor)).thenReturn(Optional.of(acreedor));
    }

    @Test
    @SuppressWarnings("unchecked")
    @DisplayName("CP-0005 la deuda queda en PENDING, se guarda una vez y DebtCreated se publica una sola vez")
    void cp0005_creaDeudaPendiente_guardaUnaVez_yPublicaDebtCreatedUnaVez() {
        // Preparar: monto mayor a cero (150.00 MXN en centavos), concepto y moneda MXN
        CreateDebtBetweenUsersCommand comando = new CreateDebtBetweenUsersCommand(
                "Cena", "Cena del viernes", "MXN", 15000L, idDeudor, idAcreedor
        );

        // Actuar
        DebtBetweenUsersView vista = useCase.execute(comando);

        // Verificar: la vista trae la deuda en PENDING con los datos enviados
        assertNotNull(vista.debtId());
        assertEquals(Status.PENDING.name(), vista.status());
        assertEquals(new BigDecimal("150.00"), vista.amount());
        assertEquals("MXN", vista.currency());
        assertEquals("Cena", vista.purpose());
        assertEquals(idDeudor.getValue(), vista.debtorSummary().userId());
        assertEquals(idAcreedor.getValue(), vista.creditorSummary().userId());

        // Verificar: la deuda se guarda una sola vez, en PENDING y con los participantes correctos
        ArgumentCaptor<DebtBetweenUsers> deudaGuardada = ArgumentCaptor.forClass(DebtBetweenUsers.class);
        verify(debtRepository, times(1)).save(deudaGuardada.capture());
        assertEquals(Status.PENDING, deudaGuardada.getValue().getStatus());
        assertEquals(idDeudor, deudaGuardada.getValue().getDebtorId());
        assertEquals(idAcreedor, deudaGuardada.getValue().getCreditorId());

        // Verificar: los eventos se publican una vez y DebtCreated aparece una sola vez
        ArgumentCaptor<List<DomainEvent>> eventos = ArgumentCaptor.forClass(List.class);
        verify(domainEventBus, times(1)).publishAll(eventos.capture());
        long eventosDebtCreated = eventos.getValue().stream()
                .filter(evento -> evento instanceof DebtCreated)
                .count();
        assertEquals(1, eventosDebtCreated);

        // Verificar: primero se guarda y despues se publican los eventos
        var orden = inOrder(debtRepository, domainEventBus);
        orden.verify(debtRepository).save(deudaGuardada.getValue());
        orden.verify(domainEventBus).publishAll(eventos.getValue());
    }
}
