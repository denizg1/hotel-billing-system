package com.example.hotelbilling.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record AddChargeRequest(
    @NotBlank String cardNumber,
    @NotBlank String serviceName,
    String description,
    @NotNull @Positive BigDecimal amount,
    @NotBlank String operatorNo,
    @NotBlank String password
) {
}
