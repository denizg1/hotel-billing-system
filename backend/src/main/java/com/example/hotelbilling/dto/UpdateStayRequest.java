package com.example.hotelbilling.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateStayRequest(
    @NotBlank String customerName,
    String phone,
    String roomNumber,
    @NotBlank String operatorNo,
    @NotBlank String password
) {
}
