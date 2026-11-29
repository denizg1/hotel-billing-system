package com.example.hotelbilling.controller;

import com.example.hotelbilling.dto.AddChargeRequest;
import com.example.hotelbilling.dto.AuditLogResponse;
import com.example.hotelbilling.dto.ChargeResponse;
import com.example.hotelbilling.dto.CheckInRequest;
import com.example.hotelbilling.dto.CheckInResponse;
import com.example.hotelbilling.dto.CheckoutRequest;
import com.example.hotelbilling.dto.CheckoutResponse;
import com.example.hotelbilling.dto.CreateOperatorRequest;
import com.example.hotelbilling.dto.OperatorCredentials;
import com.example.hotelbilling.dto.PreviousStayResponse;
import com.example.hotelbilling.dto.RoomResponse;
import com.example.hotelbilling.dto.StayListResponse;
import com.example.hotelbilling.dto.StaySummaryResponse;
import com.example.hotelbilling.dto.UpdateChargeRequest;
import com.example.hotelbilling.dto.UpdateStayRequest;
import com.example.hotelbilling.service.HotelBillingService;
import com.example.hotelbilling.service.ExchangeRateService;
import com.example.hotelbilling.service.OperatorService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HotelBillingController {
    private final HotelBillingService hotelBillingService;
    private final ExchangeRateService exchangeRateService;
    private final OperatorService operatorService;

    public HotelBillingController(HotelBillingService hotelBillingService, ExchangeRateService exchangeRateService, OperatorService operatorService) {
        this.hotelBillingService = hotelBillingService;
        this.exchangeRateService = exchangeRateService;
        this.operatorService = operatorService;
    }

    @PostMapping("/operators/verify")
    public ResponseEntity<Void> verifyOperator(@Valid @RequestBody OperatorCredentials credentials) {
        operatorService.verify(credentials.operatorNo(), credentials.password());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/operators")
    public ResponseEntity<Void> createOperator(@Valid @RequestBody CreateOperatorRequest request) {
        operatorService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/exchange-rates/{currency}")
    public ExchangeRateService.RateQuote getExchangeRate(@PathVariable String currency) {
        return exchangeRateService.getRate(currency);
    }

    @GetMapping("/rooms")
    public List<RoomResponse> getRooms() {
        return hotelBillingService.getRooms();
    }

    @PostMapping("/rooms/{roomId}/available")
    public RoomResponse markRoomAvailable(@PathVariable Long roomId) {
        return hotelBillingService.markRoomAvailable(roomId);
    }

    @PostMapping("/check-in")
    public ResponseEntity<CheckInResponse> checkIn(@Valid @RequestBody CheckInRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hotelBillingService.checkIn(request));
    }

    @GetMapping("/stays/active")
    public List<StayListResponse> getActiveStays() {
        return hotelBillingService.getActiveStays();
    }

    @GetMapping("/stays/previous")
    public List<PreviousStayResponse> getPreviousStays() {
        return hotelBillingService.getPreviousStays();
    }

    @GetMapping("/stays/{stayId}/summary")
    public StaySummaryResponse getStaySummary(@PathVariable Long stayId) {
        return hotelBillingService.getStaySummary(stayId);
    }

    @GetMapping("/audit-logs")
    public List<AuditLogResponse> getAuditLogs(@RequestParam(required = false) String actionType) {
        return hotelBillingService.getAuditLogs(actionType);
    }

    @PatchMapping("/stays/{stayId}")
    public StaySummaryResponse updateStay(
        @PathVariable Long stayId,
        @Valid @RequestBody UpdateStayRequest request
    ) {
        return hotelBillingService.updateStay(stayId, request);
    }

    @DeleteMapping("/stays/{stayId}")
    public ResponseEntity<Void> deleteStay(
        @PathVariable Long stayId,
        @Valid @RequestBody OperatorCredentials credentials
    ) {
        hotelBillingService.deleteStay(stayId, credentials.operatorNo(), credentials.password());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/card-swipes/charge")
    public ResponseEntity<ChargeResponse> addChargeByCard(@Valid @RequestBody AddChargeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hotelBillingService.addChargeByCard(request));
    }

    @PatchMapping("/charges/{chargeId}")
    public ChargeResponse updateCharge(
        @PathVariable Long chargeId,
        @Valid @RequestBody UpdateChargeRequest request
    ) {
        return hotelBillingService.updateCharge(chargeId, request);
    }

    @DeleteMapping("/charges/{chargeId}")
    public ResponseEntity<Void> deleteCharge(
        @PathVariable Long chargeId,
        @Valid @RequestBody OperatorCredentials credentials
    ) {
        hotelBillingService.deleteCharge(chargeId, credentials.operatorNo(), credentials.password());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/stays/{stayId}/checkout")
    public CheckoutResponse checkout(@PathVariable Long stayId, @Valid @RequestBody CheckoutRequest request) {
        return hotelBillingService.checkout(stayId, request);
    }
}
