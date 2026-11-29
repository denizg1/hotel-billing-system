package com.example.hotelbilling.service;

import com.example.hotelbilling.dto.AddChargeRequest;
import com.example.hotelbilling.dto.AuditLogResponse;
import com.example.hotelbilling.dto.ChargeResponse;
import com.example.hotelbilling.dto.CheckInRequest;
import com.example.hotelbilling.dto.CheckInResponse;
import com.example.hotelbilling.dto.CheckoutRequest;
import com.example.hotelbilling.dto.CheckoutResponse;
import com.example.hotelbilling.dto.PreviousStayResponse;
import com.example.hotelbilling.dto.RoomResponse;
import com.example.hotelbilling.dto.StayListResponse;
import com.example.hotelbilling.dto.StaySummaryResponse;
import com.example.hotelbilling.dto.UpdateChargeRequest;
import com.example.hotelbilling.dto.UpdateStayRequest;
import com.example.hotelbilling.entity.AuditLog;
import com.example.hotelbilling.entity.Charge;
import com.example.hotelbilling.entity.Customer;
import com.example.hotelbilling.entity.Invoice;
import com.example.hotelbilling.entity.Payment;
import com.example.hotelbilling.entity.PaymentMethod;
import com.example.hotelbilling.entity.Room;
import com.example.hotelbilling.entity.RoomCard;
import com.example.hotelbilling.entity.RoomStatus;
import com.example.hotelbilling.entity.Stay;
import com.example.hotelbilling.entity.StayStatus;
import com.example.hotelbilling.repository.AuditLogRepository;
import com.example.hotelbilling.repository.ChargeRepository;
import com.example.hotelbilling.repository.CustomerRepository;
import com.example.hotelbilling.repository.InvoiceRepository;
import com.example.hotelbilling.repository.PaymentRepository;
import com.example.hotelbilling.repository.RoomCardRepository;
import com.example.hotelbilling.repository.RoomRepository;
import com.example.hotelbilling.repository.StayRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class HotelBillingService {
    private static final BigDecimal TAX_RATE = BigDecimal.ZERO;
    private static final LocalTime CHECKOUT_EXTRA_NIGHT_TIME = LocalTime.of(16, 0);

    private final AuditLogRepository auditLogRepository;
    private final CustomerRepository customerRepository;
    private final RoomRepository roomRepository;
    private final StayRepository stayRepository;
    private final RoomCardRepository roomCardRepository;
    private final ChargeRepository chargeRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final ExchangeRateService exchangeRateService;
    private final OperatorService operatorService;

    public HotelBillingService(
        AuditLogRepository auditLogRepository,
        CustomerRepository customerRepository,
        RoomRepository roomRepository,
        StayRepository stayRepository,
        RoomCardRepository roomCardRepository,
        ChargeRepository chargeRepository,
        InvoiceRepository invoiceRepository,
        PaymentRepository paymentRepository,
        ExchangeRateService exchangeRateService,
        OperatorService operatorService
    ) {
        this.auditLogRepository = auditLogRepository;
        this.customerRepository = customerRepository;
        this.roomRepository = roomRepository;
        this.stayRepository = stayRepository;
        this.roomCardRepository = roomCardRepository;
        this.chargeRepository = chargeRepository;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.exchangeRateService = exchangeRateService;
        this.operatorService = operatorService;
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> getRooms() {
        return roomRepository.findAllByOrderByRoomNumberAsc().stream()
            .map(room -> new RoomResponse(
                room.getId(),
                room.getRoomNumber(),
                money(room.getDailyPrice()),
                room.getStatus().name(),
                "EUR"
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<StayListResponse> getActiveStays() {
        return stayRepository.findByStatusOrderByCheckInDesc(StayStatus.ACTIVE).stream()
            .map(stay -> {
                StaySummaryResponse summary = buildSummary(stay);
                return new StayListResponse(
                    stay.getId(),
                    stay.getCustomer().getFullName(),
                    stay.getCustomer().getPhone(),
                    stay.getRoom().getRoomNumber(),
                    summary.cardNumber(),
                    operatorLabel(openedByOperatorNo(stay)),
                    stay.getCheckIn(),
                    summary.totalAmount(),
                    stay.getCurrency()
                );
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public List<PreviousStayResponse> getPreviousStays() {
        return stayRepository.findByStatusOrderByCheckOutDesc(StayStatus.CHECKED_OUT).stream()
            .map(stay -> {
                StaySummaryResponse summary = buildSummary(stay);
                return new PreviousStayResponse(
                    stay.getId(),
                    stay.getCustomer().getFullName(),
                    stay.getCustomer().getPhone(),
                    stay.getRoom().getRoomNumber(),
                    summary.cardNumber(),
                    operatorLabel(openedByOperatorNo(stay)),
                    stay.getCheckIn(),
                    stay.getCheckOut(),
                    summary.nights(),
                    summary.roomAmount(),
                    summary.serviceAmount(),
                    summary.taxAmount(),
                    summary.totalAmount(),
                    stay.getCurrency()
                );
            })
            .toList();
    }

    @Transactional
    public CheckInResponse checkIn(CheckInRequest request) {
        validateOperator(request.operatorNo(), request.password());

        Room room = roomRepository.findByRoomNumber(request.roomNumber())
            .orElseThrow(() -> notFound("Oda bulunamadı"));

        if (room.getStatus() != RoomStatus.AVAILABLE) {
            throw badRequest("Bu oda şu anda müsait değil");
        }

        Customer customer = customerRepository.save(new Customer(request.customerName(), request.phone()));

        Stay stay = new Stay();
        stay.setCustomer(customer);
        stay.setRoom(room);
        String currency = request.currency() == null ? "EUR" : request.currency();
        if (!List.of("TRY", "EUR", "USD").contains(currency)) {
            throw badRequest("Geçersiz para birimi");
        }
        stay.setCurrency(currency);
        stay.setNightlyRate(money(room.getDailyPrice().multiply(exchangeRateService.getRate(currency).rate())));
        stay.setStatus(StayStatus.ACTIVE);
        stay.setCheckIn(LocalDateTime.now());
        stay.setOpenedByOperatorNo(request.operatorNo());
        stay = stayRepository.save(stay);

        RoomCard card = new RoomCard();
        card.setCardNumber(generateCardNumber(room));
        card.setStay(stay);
        roomCardRepository.save(card);

        room.setStatus(RoomStatus.OCCUPIED);
        logAction(
            "CREATE",
            "STAY",
            stay.getId(),
            room.getRoomNumber(),
            customer.getFullName(),
            request.operatorNo(),
            "Yetkili " + request.operatorNo() + " oda " + room.getRoomNumber()
                + " için " + customer.getFullName() + " check-in yaptı"
        );

        return new CheckInResponse(
            stay.getId(),
            customer.getId(),
            customer.getFullName(),
            room.getRoomNumber(),
            card.getCardNumber(),
            stay.getStatus().name()
        );
    }

    @Transactional
    public ChargeResponse addChargeByCard(AddChargeRequest request) {
        validateOperator(request.operatorNo(), request.password());

        RoomCard card = roomCardRepository.findByCardNumberAndActiveTrue(request.cardNumber())
            .orElseThrow(() -> notFound("Aktif oda kartı bulunamadı"));

        Stay stay = card.getStay();
        if (stay.getStatus() != StayStatus.ACTIVE) {
            throw badRequest("Bu konaklama aktif değil");
        }

        Charge charge = new Charge();
        charge.setStay(stay);
        charge.setServiceName(request.serviceName());
        charge.setDescription(request.description());
        charge.setAmount(money(request.amount()));
        charge.setCreatedByOperatorNo(request.operatorNo());
        charge = chargeRepository.save(charge);
        logAction(
            "CREATE",
            "CHARGE",
            charge.getId(),
            stay.getRoom().getRoomNumber(),
            stay.getCustomer().getFullName(),
            request.operatorNo(),
            "Yetkili " + request.operatorNo() + " oda " + stay.getRoom().getRoomNumber()
                + " için " + request.serviceName() + " harcaması ekledi: "
                + money(request.amount()) + " " + stay.getCurrency()
        );

        return toChargeResponse(charge);
    }

    @Transactional(readOnly = true)
    public StaySummaryResponse getStaySummary(Long stayId) {
        Stay stay = stayRepository.findById(stayId)
            .orElseThrow(() -> notFound("Konaklama bulunamadı"));

        return buildSummary(stay);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAuditLogs(String actionType) {
        List<AuditLog> logs = actionType == null || actionType.isBlank()
            ? auditLogRepository.findAllByOrderByCreatedAtDesc()
            : auditLogRepository.findByActionTypeOrderByCreatedAtDesc(actionType);

        return logs.stream()
            .map(log -> new AuditLogResponse(
                log.getId(),
                log.getActionType(),
                log.getTargetType(),
                log.getTargetId(),
                log.getRoomNumber(),
                log.getCustomerName(),
                log.getOperatorNo(),
                log.getMessage(),
                log.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public StaySummaryResponse updateStay(Long stayId, UpdateStayRequest request) {
        validateOperator(request.operatorNo(), request.password());

        Stay stay = stayRepository.findById(stayId)
            .orElseThrow(() -> notFound("Konaklama bulunamadı"));

        String before = staySnapshot(stay);
        Customer customer = stay.getCustomer();
        customer.setFullName(request.customerName());
        if (request.phone() != null) {
            customer.setPhone(request.phone());
        }

        if (request.roomNumber() != null && !request.roomNumber().isBlank()
            && !request.roomNumber().equals(stay.getRoom().getRoomNumber())) {
            changeStayRoom(stay, request.roomNumber());
        }

        syncInvoiceTotals(stay);
        logAction(
            "UPDATE",
            "STAY",
            stay.getId(),
            stay.getRoom().getRoomNumber(),
            stay.getCustomer().getFullName(),
            request.operatorNo(),
            "Yetkili " + request.operatorNo() + " konaklamayı değiştirdi: "
                + before + " -> " + staySnapshot(stay)
        );

        return buildSummary(stay);
    }

    @Transactional
    public ChargeResponse updateCharge(Long chargeId, UpdateChargeRequest request) {
        validateOperator(request.operatorNo(), request.password());

        Charge charge = chargeRepository.findById(chargeId)
            .orElseThrow(() -> notFound("Harcama kalemi bulunamadı"));

        String before = chargeSnapshot(charge);
        charge.setServiceName(request.serviceName());
        charge.setDescription(request.description());
        charge.setAmount(money(request.amount()));
        syncInvoiceTotals(charge.getStay());
        logAction(
            "UPDATE",
            "CHARGE",
            charge.getId(),
            charge.getStay().getRoom().getRoomNumber(),
            charge.getStay().getCustomer().getFullName(),
            request.operatorNo(),
            "Yetkili " + request.operatorNo() + " harcamayı değiştirdi: "
                + before + " -> " + chargeSnapshot(charge)
        );

        return toChargeResponse(charge);
    }

    @Transactional
    public void deleteCharge(Long chargeId, String operatorNo, String password) {
        validateOperator(operatorNo, password);

        Charge charge = chargeRepository.findById(chargeId)
            .orElseThrow(() -> notFound("Harcama kalemi bulunamadı"));
        Stay stay = charge.getStay();
        String deleted = chargeSnapshot(charge);

        chargeRepository.delete(charge);
        syncInvoiceTotals(stay);
        logAction(
            "DELETE",
            "CHARGE",
            chargeId,
            stay.getRoom().getRoomNumber(),
            stay.getCustomer().getFullName(),
            operatorNo,
            "Yetkili " + operatorNo + " harcamayı sildi: " + deleted
        );
    }

    @Transactional
    public CheckoutResponse checkout(Long stayId, CheckoutRequest request) {
        if (request == null) {
            throw badRequest("Checkout için yetkili bilgisi gerekli");
        }
        validateOperator(request.operatorNo(), request.password());

        Stay stay = stayRepository.findById(stayId)
            .orElseThrow(() -> notFound("Konaklama bulunamadı"));

        if (stay.getStatus() != StayStatus.ACTIVE) {
            throw badRequest("Bu konaklama zaten kapatılmış");
        }

        invoiceRepository.findByStayId(stayId).ifPresent(invoice -> {
            throw badRequest("Bu konaklama için fatura zaten oluşturulmuş");
        });

        stay.setCheckOut(LocalDateTime.now());
        stay.setCheckedOutByOperatorNo(request.operatorNo());
        StaySummaryResponse summary = buildSummary(stay);

        Invoice invoice = new Invoice();
        invoice.setStay(stay);
        invoice.setRoomAmount(summary.roomAmount());
        invoice.setServiceAmount(summary.serviceAmount());
        invoice.setTaxAmount(summary.taxAmount());
        invoice.setTotalAmount(summary.totalAmount());
        invoice = invoiceRepository.save(invoice);

        PaymentMethod method = request == null || request.paymentMethod() == null
            ? PaymentMethod.CARD
            : request.paymentMethod();
        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setAmount(invoice.getTotalAmount());
        payment.setMethod(method);
        paymentRepository.save(payment);

        stay.setStatus(StayStatus.CHECKED_OUT);
        stay.getRoom().setStatus(RoomStatus.CLEANING);
        deactivateCards(stayId);
        logAction(
            "CHECKOUT",
            "STAY",
            stay.getId(),
            stay.getRoom().getRoomNumber(),
            stay.getCustomer().getFullName(),
            request.operatorNo(),
            "Yetkili " + request.operatorNo() + " oda " + stay.getRoom().getRoomNumber()
                + " için checkout yaptı. Toplam: " + invoice.getTotalAmount() + " " + stay.getCurrency()
        );

        return new CheckoutResponse(
            invoice.getId(),
            stay.getId(),
            stay.getCustomer().getFullName(),
            stay.getRoom().getRoomNumber(),
            invoice.getRoomAmount(),
            invoice.getServiceAmount(),
            invoice.getTaxAmount(),
            invoice.getTotalAmount(),
            method.name(),
            invoice.getCreatedAt(),
            stay.getCurrency()
        );
    }

    @Transactional
    public RoomResponse markRoomAvailable(Long roomId) {
        Room room = roomRepository.findById(roomId)
            .orElseThrow(() -> notFound("Oda bulunamadı"));
        if (room.getStatus() != RoomStatus.CLEANING) {
            throw badRequest("Yalnızca temizlikteki oda müsait yapılabilir");
        }
        room.setStatus(RoomStatus.AVAILABLE);
        return new RoomResponse(room.getId(), room.getRoomNumber(), room.getDailyPrice(), room.getStatus().name(), "EUR");
    }

    private void changeStayRoom(Stay stay, String roomNumber) {
        Room oldRoom = stay.getRoom();
        Room newRoom = roomRepository.findByRoomNumber(roomNumber)
            .orElseThrow(() -> notFound("Yeni oda bulunamadı"));

        if (newRoom.getId().equals(oldRoom.getId())) {
            return;
        }

        if (stay.getStatus() == StayStatus.ACTIVE && newRoom.getStatus() != RoomStatus.AVAILABLE) {
            throw badRequest("Yeni oda şu anda müsait değil");
        }

        BigDecimal newRate = stay.getNightlyRate().multiply(newRoom.getDailyPrice())
            .divide(oldRoom.getDailyPrice(), 2, RoundingMode.HALF_UP);
        stay.setRoom(newRoom);
        stay.setNightlyRate(money(newRate));

        if (stay.getStatus() == StayStatus.ACTIVE) {
            oldRoom.setStatus(RoomStatus.AVAILABLE);
            newRoom.setStatus(RoomStatus.OCCUPIED);
            deactivateCards(stay.getId());

            RoomCard card = new RoomCard();
            card.setCardNumber(generateCardNumber(newRoom));
            card.setStay(stay);
            roomCardRepository.save(card);
        }
    }

    @Transactional
    public void deleteStay(Long stayId, String operatorNo, String password) {
        validateOperator(operatorNo, password);

        Stay stay = stayRepository.findById(stayId)
            .orElseThrow(() -> notFound("Konaklama bulunamadı"));
        String deleted = staySnapshot(stay);
        String roomNumber = stay.getRoom().getRoomNumber();
        String customerName = stay.getCustomer().getFullName();

        invoiceRepository.findByStayId(stayId).ifPresent(invoice -> {
            paymentRepository.deleteByInvoiceId(invoice.getId());
            invoiceRepository.delete(invoice);
        });

        chargeRepository.deleteByStayId(stayId);
        roomCardRepository.deleteByStayId(stayId);

        if (stay.getStatus() == StayStatus.ACTIVE) {
            stay.getRoom().setStatus(RoomStatus.AVAILABLE);
        }

        stayRepository.delete(stay);
        logAction(
            "DELETE",
            "STAY",
            stayId,
            roomNumber,
            customerName,
            operatorNo,
            "Yetkili " + operatorNo + " konaklamayı sildi: " + deleted
        );
    }

    private void syncInvoiceTotals(Stay stay) {
        invoiceRepository.findByStayId(stay.getId()).ifPresent(invoice -> {
            StaySummaryResponse summary = buildSummary(stay);
            invoice.setRoomAmount(summary.roomAmount());
            invoice.setServiceAmount(summary.serviceAmount());
            invoice.setTaxAmount(summary.taxAmount());
            invoice.setTotalAmount(summary.totalAmount());
        });
    }

    private String generateCardNumber(Room room) {
        String prefix = "CARD-" + room.getRoomNumber() + "-";
        int nextNumber = roomCardRepository.findByStay_Room_Id(room.getId()).stream()
            .map(RoomCard::getCardNumber)
            .filter(cardNumber -> cardNumber != null && cardNumber.startsWith(prefix))
            .map(cardNumber -> cardNumber.substring(prefix.length()))
            .map(this::parsePositiveInt)
            .flatMap(Optional::stream)
            .max(Comparator.naturalOrder())
            .orElse(0) + 1;

        String candidate = prefix + nextNumber;
        while (roomCardRepository.existsByCardNumber(candidate)) {
            nextNumber++;
            candidate = prefix + nextNumber;
        }

        return candidate;
    }

    private Optional<Integer> parsePositiveInt(String value) {
        try {
            int parsed = Integer.parseInt(value);
            return parsed > 0 ? Optional.of(parsed) : Optional.empty();
        } catch (NumberFormatException exception) {
            return Optional.empty();
        }
    }

    private StaySummaryResponse buildSummary(Stay stay) {
        List<ChargeResponse> charges = chargeRepository.findByStayIdOrderByCreatedAtAsc(stay.getId()).stream()
            .map(this::toChargeResponse)
            .toList();

        BigDecimal serviceAmount = money(charges.stream()
            .map(ChargeResponse::amount)
            .reduce(BigDecimal.ZERO, BigDecimal::add));
        int nights = calculateNights(stay);
        BigDecimal roomAmount = money(stay.getNightlyRate().multiply(BigDecimal.valueOf(nights)));
        BigDecimal subtotal = roomAmount.add(serviceAmount);
        BigDecimal taxAmount = money(subtotal.multiply(TAX_RATE));
        BigDecimal totalAmount = money(subtotal.add(taxAmount));
        BigDecimal paidAmount = stay.getStatus() == StayStatus.CHECKED_OUT
            ? money(invoiceRepository.findByStayId(stay.getId())
                .map(invoice -> paymentRepository.findByInvoiceId(invoice.getId()).stream()
                    .map(Payment::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add))
                .orElse(BigDecimal.ZERO))
            : null;
        String cardNumber = roomCardRepository.findFirstByStayIdAndActiveTrue(stay.getId())
            .or(() -> roomCardRepository.findFirstByStayIdOrderByIssuedAtDesc(stay.getId()))
            .map(RoomCard::getCardNumber)
            .orElse("-");

        return new StaySummaryResponse(
            stay.getId(),
            stay.getCustomer().getFullName(),
            stay.getCustomer().getPhone(),
            stay.getRoom().getRoomNumber(),
            cardNumber,
            operatorLabel(openedByOperatorNo(stay)),
            stay.getCheckIn(),
            nights,
            roomAmount,
            serviceAmount,
            taxAmount,
            totalAmount,
            charges,
            stay.getCurrency(),
            paidAmount,
            paidAmount == null ? null : money(totalAmount.subtract(paidAmount))
        );
    }

    private int calculateNights(Stay stay) {
        LocalDateTime end = stay.getCheckOut() == null ? LocalDateTime.now() : stay.getCheckOut();
        long days = ChronoUnit.DAYS.between(stay.getCheckIn().toLocalDate(), end.toLocalDate());
        int nights = (int) Math.max(1, days);
        if (days > 0 && !end.toLocalTime().isBefore(CHECKOUT_EXTRA_NIGHT_TIME)) {
            nights++;
        }
        return nights;
    }

    private void deactivateCards(Long stayId) {
        roomCardRepository.findByStayIdAndActiveTrue(stayId).forEach(card -> {
            card.setActive(false);
            card.setDeactivatedAt(LocalDateTime.now());
        });
    }

    private ChargeResponse toChargeResponse(Charge charge) {
        return new ChargeResponse(
            charge.getId(),
            charge.getServiceName(),
            charge.getDescription(),
            money(charge.getAmount()),
            charge.getCreatedAt()
        );
    }

    private void validateOperator(String operatorNo, String password) {
        operatorService.verify(operatorNo, password);
    }

    private String operatorLabel(String operatorNo) {
        return operatorNo == null || operatorNo.isBlank() ? "-" : operatorNo;
    }

    private String openedByOperatorNo(Stay stay) {
        if (stay.getOpenedByOperatorNo() != null && !stay.getOpenedByOperatorNo().isBlank()) {
            return stay.getOpenedByOperatorNo();
        }
        return auditLogRepository
            .findFirstByActionTypeAndTargetTypeAndTargetIdOrderByCreatedAtAsc("CREATE", "STAY", stay.getId())
            .map(AuditLog::getOperatorNo)
            .orElse(null);
    }

    private void logAction(
        String actionType,
        String targetType,
        Long targetId,
        String roomNumber,
        String customerName,
        String operatorNo,
        String message
    ) {
        AuditLog log = new AuditLog();
        log.setActionType(actionType);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setRoomNumber(roomNumber);
        log.setCustomerName(customerName);
        log.setOperatorNo(operatorNo);
        log.setMessage(message);
        auditLogRepository.save(log);
    }

    private String staySnapshot(Stay stay) {
        return "Oda " + stay.getRoom().getRoomNumber()
            + ", müşteri " + stay.getCustomer().getFullName()
            + ", telefon " + (stay.getCustomer().getPhone() == null ? "-" : stay.getCustomer().getPhone())
            + ", durum " + stay.getStatus().name();
    }

    private String chargeSnapshot(Charge charge) {
        return "Oda " + charge.getStay().getRoom().getRoomNumber()
            + ", " + charge.getServiceName()
            + ", tutar " + money(charge.getAmount()) + " " + charge.getStay().getCurrency()
            + (charge.getDescription() == null || charge.getDescription().isBlank()
                ? ""
                : ", açıklama " + charge.getDescription());
    }

    private BigDecimal money(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(2) : value.setScale(2, RoundingMode.HALF_UP);
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
