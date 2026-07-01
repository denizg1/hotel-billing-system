package com.example.hotelbilling.dto;

import com.example.hotelbilling.entity.PaymentMethod;
import jakarta.validation.constraints.NotBlank;

public record CheckoutRequest(
    PaymentMethod paymentMethod,
    @NotBlank String operatorNo,
    @NotBlank String password
) {
}
