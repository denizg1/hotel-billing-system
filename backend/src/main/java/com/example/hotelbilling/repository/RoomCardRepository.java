package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.RoomCard;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomCardRepository extends JpaRepository<RoomCard, Long> {
    Optional<RoomCard> findByCardNumberAndActiveTrue(String cardNumber);

    Optional<RoomCard> findFirstByStayIdAndActiveTrue(Long stayId);

    Optional<RoomCard> findFirstByStayIdOrderByIssuedAtDesc(Long stayId);

    List<RoomCard> findByStayIdAndActiveTrue(Long stayId);

    void deleteByStayId(Long stayId);

    List<RoomCard> findByStay_Room_Id(Long roomId);

    boolean existsByCardNumber(String cardNumber);
}
