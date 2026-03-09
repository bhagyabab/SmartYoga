package com.update.smartyoga.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;


@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_reference", unique = true)
    private String bookingReference;
    // Auto-generated "YF-timestamp" — shown to user as confirmation

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status = BookingStatus.CONFIRMED;

    @Enumerated(EnumType.STRING)
    @Column(name = "pricing_type", nullable = false)
    private PricingType pricingType;
    // PER_CLASS / WEEKLY / MONTHLY — set by admin when creating class

    @Column(nullable = false)
    private Double amount;
    // Just displayed to user — no real payment collected

    @Column(name = "cancellation_reason")
    private String cancellationReason;
    // Filled if admin cancels class due to weather or any reason

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "booked_at", updatable = false)
    private LocalDateTime bookedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Many bookings belong to one user
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private Users user;

    // Many bookings belong to one yoga class
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "yoga_class_id", nullable = false)
    private YogaClass yogaClass;

    public enum BookingStatus {
        CONFIRMED,   // User clicked confirm → instantly booked
        CANCELLED,   // Admin cancelled class
        WAITLISTED,  // Class full → user on waitlist
        ATTENDED,    // User attended class
        NO_SHOW      // User did not show up
    }

    public enum PricingType {
        PER_CLASS,
        WEEKLY,
        MONTHLY
    }

    @PrePersist
    protected void onCreate() {
        bookedAt  = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        bookingReference = "YF-" + System.currentTimeMillis();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        if (status == BookingStatus.CANCELLED && cancelledAt == null) {
            cancelledAt = LocalDateTime.now();
        }
    }

    // ── Getters & Setters ──
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public PricingType getPricingType() { return pricingType; }
    public void setPricingType(PricingType pricingType) { this.pricingType = pricingType; }

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public LocalDateTime getBookedAt() { return bookedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public Users getUser() { return user; }
    public void setUser(Users user) { this.user = user; }

    public YogaClass getYogaClass() { return yogaClass; }
    public void setYogaClass(YogaClass yogaClass) { this.yogaClass = yogaClass; }
}