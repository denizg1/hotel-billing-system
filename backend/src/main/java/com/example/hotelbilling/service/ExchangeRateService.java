package com.example.hotelbilling.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ExchangeRateService {
    private static final long CACHE_SECONDS = 1800;
    private final RestClient client;
    private final Map<String, CachedRate> cache = new ConcurrentHashMap<>();

    public ExchangeRateService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(5000);
        client = RestClient.builder()
            .baseUrl("https://api.frankfurter.dev")
            .requestFactory(factory)
            .build();
    }

    public RateQuote getRate(String currency) {
        String code = currency == null ? "EUR" : currency.toUpperCase(Locale.ROOT);
        if ("EUR".equals(code)) {
            return new RateQuote(LocalDate.now(), "EUR", "EUR", BigDecimal.ONE);
        }
        if (!"TRY".equals(code) && !"USD".equals(code)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Geçersiz para birimi");
        }

        CachedRate cached = cache.get(code);
        if (cached != null && Instant.now().isBefore(cached.expiresAt())) {
            return cached.quote();
        }
        try {
            RateQuote quote = client.get()
                .uri("/v2/rate/eur/{currency}?providers=ecb", code.toLowerCase(Locale.ROOT))
                .retrieve()
                .body(RateQuote.class);
            if (quote == null || quote.rate() == null || quote.rate().signum() <= 0
                || !"EUR".equalsIgnoreCase(quote.base()) || !code.equalsIgnoreCase(quote.quote())) {
                throw new IllegalStateException("Invalid exchange rate response");
            }
            cache.put(code, new CachedRate(quote, Instant.now().plusSeconds(CACHE_SECONDS)));
            return quote;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Döviz kuru alınamadı", exception);
        }
    }

    public record RateQuote(LocalDate date, String base, String quote, BigDecimal rate) {
    }

    private record CachedRate(RateQuote quote, Instant expiresAt) {
    }
}
