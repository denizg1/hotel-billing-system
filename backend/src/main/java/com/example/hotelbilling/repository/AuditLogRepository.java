package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.AuditLog;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByActionTypeOrderByCreatedAtDesc(String actionType);

    List<AuditLog> findAllByOrderByCreatedAtDesc();

    Optional<AuditLog> findFirstByActionTypeAndTargetTypeAndTargetIdOrderByCreatedAtAsc(
        String actionType,
        String targetType,
        Long targetId
    );
}
