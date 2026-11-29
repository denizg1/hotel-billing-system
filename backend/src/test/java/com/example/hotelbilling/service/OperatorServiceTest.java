package com.example.hotelbilling.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.hotelbilling.dto.CreateOperatorRequest;
import com.example.hotelbilling.entity.Operator;
import com.example.hotelbilling.repository.OperatorRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.web.server.ResponseStatusException;

class OperatorServiceTest {
    private final OperatorRepository repository = Mockito.mock(OperatorRepository.class);

    @Test
    void bootstrapStoresOnlyHashedPassword() {
        when(repository.count()).thenReturn(0L);
        OperatorService service = new OperatorService(repository, "admin", "long-secret-password");
        service.run();

        ArgumentCaptor<Operator> saved = ArgumentCaptor.forClass(Operator.class);
        verify(repository).save(saved.capture());
        assertEquals("admin", saved.getValue().getOperatorNo());
        assertFalse(saved.getValue().getPasswordHash().contains("long-secret-password"));
        assertTrue(saved.getValue().isAdmin());
    }

    @Test
    void demoCredentialsCanBootstrapButDoNotReplaceExistingAccounts() {
        when(repository.count()).thenReturn(0L, 1L);
        OperatorService service = new OperatorService(repository, "0000", "0000");
        service.run();
        service.run();

        ArgumentCaptor<Operator> saved = ArgumentCaptor.forClass(Operator.class);
        verify(repository).save(saved.capture());
        assertEquals("0000", saved.getValue().getOperatorNo());
        assertTrue(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder()
            .matches("0000", saved.getValue().getPasswordHash()));
    }

    @Test
    void rejectsWrongPasswordAndInactiveOperator() {
        Operator operator = new Operator();
        operator.setOperatorNo("1234");
        operator.setPasswordHash("$2a$10$invalid");
        when(repository.findByOperatorNo("1234")).thenReturn(Optional.of(operator));
        OperatorService service = new OperatorService(repository, "", "");

        assertThrows(ResponseStatusException.class, () -> service.verify("1234", "wrong"));
        operator.setActive(false);
        assertThrows(ResponseStatusException.class, () -> service.verify("1234", "wrong"));
    }

    @Test
    void nonAdminCannotCreateOperator() {
        Operator operator = new Operator();
        operator.setOperatorNo("1234");
        operator.setPasswordHash(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("long-secret-password"));
        when(repository.findByOperatorNo("1234")).thenReturn(Optional.of(operator));
        OperatorService service = new OperatorService(repository, "", "");

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () ->
            service.create(new CreateOperatorRequest("1234", "long-secret-password", "5678", "another-long-password"))
        );
        assertEquals(403, error.getStatusCode().value());
    }
}
