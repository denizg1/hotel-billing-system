package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.Invoice;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByStayId(Long stayId);

    void deleteByStayId(Long stayId);
}
