package com.example.hotelbilling.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CheckoutResponse(
    Long invoiceId,
    Long stayId,
    String customerName,
    String roomNumber,
    BigDecimal roomAmount,
    BigDecimal serviceAmount,
    BigDecimal taxAmount,
    BigDecimal totalAmount,
    String paymentMethod,
    LocalDateTime createdAt,
    String currency
) {
}
