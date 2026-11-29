package com.example.hotelbilling.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hotelbilling.dto.UpdateChargeRequest;
import com.example.hotelbilling.dto.UpdateStayRequest;
import com.example.hotelbilling.entity.Charge;
import com.example.hotelbilling.entity.Customer;
import com.example.hotelbilling.entity.Invoice;
import com.example.hotelbilling.entity.Operator;
import com.example.hotelbilling.entity.Payment;
import com.example.hotelbilling.entity.Room;
import com.example.hotelbilling.entity.RoomStatus;
import com.example.hotelbilling.entity.Stay;
import com.example.hotelbilling.entity.StayStatus;
import com.example.hotelbilling.repository.AuditLogRepository;
import com.example.hotelbilling.repository.ChargeRepository;
import com.example.hotelbilling.repository.CustomerRepository;
import com.example.hotelbilling.repository.InvoiceRepository;
import com.example.hotelbilling.repository.OperatorRepository;
import com.example.hotelbilling.repository.PaymentRepository;
import com.example.hotelbilling.repository.RoomCardRepository;
import com.example.hotelbilling.repository.RoomRepository;
import com.example.hotelbilling.repository.StayRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class HotelBillingCorrectionTest {
    private final AuditLogRepository auditLogs = mock(AuditLogRepository.class);
    private final CustomerRepository customers = mock(CustomerRepository.class);
    private final RoomRepository rooms = mock(RoomRepository.class);
    private final StayRepository stays = mock(StayRepository.class);
    private final RoomCardRepository cards = mock(RoomCardRepository.class);
    private final ChargeRepository charges = mock(ChargeRepository.class);
    private final InvoiceRepository invoices = mock(InvoiceRepository.class);
    private final PaymentRepository payments = mock(PaymentRepository.class);
    private final ExchangeRateService exchangeRates = new ExchangeRateService();
    private final OperatorRepository operatorRepository = mock(OperatorRepository.class);
    private final OperatorService operators = new OperatorService(operatorRepository, "", "");
    private HotelBillingService service;

    @BeforeEach
    void setUp() {
        Operator operator = new Operator();
        operator.setOperatorNo("0000");
        operator.setPasswordHash(new BCryptPasswordEncoder().encode("0000"));
        when(operatorRepository.findByOperatorNo("0000")).thenReturn(Optional.of(operator));
        service = new HotelBillingService(auditLogs, customers, rooms, stays, cards, charges,
            invoices, payments, exchangeRates, operators);
        when(auditLogs.findFirstByActionTypeAndTargetTypeAndTargetIdOrderByCreatedAtAsc(
            "CREATE", "STAY", 1L)).thenReturn(Optional.empty());
    }

    @Test
    void foreignCurrencyRoomChangeUsesOriginalConversionRatio() {
        Stay stay = checkedOutStay("EUR", "45.00");
        stay.getRoom().setDailyPrice(new BigDecimal("45.00"));
        Room newRoom = room("201", "58.00");
        when(stays.findById(1L)).thenReturn(Optional.of(stay));
        when(rooms.findByRoomNumber("201")).thenReturn(Optional.of(newRoom));
        when(invoices.findByStayId(1L)).thenReturn(Optional.empty());
        when(charges.findByStayIdOrderByCreatedAtAsc(1L)).thenReturn(List.of());

        service.updateStay(1L, new UpdateStayRequest("Guest", "", "201", "0000", "0000"));

        assertEquals(new BigDecimal("58.00"), stay.getNightlyRate());
        assertEquals("201", stay.getRoom().getRoomNumber());
    }

    @Test
    void legacyTryStayKeepsItsOriginalConversionRatioAfterRoomPriceMigration() {
        Stay stay = checkedOutStay("TRY", "2500.00");
        stay.getRoom().setDailyPrice(new BigDecimal("45.00"));
        when(stays.findById(1L)).thenReturn(Optional.of(stay));
        when(rooms.findByRoomNumber("201")).thenReturn(Optional.of(room("201", "58.00")));
        when(invoices.findByStayId(1L)).thenReturn(Optional.empty());
        when(charges.findByStayIdOrderByCreatedAtAsc(1L)).thenReturn(List.of());

        service.updateStay(1L, new UpdateStayRequest("Guest", "", "201", "0000", "0000"));

        assertEquals(new BigDecimal("3222.22"), stay.getNightlyRate());
    }

    @Test
    void occupiedRoomCannotBeMarkedAvailable() {
        Room occupiedRoom = room("101", "45.00");
        occupiedRoom.setStatus(RoomStatus.OCCUPIED);
        when(rooms.findById(101L)).thenReturn(Optional.of(occupiedRoom));

        assertThrows(ResponseStatusException.class, () -> service.markRoomAvailable(101L));
        assertEquals(RoomStatus.OCCUPIED, occupiedRoom.getStatus());
    }

    @Test
    void cleaningRoomCanBeMarkedAvailable() {
        Room cleaningRoom = room("101", "45.00");
        cleaningRoom.setStatus(RoomStatus.CLEANING);
        when(rooms.findById(101L)).thenReturn(Optional.of(cleaningRoom));

        service.markRoomAvailable(101L);

        assertEquals(RoomStatus.AVAILABLE, cleaningRoom.getStatus());
    }

    @Test
    void correctingCheckedOutChargeKeepsPaymentAndShowsDifference() {
        Stay stay = checkedOutStay("TRY", "100.00");
        Charge charge = new Charge();
        ReflectionTestUtils.setField(charge, "id", 2L);
        charge.setStay(stay);
        charge.setServiceName("Spa");
        charge.setAmount(new BigDecimal("50.00"));
        Invoice invoice = new Invoice();
        ReflectionTestUtils.setField(invoice, "id", 3L);
        invoice.setTotalAmount(new BigDecimal("150.00"));
        Payment payment = new Payment();
        payment.setAmount(new BigDecimal("150.00"));
        when(charges.findById(2L)).thenReturn(Optional.of(charge));
        when(charges.findByStayIdOrderByCreatedAtAsc(1L)).thenReturn(List.of(charge));
        when(invoices.findByStayId(1L)).thenReturn(Optional.of(invoice));
        when(payments.findByInvoiceId(3L)).thenReturn(List.of(payment));
        when(stays.findById(1L)).thenReturn(Optional.of(stay));

        service.updateCharge(2L, new UpdateChargeRequest("Spa", "corrected",
            new BigDecimal("70.00"), "0000", "0000"));

        assertEquals(new BigDecimal("170.00"), invoice.getTotalAmount());
        assertEquals(new BigDecimal("150.00"), payment.getAmount());
        assertEquals(new BigDecimal("20.00"), service.getStaySummary(1L).balance());
    }

    private Stay checkedOutStay(String currency, String nightlyRate) {
        Stay stay = new Stay();
        ReflectionTestUtils.setField(stay, "id", 1L);
        stay.setCustomer(new Customer("Guest", ""));
        stay.setRoom(room("100", "2500.00"));
        stay.setNightlyRate(new BigDecimal(nightlyRate));
        stay.setCurrency(currency);
        stay.setStatus(StayStatus.CHECKED_OUT);
        stay.setCheckIn(LocalDateTime.of(2026, 11, 1, 12, 0));
        stay.setCheckOut(LocalDateTime.of(2026, 11, 1, 13, 0));
        return stay;
    }

    private Room room(String number, String price) {
        Room room = new Room();
        ReflectionTestUtils.setField(room, "id", Long.valueOf(number));
        room.setRoomNumber(number);
        room.setDailyPrice(new BigDecimal(price));
        return room;
    }
}
