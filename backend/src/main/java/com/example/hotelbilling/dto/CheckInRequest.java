package com.example.hotelbilling.dto;

import jakarta.validation.constraints.NotBlank;

public record CheckInRequest(
    @NotBlank String customerName,
    String phone,
    @NotBlank String roomNumber,
    @NotBlank String operatorNo,
    @NotBlank String password,
    String currency
) {
}
