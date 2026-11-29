package com.example.hotelbilling.service;

import com.example.hotelbilling.entity.Operator;
import com.example.hotelbilling.repository.OperatorRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.hotelbilling.dto.CreateOperatorRequest;

@Service
public class OperatorService implements CommandLineRunner {
    private final OperatorRepository repository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final String bootstrapNo;
    private final String bootstrapPassword;

    public OperatorService(
        OperatorRepository repository,
        @Value("${operator.bootstrap.number:}") String bootstrapNo,
        @Value("${operator.bootstrap.password:}") String bootstrapPassword
    ) {
        this.repository = repository;
        this.bootstrapNo = bootstrapNo;
        this.bootstrapPassword = bootstrapPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (repository.count() != 0 || bootstrapNo.isBlank() || bootstrapPassword.isBlank()) return;
        if (bootstrapPassword.length() < 4 || bootstrapNo.length() > 40) {
            throw new IllegalStateException("Bootstrap operator number or password is invalid");
        }
        Operator operator = new Operator();
        operator.setOperatorNo(bootstrapNo.trim());
        operator.setPasswordHash(encoder.encode(bootstrapPassword));
        operator.setAdmin(true);
        repository.save(operator);
    }

    @Transactional(readOnly = true)
    public void verify(String operatorNo, String password) {
        Operator operator = operatorNo == null ? null : repository.findByOperatorNo(operatorNo.trim()).orElse(null);
        if (operator == null || !operator.isActive() || password == null || !encoder.matches(password, operator.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Yetkili no veya şifre hatalı");
        }
    }

    @Transactional
    public void create(CreateOperatorRequest request) {
        verify(request.adminNo(), request.adminPassword());
        Operator admin = repository.findByOperatorNo(request.adminNo().trim()).orElseThrow();
        if (!admin.isAdmin()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Yönetici yetkisi gerekli");
        String number = request.operatorNo().trim();
        if (number.isBlank() || number.length() > 40 || request.password().length() < 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Yetkili no veya şifre geçersiz");
        }
        if (repository.findByOperatorNo(number).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Yetkili no zaten kayıtlı");
        }
        Operator operator = new Operator();
        operator.setOperatorNo(number);
        operator.setPasswordHash(encoder.encode(request.password()));
        repository.save(operator);
    }
}
