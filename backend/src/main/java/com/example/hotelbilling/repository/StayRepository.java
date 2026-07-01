package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.Stay;
import com.example.hotelbilling.entity.StayStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StayRepository extends JpaRepository<Stay, Long> {
    List<Stay> findByStatusOrderByCheckInDesc(StayStatus status);

    List<Stay> findByStatusOrderByCheckOutDesc(StayStatus status);
}
