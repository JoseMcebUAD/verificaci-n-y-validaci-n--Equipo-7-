package toast.appback.src.groups.application;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.ArgumentCaptor;
import toast.appback.src.debts.application.communication.command.CreateDebtBetweenUsersCommand;
import toast.appback.src.debts.application.communication.result.DebtBetweenUsersView;
import toast.appback.src.debts.application.usecase.contract.CreateDebtBetweenUsers;
import toast.appback.src.groups.application.communication.command.AddGroupDebtCommand;
import toast.appback.src.groups.application.communication.command.GroupDebtorCommand;
import toast.appback.src.groups.application.usecase.implementation.CreateGroupDebtUseCase;
import toast.appback.src.groups.domain.Group;
import toast.appback.src.groups.domain.repository.GroupDebtRepository;
import toast.appback.src.groups.domain.repository.GroupRepository;
import toast.appback.src.groups.domain.vo.GroupDebt;
import toast.appback.src.groups.domain.vo.GroupId;
import toast.appback.src.users.domain.User;
import toast.appback.src.users.domain.UserId;
import toast.appback.src.users.domain.repository.UserRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * CP-0006 Verificacion del balance exacto de partes asignadas en deuda grupal.
 * Nivel: caso de uso CreateGroupDebtUseCase con repositorios simulados.
 * En el codigo no existe Group.generateDebts(). La generacion de las deudas del grupo vive en
 * CreateGroupDebtUseCase, que crea una DebtBetweenUsers y un GroupDebt por cada deudor.
 * Ref.: CON-17, EC-16, CU-08, RP-01, RP-02. Prioridad 1 (critical).
 */
@Tag("CP-0006")
@DisplayName("CP-0006 Balance exacto de partes en deuda grupal (caso de uso)")
class GroupGenerateDebtsTest {

    private GroupDebtRepository groupDebtRepository;
    private GroupRepository groupRepository;
    private UserRepository userRepository;
    private CreateDebtBetweenUsers createDebtBetweenUsers;
    private CreateGroupDebtUseCase useCase;

    private final GroupId idGrupo = GroupId.generate();
    private final UserId idAcreedor = UserId.generate();

    @BeforeEach
    void preparar() {
        groupDebtRepository = mock(GroupDebtRepository.class);
        groupRepository = mock(GroupRepository.class);
        userRepository = mock(UserRepository.class);
        createDebtBetweenUsers = mock(CreateDebtBetweenUsers.class);
        useCase = new CreateGroupDebtUseCase(groupDebtRepository, groupRepository, userRepository, createDebtBetweenUsers);

        Group grupo = mock(Group.class);
        when(grupo.getId()).thenReturn(idGrupo);
        when(groupRepository.findById(idGrupo)).thenReturn(Optional.of(grupo));

        User acreedor = mock(User.class);
        when(acreedor.getUserId()).thenReturn(idAcreedor);
        when(userRepository.findById(idAcreedor)).thenReturn(Optional.of(acreedor));

        // Cada deuda creada devuelve una vista con un id nuevo y el monto recibido
        when(createDebtBetweenUsers.execute(any())).thenAnswer(invocacion -> {
            CreateDebtBetweenUsersCommand c = invocacion.getArgument(0);
            return new DebtBetweenUsersView(
                    UUID.randomUUID(), c.purpose(), c.description(),
                    BigDecimal.valueOf(c.amount(), 2), c.currency(), "PENDING", null, null
            );
        });
    }

    static Stream<Arguments> repartos() {
        return Stream.of(
                // 10.00 entre 3 integrantes: 3.34, 3.33 y 3.33
                Arguments.of(1000L, List.of(334L, 333L, 333L)),
                // 9.00 entre 3 integrantes: 300 centavos cada uno
                Arguments.of(900L, List.of(300L, 300L, 300L))
        );
    }

    @ParameterizedTest(name = "CP-0006 total de {0} centavos repartido en {1}")
    @MethodSource("repartos")
    void cp0006_lasPartesSumanElTotal_ningunaEsNegativa_yNoSePierdenCentavos(long total, List<Long> partes) {
        // Preparar: un deudor existente por cada parte del reparto
        List<GroupDebtorCommand> deudores = new ArrayList<>();
        for (Long parte : partes) {
            UserId idDeudor = UserId.generate();
            User deudor = mock(User.class);
            when(deudor.getUserId()).thenReturn(idDeudor);
            when(userRepository.findById(idDeudor)).thenReturn(Optional.of(deudor));
            deudores.add(new GroupDebtorCommand(idDeudor, parte));
        }
        AddGroupDebtCommand comando = new AddGroupDebtCommand(
                idGrupo, idAcreedor, "Cena", "Cena de grupo", "MXN", deudores
        );

        // Actuar
        List<DebtBetweenUsersView> deudas = useCase.execute(comando);

        // Verificar: se genera una deuda por cada integrante marcado
        assertEquals(partes.size(), deudas.size());
        ArgumentCaptor<CreateDebtBetweenUsersCommand> enviados =
                ArgumentCaptor.forClass(CreateDebtBetweenUsersCommand.class);
        verify(createDebtBetweenUsers, times(partes.size())).execute(enviados.capture());

        // Verificar: la suma de las partes es igual al total y no se pierden centavos
        long suma = 0;
        for (CreateDebtBetweenUsersCommand enviado : enviados.getAllValues()) {
            suma += enviado.amount();
        }
        assertEquals(total, suma);

        // Verificar: ninguna parte es negativa y todas tienen al mismo acreedor
        assertTrue(enviados.getAllValues().stream().allMatch(c -> c.amount() >= 0));
        assertTrue(enviados.getAllValues().stream().allMatch(c -> c.creditorId().equals(idAcreedor)));

        // Verificar: se registra un GroupDebt por cada deuda generada
        verify(groupDebtRepository, times(partes.size())).save(any(GroupDebt.class));
    }
}
