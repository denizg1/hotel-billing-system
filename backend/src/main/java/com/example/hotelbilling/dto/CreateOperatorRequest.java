package com.example.hotelbilling.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateOperatorRequest(
    @NotBlank String adminNo,
    @NotBlank String adminPassword,
    @NotBlank String operatorNo,
    @NotBlank String password
) {}
