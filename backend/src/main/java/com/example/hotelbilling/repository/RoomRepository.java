package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.Room;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomNumber(String roomNumber);

    List<Room> findAllByOrderByRoomNumberAsc();
}
