package com.example.smartpark.service;

import com.example.smartpark.dto.PaymentRequest;
import com.example.smartpark.dto.PaymentResponse;
import com.example.smartpark.entity.Payment;
import com.example.smartpark.repository.PaymentRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Transactional
    public PaymentResponse initiateUPIPayment(PaymentRequest request) {
        try {
            log.info("Initiating UPI payment for UPI ID: {}, Amount: {}", request.getUpiId(), request.getAmount());

            // Generate unique transaction ID
            String transactionId = "TXN_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

            // Create payment record
            Payment payment = new Payment();
            payment.setTransactionId(transactionId);
            payment.setUpiId(request.getUpiId());
            payment.setSlotId(request.getSlotId());
            payment.setLocation(request.getLocation());
            payment.setAmount(request.getAmount());
            payment.setPaymentMethod(request.getPaymentMethod());
            payment.setStatus("pending");

            Payment savedPayment = paymentRepository.save(payment);

            // Initialize Razorpay client
            RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            // Create order
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int)(request.getAmount() * 100)); // Amount in paisa
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", transactionId);
            orderRequest.put("payment_capture", 1);

            com.razorpay.Order order = razorpay.orders.create(orderRequest);
            String orderId = order.get("id");

            // Update payment with order ID
            savedPayment.setRazorpayOrderId(orderId);
            paymentRepository.save(savedPayment);

            // For UPI Collect Request, we need to create a payment link or use UPI deep link
            // Since direct UPI collect from backend is not supported, we'll simulate the flow
            // In production, you'd redirect to UPI app or use payment links

            JSONObject upiRequest = new JSONObject();
            upiRequest.put("amount", (int)(request.getAmount() * 100));
            upiRequest.put("currency", "INR");
            upiRequest.put("email", "customer@example.com"); // You'd get this from user profile
            upiRequest.put("contact", "9999999999"); // You'd get this from user profile
            upiRequest.put("order_id", orderId);
            upiRequest.put("method", "upi");
            upiRequest.put("vpa", request.getUpiId()); // Virtual Payment Address (UPI ID)

            // Create UPI payment intent
            com.razorpay.Payment upiPayment = razorpay.payments.create(upiRequest);

            log.info("UPI Payment initiated successfully. Transaction ID: {}, Order ID: {}", transactionId, orderId);

            return new PaymentResponse(
                true,
                "UPI payment request sent successfully. Please approve the payment in your UPI app.",
                transactionId,
                "pending",
                upiPayment.get("id"),
                orderId
            );

        } catch (RazorpayException e) {
            log.error("Razorpay error during UPI payment initiation: {}", e.getMessage());

            // Update payment status to failed
            Payment failedPayment = new Payment();
            failedPayment.setTransactionId("TXN_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            failedPayment.setUpiId(request.getUpiId());
            failedPayment.setSlotId(request.getSlotId());
            failedPayment.setLocation(request.getLocation());
            failedPayment.setAmount(request.getAmount());
            failedPayment.setPaymentMethod(request.getPaymentMethod());
            failedPayment.setStatus("failed");
            failedPayment.setFailureReason(e.getMessage());
            paymentRepository.save(failedPayment);

            return new PaymentResponse(
                false,
                "Failed to initiate UPI payment: " + e.getMessage(),
                null,
                "failed",
                null,
                null
            );
        } catch (Exception e) {
            log.error("Unexpected error during UPI payment initiation: {}", e.getMessage());
            return new PaymentResponse(
                false,
                "An unexpected error occurred: " + e.getMessage(),
                null,
                "failed",
                null,
                null
            );
        }
    }

    @Transactional
    public PaymentResponse processWalletPayment(PaymentRequest request) {
        try {
            log.info("Processing wallet payment for Amount: {}", request.getAmount());

            // Generate unique transaction ID
            String transactionId = "WALLET_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

            // Create payment record
            Payment payment = new Payment();
            payment.setTransactionId(transactionId);
            payment.setUpiId(request.getUpiId());
            payment.setSlotId(request.getSlotId());
            payment.setLocation(request.getLocation());
            payment.setAmount(request.getAmount());
            payment.setPaymentMethod("wallet");
            payment.setStatus("success"); // Assume wallet payment succeeds immediately

            Payment savedPayment = paymentRepository.save(payment);

            log.info("Wallet payment processed successfully. Transaction ID: {}", transactionId);

            return new PaymentResponse(
                true,
                "Wallet payment successful!",
                transactionId,
                "success",
                null,
                null
            );

        } catch (Exception e) {
            log.error("Error processing wallet payment: {}", e.getMessage());
            return new PaymentResponse(
                false,
                "Failed to process wallet payment: " + e.getMessage(),
                null,
                "failed",
                null,
                null
            );
        }
    }

    public PaymentResponse getPaymentStatus(String transactionId) {
        try {
            Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

            return new PaymentResponse(
                payment.getStatus().equals("success"),
                "Payment status retrieved",
                payment.getTransactionId(),
                payment.getStatus(),
                payment.getUpiTransactionId(),
                payment.getRazorpayOrderId()
            );
        } catch (Exception e) {
            log.error("Error retrieving payment status: {}", e.getMessage());
            return new PaymentResponse(
                false,
                "Failed to retrieve payment status: " + e.getMessage(),
                transactionId,
                "unknown",
                null,
                null
            );
        }
    }

    // Webhook handler for Razorpay payment confirmations
    @Transactional
    public void handlePaymentWebhook(JSONObject webhookData) {
        try {
            String event = webhookData.getString("event");
            JSONObject paymentEntity = webhookData.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");

            String razorpayOrderId = paymentEntity.getString("order_id");
            String status = paymentEntity.getString("status");
            String razorpayPaymentId = paymentEntity.getString("id");

            // Find payment by order ID
            Payment payment = paymentRepository.findAll().stream()
                .filter(p -> razorpayOrderId.equals(p.getRazorpayOrderId()))
                .findFirst()
                .orElse(null);

            if (payment != null) {
                payment.setStatus(status.equals("captured") ? "success" : "failed");
                payment.setUpiTransactionId(razorpayPaymentId);
                paymentRepository.save(payment);

                log.info("Payment webhook processed. Transaction ID: {}, Status: {}", payment.getTransactionId(), status);
            }

        } catch (Exception e) {
            log.error("Error processing payment webhook: {}", e.getMessage());
        }
    }
}
