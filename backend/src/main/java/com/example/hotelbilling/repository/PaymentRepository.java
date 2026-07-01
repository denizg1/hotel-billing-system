package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.Payment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByInvoiceId(Long invoiceId);

    void deleteByInvoiceId(Long invoiceId);
}
