package com.example.hotelbilling.config;

import com.example.hotelbilling.entity.Room;
import com.example.hotelbilling.entity.RoomStatus;
import com.example.hotelbilling.entity.PricingSetting;
import com.example.hotelbilling.repository.PricingSettingRepository;
import com.example.hotelbilling.repository.RoomRepository;
import com.example.hotelbilling.service.ExchangeRateService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class RoomDataInitializer implements CommandLineRunner {
    private static final Map<Integer, String> FLOOR_PRICES = Map.of(
        1, "45.00",
        2, "58.00",
        3, "74.00",
        4, "93.00",
        5, "117.00"
    );

    private final RoomRepository roomRepository;
    private final PricingSettingRepository pricingSettingRepository;
    private final ExchangeRateService exchangeRateService;

    public RoomDataInitializer(RoomRepository roomRepository, PricingSettingRepository pricingSettingRepository,
        ExchangeRateService exchangeRateService) {
        this.roomRepository = roomRepository;
        this.pricingSettingRepository = pricingSettingRepository;
        this.exchangeRateService = exchangeRateService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        PricingSetting pricing = pricingSettingRepository.findById("room_price_currency").orElse(null);
        if (pricing == null) {
            var existingRooms = roomRepository.findAll();
            if (!existingRooms.isEmpty()) {
                BigDecimal eurTryRate = exchangeRateService.getRate("TRY").rate();
                existingRooms.forEach(room -> room.setDailyPrice(
                    room.getDailyPrice().divide(eurTryRate, 2, RoundingMode.HALF_UP)));
            }
            pricingSettingRepository.save(new PricingSetting("room_price_currency", "EUR"));
        } else if (!"EUR".equals(pricing.getValue())) {
            throw new IllegalStateException("Unsupported room price currency: " + pricing.getValue());
        }
        for (int floor = 1; floor <= 5; floor++) {
            BigDecimal dailyPrice = new BigDecimal(FLOOR_PRICES.get(floor));
            for (int roomIndex = 0; roomIndex <= 5; roomIndex++) {
                seedRoom(String.format("%d%02d", floor, roomIndex), dailyPrice);
            }
        }
    }

    private void seedRoom(String roomNumber, BigDecimal dailyPrice) {
        if (roomRepository.findByRoomNumber(roomNumber).isPresent()) {
            return;
        }

        Room room = new Room();
        room.setRoomNumber(roomNumber);
        room.setDailyPrice(dailyPrice);
        room.setStatus(RoomStatus.AVAILABLE);
        roomRepository.save(room);
    }
}
