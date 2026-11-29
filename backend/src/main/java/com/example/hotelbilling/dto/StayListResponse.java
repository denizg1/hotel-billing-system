package com.example.hotelbilling.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StayListResponse(
    Long stayId,
    String customerName,
    String phone,
    String roomNumber,
    String cardNumber,
    String openedByOperatorNo,
    LocalDateTime checkIn,
    BigDecimal currentTotal,
    String currency
) {
}
