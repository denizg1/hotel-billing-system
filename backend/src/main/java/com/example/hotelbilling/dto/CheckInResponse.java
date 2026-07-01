package com.example.hotelbilling.dto;

public record CheckInResponse(
    Long stayId,
    Long customerId,
    String customerName,
    String roomNumber,
    String cardNumber,
    String status
) {
}
