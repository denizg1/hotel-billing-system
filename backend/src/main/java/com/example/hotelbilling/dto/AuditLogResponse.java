package com.example.hotelbilling.dto;

import java.time.LocalDateTime;

public record AuditLogResponse(
    Long id,
    String actionType,
    String targetType,
    Long targetId,
    String roomNumber,
    String customerName,
    String operatorNo,
    String message,
    LocalDateTime createdAt
) {
}
