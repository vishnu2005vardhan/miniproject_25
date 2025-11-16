package com.example.smartpark.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentRequest {
    private String upiId;
    private String slotId;
    private String location;
    private double amount;
    private String paymentMethod; // "wallet", "phonepe", "gpay", "paytm"
}
