package com.example.hotelbilling.dto;

import java.math.BigDecimal;

public record RoomResponse(
    Long id,
    String roomNumber,
    BigDecimal dailyPrice,
    String status,
    String currency
) {
}
