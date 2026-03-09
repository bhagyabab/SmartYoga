package com.update.smartyoga.controller;

import com.update.smartyoga.entity.Notification;
import com.update.smartyoga.entity.StudioAdmin;
import com.update.smartyoga.entity.Users;

import com.update.smartyoga.repository.NotificationRepository;
import com.update.smartyoga.repository.StudioAdminRepository;
import com.update.smartyoga.repository.UsersRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private StudioAdminRepository studioAdminRepository;

    @Autowired
    private UsersRepository usersRepository;


    // ── ADMIN: CREATE REPORT → users in district see it ──
    @PostMapping("/admin/report")
    public ResponseEntity<?> createReport(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();

        Long adminId = Long.valueOf(request.get("adminId").toString());
        Optional<StudioAdmin> adminOpt = studioAdminRepository.findById(adminId);

        if (adminOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Admin not found");
            return ResponseEntity.status(404).body(response);
        }

        StudioAdmin admin = adminOpt.get();
        String title   = request.get("title").toString();
        String message = request.get("message").toString();

        // Check if weather report
        boolean isWeather = Boolean.parseBoolean(
                request.getOrDefault("isWeatherAlert", "false").toString());

        // Find all users in same district as admin
        List<Users> districtUsers = usersRepository
                .findByDistrict(admin.getDistrict());

        // Create one notification per user in district
        districtUsers.forEach(user -> {
            Notification n = new Notification();
            n.setTitle(title);
            n.setMessage(message);
            n.setNotificationType(Notification.NotificationType.ADMIN_REPORT);
            n.setRecipientRole(Notification.RecipientRole.USER);
            n.setUser(user);
            n.setStudioAdmin(admin);
            n.setIsWeatherAlert(isWeather);
            n.setDistrict(admin.getDistrict());

            if (isWeather) {
                if (request.containsKey("alertType"))
                    n.setAlertType(Notification.AlertType
                            .valueOf(request.get("alertType").toString()));
                if (request.containsKey("weatherSeverity"))
                    n.setWeatherSeverity(Notification.WeatherSeverity
                            .valueOf(request.get("weatherSeverity").toString()));
                if (request.containsKey("temperature"))
                    n.setTemperature(Double.valueOf(
                            request.get("temperature").toString()));
                if (request.containsKey("rainfallMm"))
                    n.setRainfallMm(Double.valueOf(
                            request.get("rainfallMm").toString()));
                if (request.containsKey("weatherDescription"))
                    n.setWeatherDescription(
                            request.get("weatherDescription").toString());
                if (request.containsKey("weatherSource"))
                    n.setWeatherSource(
                            request.get("weatherSource").toString());
                n.setIsCancellationTrigger(false);
            }

            notificationRepository.save(n);
        });

        // Also send weather alert to super admin
        if (isWeather) {
            Notification superAlert = new Notification();
            superAlert.setTitle("Weather Alert — " + admin.getDistrict());
            superAlert.setMessage("Studio Admin " + admin.getName()
                    + " reported: " + message);
            superAlert.setNotificationType(Notification.NotificationType.WEATHER_ALERT);
            superAlert.setRecipientRole(Notification.RecipientRole.SUPER_ADMIN);
            superAlert.setIsWeatherAlert(true);
            superAlert.setDistrict(admin.getDistrict());
            superAlert.setStudioAdmin(admin);
            notificationRepository.save(superAlert);
        }

        response.put("success", true);
        response.put("message", "Report sent to " + districtUsers.size()
                + " users in " + admin.getDistrict());
        return ResponseEntity.ok(response);
    }

    // ── USER: VIEW OWN NOTIFICATIONS ──
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserNotifications(@PathVariable Long userId) {
        List<Notification> notifications = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(notifications);
    }

    // ── ADMIN: VIEW OWN NOTIFICATIONS ──
    @GetMapping("/admin/{adminId}")
    public ResponseEntity<?> getAdminNotifications(@PathVariable Long adminId) {
        List<Notification> notifications = notificationRepository
                .findByStudioAdminIdOrderByCreatedAtDesc(adminId);
        return ResponseEntity.ok(notifications);
    }

    // ── MARK NOTIFICATION AS READ ──
    @PutMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<Notification> notifOpt = notificationRepository.findById(id);

        if (notifOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Notification not found");
            return ResponseEntity.status(404).body(response);
        }

        Notification n = notifOpt.get();
        n.setIsRead(true);
        n.setStatus(Notification.NotificationStatus.READ);
        notificationRepository.save(n);

        response.put("success", true);
        response.put("message", "Notification marked as read");
        return ResponseEntity.ok(response);
    }

    // ── SUPER ADMIN: VIEW ALL NOTIFICATIONS ──
    @GetMapping("/superadmin")
    public ResponseEntity<?> getSuperAdminNotifications() {
        List<Notification> notifications = notificationRepository
                .findByRecipientRoleOrderByCreatedAtDesc(
                        Notification.RecipientRole.SUPER_ADMIN);
        return ResponseEntity.ok(notifications);
    }
}