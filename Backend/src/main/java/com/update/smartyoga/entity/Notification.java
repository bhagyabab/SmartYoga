package com.update.smartyoga.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── NOTIFICATION BASIC INFO ──

    @NotBlank(message = "Title is required")
    @Column(nullable = false)
    private String title;

    @NotBlank(message = "Message is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false)
    private NotificationType notificationType;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_role", nullable = false)
    private RecipientRole recipientRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private NotificationStatus status = NotificationStatus.UNREAD;

    @Column(name = "is_read", nullable = false)
    private Boolean isRead = false;

    @Column(name = "read_at")
    private LocalDateTime readAt;

    // ── WEATHER ALERT FIELDS ──
    // Only filled when notificationType is WEATHER_ALERT
    // or WEATHER_CLASS_CANCELLED — null for all other types

    @Column(name = "is_weather_alert", nullable = false)
    private Boolean isWeatherAlert = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_type")
    private AlertType alertType;

    @Enumerated(EnumType.STRING)
    @Column(name = "weather_severity")
    private WeatherSeverity weatherSeverity;

    @Column(name = "temperature")
    private Double temperature;

    @Column(name = "rainfall_mm")
    private Double rainfallMm;

    @Column(name = "humidity_percent")
    private Integer humidityPercent;

    @Column(name = "wind_speed_kmph")
    private Double windSpeedKmph;

    @Column(name = "weather_description")
    private String weatherDescription;

    @Column(name = "weather_source")
    private String weatherSource;

    @Column(name = "district")
    private String district;

    @Column(name = "weather_alert_time")
    private LocalDateTime weatherAlertTime;

    @Column(name = "is_cancellation_trigger", nullable = false)
    private Boolean isCancellationTrigger = false;

    // ── TIMESTAMP ──
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // ── RELATIONSHIPS ──

    // User who receives this notification
    // null if notification is for SUPER_ADMIN
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private Users user;

    // Admin who CREATED this notification/report
    // null if notification is auto-generated (booking etc.)
    // NOT @JsonIgnore — frontend uses studioAdmin.name
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "studio_admin_id")
    private StudioAdmin studioAdmin;

    // Which class this notification is about
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "yoga_class_id")
    private YogaClass yogaClass;

    // Which booking this notification is about
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id")
    private Booking booking;

    // ── ENUMS ──

    public enum NotificationType {
        // Super admin receives these
        USER_REGISTERED,          // new user signed up
        ADMIN_REGISTERED,         // new studio admin signed up
        WEATHER_ALERT,            // weather report in a district

        // Users receive these
        BOOKING_CONFIRMED,        // user booked a class
        BOOKING_CANCELLED,        // booking cancelled
        CLASS_CANCELLED,          // admin cancelled class
        WEATHER_CLASS_CANCELLED,  // class cancelled due to weather
        CLASS_RESCHEDULED,        // class time changed

        // Admin creates this manually → users see in notification
        ADMIN_REPORT              // custom report by admin
                                  // e.g. weather problem, studio closed etc.
    }

    public enum RecipientRole {
        USER,
        STUDIO_ADMIN,
        SUPER_ADMIN
    }

    public enum NotificationStatus {
        UNREAD,
        READ,
        ARCHIVED
    }

    public enum AlertType {
        HEAVY_RAIN,
        EXTREME_HEAT,
        THUNDERSTORM,
        FLOOD_WARNING,
        STRONG_WIND,
        GENERAL_WEATHER
    }

    public enum WeatherSeverity {
        LOW,
        MODERATE,
        HIGH,
        EXTREME
    }

    // ── LIFECYCLE ──

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (Boolean.TRUE.equals(isWeatherAlert) && weatherAlertTime == null) {
            weatherAlertTime = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        if (Boolean.TRUE.equals(isRead) && readAt == null) {
            readAt = LocalDateTime.now();
            status = NotificationStatus.READ;
        }
    }

    // ── Getters & Setters ──
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public NotificationType getNotificationType() { return notificationType; }
    public void setNotificationType(NotificationType notificationType) { this.notificationType = notificationType; }

    public RecipientRole getRecipientRole() { return recipientRole; }
    public void setRecipientRole(RecipientRole recipientRole) { this.recipientRole = recipientRole; }

    public NotificationStatus getStatus() { return status; }
    public void setStatus(NotificationStatus status) { this.status = status; }

    public Boolean getIsRead() { return isRead; }
    public void setIsRead(Boolean isRead) { this.isRead = isRead; }

    public LocalDateTime getReadAt() { return readAt; }
    public void setReadAt(LocalDateTime readAt) { this.readAt = readAt; }

    public Boolean getIsWeatherAlert() { return isWeatherAlert; }
    public void setIsWeatherAlert(Boolean isWeatherAlert) { this.isWeatherAlert = isWeatherAlert; }

    public AlertType getAlertType() { return alertType; }
    public void setAlertType(AlertType alertType) { this.alertType = alertType; }

    public WeatherSeverity getWeatherSeverity() { return weatherSeverity; }
    public void setWeatherSeverity(WeatherSeverity weatherSeverity) { this.weatherSeverity = weatherSeverity; }

    public Double getTemperature() { return temperature; }
    public void setTemperature(Double temperature) { this.temperature = temperature; }

    public Double getRainfallMm() { return rainfallMm; }
    public void setRainfallMm(Double rainfallMm) { this.rainfallMm = rainfallMm; }

    public Integer getHumidityPercent() { return humidityPercent; }
    public void setHumidityPercent(Integer humidityPercent) { this.humidityPercent = humidityPercent; }

    public Double getWindSpeedKmph() { return windSpeedKmph; }
    public void setWindSpeedKmph(Double windSpeedKmph) { this.windSpeedKmph = windSpeedKmph; }

    public String getWeatherDescription() { return weatherDescription; }
    public void setWeatherDescription(String weatherDescription) { this.weatherDescription = weatherDescription; }

    public String getWeatherSource() { return weatherSource; }
    public void setWeatherSource(String weatherSource) { this.weatherSource = weatherSource; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public LocalDateTime getWeatherAlertTime() { return weatherAlertTime; }
    public void setWeatherAlertTime(LocalDateTime weatherAlertTime) { this.weatherAlertTime = weatherAlertTime; }

    public Boolean getIsCancellationTrigger() { return isCancellationTrigger; }
    public void setIsCancellationTrigger(Boolean isCancellationTrigger) { this.isCancellationTrigger = isCancellationTrigger; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public Users getUser() { return user; }
    public void setUser(Users user) { this.user = user; }

    public StudioAdmin getStudioAdmin() { return studioAdmin; }
    public void setStudioAdmin(StudioAdmin studioAdmin) { this.studioAdmin = studioAdmin; }

    public YogaClass getYogaClass() { return yogaClass; }
    public void setYogaClass(YogaClass yogaClass) { this.yogaClass = yogaClass; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }
}