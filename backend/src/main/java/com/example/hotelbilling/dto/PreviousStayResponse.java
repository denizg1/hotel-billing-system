package com.example.hotelbilling.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PreviousStayResponse(
    Long stayId,
    String customerName,
    String phone,
    String roomNumber,
    String cardNumber,
    String openedByOperatorNo,
    LocalDateTime checkIn,
    LocalDateTime checkOut,
    int nights,
    BigDecimal roomAmount,
    BigDecimal serviceAmount,
    BigDecimal taxAmount,
    BigDecimal totalAmount,
    String currency
) {
}
