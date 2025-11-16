package com.example.smartpark.repository;

import com.example.smartpark.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByTransactionId(String transactionId);
    List<Payment> findByUpiId(String upiId);
    List<Payment> findByStatus(String status);
    List<Payment> findBySlotId(String slotId);
}
