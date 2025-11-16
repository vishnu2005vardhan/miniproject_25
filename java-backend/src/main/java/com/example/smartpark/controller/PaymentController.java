package com.example.smartpark.controller;

import com.example.smartpark.dto.PaymentRequest;
import com.example.smartpark.dto.PaymentResponse;
import com.example.smartpark.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/upi")
    public ResponseEntity<PaymentResponse> initiateUPIPayment(@RequestBody PaymentRequest request) {
        try {
            log.info("Received UPI payment request for UPI ID: {}", request.getUpiId());

            PaymentResponse response = paymentService.initiateUPIPayment(request);

            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            log.error("Error processing UPI payment request: {}", e.getMessage());
            PaymentResponse errorResponse = new PaymentResponse(
                false,
                "Internal server error: " + e.getMessage(),
                null,
                "failed",
                null,
                null
            );
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @PostMapping("/wallet")
    public ResponseEntity<PaymentResponse> processWalletPayment(@RequestBody PaymentRequest request) {
        try {
            log.info("Received wallet payment request for amount: {}", request.getAmount());

            PaymentResponse response = paymentService.processWalletPayment(request);

            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            log.error("Error processing wallet payment request: {}", e.getMessage());
            PaymentResponse errorResponse = new PaymentResponse(
                false,
                "Internal server error: " + e.getMessage(),
                null,
                "failed",
                null,
                null
            );
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @GetMapping("/status/{transactionId}")
    public ResponseEntity<PaymentResponse> getPaymentStatus(@PathVariable String transactionId) {
        try {
            log.info("Checking payment status for transaction: {}", transactionId);

            PaymentResponse response = paymentService.getPaymentStatus(transactionId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error retrieving payment status: {}", e.getMessage());
            PaymentResponse errorResponse = new PaymentResponse(
                false,
                "Failed to retrieve payment status: " + e.getMessage(),
                transactionId,
                "unknown",
                null,
                null
            );
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handlePaymentWebhook(@RequestBody String payload) {
        try {
            log.info("Received payment webhook");

            JSONObject webhookData = new JSONObject(payload);
            paymentService.handlePaymentWebhook(webhookData);

            return ResponseEntity.ok("Webhook processed successfully");
        } catch (Exception e) {
            log.error("Error processing payment webhook: {}", e.getMessage());
            return ResponseEntity.internalServerError().body("Webhook processing failed");
        }
    }
}
