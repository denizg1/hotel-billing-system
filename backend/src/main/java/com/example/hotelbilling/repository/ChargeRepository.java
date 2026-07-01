package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.Charge;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChargeRepository extends JpaRepository<Charge, Long> {
    List<Charge> findByStayIdOrderByCreatedAtAsc(Long stayId);

    void deleteByStayId(Long stayId);
}
