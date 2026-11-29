package com.example.hotelbilling.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record StaySummaryResponse(
    Long stayId,
    String customerName,
    String phone,
    String roomNumber,
    String cardNumber,
    String openedByOperatorNo,
    LocalDateTime checkIn,
    int nights,
    BigDecimal roomAmount,
    BigDecimal serviceAmount,
    BigDecimal taxAmount,
    BigDecimal totalAmount,
    List<ChargeResponse> charges,
    String currency,
    BigDecimal paidAmount,
    BigDecimal balance
) {
}
