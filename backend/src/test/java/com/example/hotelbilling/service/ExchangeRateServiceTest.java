package com.example.hotelbilling.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class ExchangeRateServiceTest {
    @Test
    void euroBaseDoesNotNeedExternalRate() {
        ExchangeRateService.RateQuote quote = new ExchangeRateService().getRate("EUR");
        assertEquals("EUR", quote.base());
        assertEquals("EUR", quote.quote());
        assertEquals(BigDecimal.ONE, quote.rate());
    }
}
