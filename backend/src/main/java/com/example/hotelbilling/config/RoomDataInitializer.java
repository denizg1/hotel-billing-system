package com.example.hotelbilling.config;

import com.example.hotelbilling.entity.Room;
import com.example.hotelbilling.entity.RoomStatus;
import com.example.hotelbilling.repository.RoomRepository;
import java.math.BigDecimal;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class RoomDataInitializer implements CommandLineRunner {
    private static final Map<Integer, String> FLOOR_PRICES = Map.of(
        1, "2500.00",
        2, "3200.00",
        3, "4100.00",
        4, "5200.00",
        5, "6500.00"
    );

    private final RoomRepository roomRepository;

    public RoomDataInitializer(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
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
