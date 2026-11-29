package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.Operator;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OperatorRepository extends JpaRepository<Operator, Long> {
    Optional<Operator> findByOperatorNo(String operatorNo);
}
