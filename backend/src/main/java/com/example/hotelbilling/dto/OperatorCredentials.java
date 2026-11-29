package com.example.hotelbilling.dto;

import jakarta.validation.constraints.NotBlank;

public record OperatorCredentials(@NotBlank String operatorNo, @NotBlank String password) {}
