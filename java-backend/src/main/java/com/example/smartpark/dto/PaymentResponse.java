package com.example.smartpark.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentResponse {
    private boolean success;
    private String message;
    private String transactionId;
    private String status; // "pending", "success", "failed"
    private String upiTransactionId;
    private String razorpayOrderId;
}
