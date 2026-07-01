package com.example.hotelbilling.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ChargeResponse(
    Long id,
    String serviceName,
    String description,
    BigDecimal amount,
    LocalDateTime createdAt
) {
}
