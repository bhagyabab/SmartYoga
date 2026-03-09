package com.update.smartyoga.controller;

import com.update.smartyoga.entity.Notification;
import com.update.smartyoga.entity.StudioAdmin;
import com.update.smartyoga.entity.YogaClass;
import com.update.smartyoga.repository.NotificationRepository;
import com.update.smartyoga.repository.StudioAdminRepository;
import com.update.smartyoga.repository.YogaClassRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@CrossOrigin(origins = "*")
public class YogaClassController {

    @Autowired
    private YogaClassRepository yogaClassRepository;

    @Autowired
    private StudioAdminRepository studioAdminRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    // ── ADMIN: CREATE CLASS ──
    @PostMapping("/api/admin/classes")
    public ResponseEntity<?> createClass(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();

        Long adminId = Long.valueOf(request.get("studioAdminId").toString());
        Optional<StudioAdmin> adminOpt = studioAdminRepository.findById(adminId);

        if (adminOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Studio Admin not found");
            return ResponseEntity.status(404).body(response);
        }

        StudioAdmin admin = adminOpt.get();
        YogaClass yogaClass = new YogaClass();

        yogaClass.setClassName(request.get("className").toString());

        // ── description null-safe ──
        Object desc = request.get("description");
        yogaClass.setDescription(desc != null && !desc.toString().isBlank()
                ? desc.toString() : "No description");

        yogaClass.setInstructorName(request.get("instructorName").toString());
        yogaClass.setDistrict(admin.getDistrict());
        yogaClass.setFee(Double.valueOf(request.get("fee").toString()));
        yogaClass.setTotalCapacity(Integer.valueOf(request.get("totalCapacity").toString()));
        yogaClass.setStudioAdmin(admin);
        yogaClass.setClassType(YogaClass.ClassType.valueOf(request.get("classType").toString()));
        yogaClass.setLevel(YogaClass.Level.valueOf(request.get("level").toString()));
        yogaClass.setPricingType(YogaClass.PricingType.valueOf(request.get("pricingType").toString()));

        // ── classDate / startTime / endTime ──
        if (request.containsKey("classDate") && request.get("classDate") != null
                && !request.get("classDate").toString().isBlank()) {
            yogaClass.setClassDate(LocalDate.parse(request.get("classDate").toString()));
        }

        if (request.containsKey("startTime") && request.get("startTime") != null
                && !request.get("startTime").toString().isBlank()) {
            yogaClass.setStartTime(LocalTime.parse(request.get("startTime").toString()));
        }

        if (request.containsKey("endTime") && request.get("endTime") != null
                && !request.get("endTime").toString().isBlank()) {
            yogaClass.setEndTime(LocalTime.parse(request.get("endTime").toString()));
        }

        YogaClass saved = yogaClassRepository.save(yogaClass);
        response.put("success", true);
        response.put("message", "Class created successfully");
        response.put("classId", saved.getId());
        return ResponseEntity.ok(response);
    }

    // ── ADMIN: UPDATE CLASS ──
    @PutMapping("/api/admin/classes/{id}")
    public ResponseEntity<?> updateClass(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();
        Optional<YogaClass> classOpt = yogaClassRepository.findById(id);

        if (classOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Class not found");
            return ResponseEntity.status(404).body(response);
        }

        YogaClass yogaClass = classOpt.get();

        if (request.containsKey("className") && request.get("className") != null)
            yogaClass.setClassName(request.get("className").toString());

        if (request.containsKey("description") && request.get("description") != null) {
            String d = request.get("description").toString();
            yogaClass.setDescription(d.isBlank() ? "No description" : d);
        }

        if (request.containsKey("fee") && request.get("fee") != null)
            yogaClass.setFee(Double.valueOf(request.get("fee").toString()));

        if (request.containsKey("totalCapacity") && request.get("totalCapacity") != null)
            yogaClass.setTotalCapacity(Integer.valueOf(request.get("totalCapacity").toString()));

        if (request.containsKey("classDate") && request.get("classDate") != null
                && !request.get("classDate").toString().isBlank())
            yogaClass.setClassDate(LocalDate.parse(request.get("classDate").toString()));

        if (request.containsKey("startTime") && request.get("startTime") != null
                && !request.get("startTime").toString().isBlank())
            yogaClass.setStartTime(LocalTime.parse(request.get("startTime").toString()));

        if (request.containsKey("endTime") && request.get("endTime") != null
                && !request.get("endTime").toString().isBlank())
            yogaClass.setEndTime(LocalTime.parse(request.get("endTime").toString()));

        yogaClassRepository.save(yogaClass);
        response.put("success", true);
        response.put("message", "Class updated successfully");
        return ResponseEntity.ok(response);
    }

    // ── ADMIN: DELETE CLASS ──
    @DeleteMapping("/api/admin/classes/{id}")
    public ResponseEntity<?> deleteClass(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        if (!yogaClassRepository.existsById(id)) {
            response.put("success", false);
            response.put("message", "Class not found");
            return ResponseEntity.status(404).body(response);
        }

        yogaClassRepository.deleteById(id);
        response.put("success", true);
        response.put("message", "Class deleted successfully");
        return ResponseEntity.ok(response);
    }

    // ── ADMIN: CANCEL CLASS ──
    @PutMapping("/api/admin/classes/{id}/cancel")
    public ResponseEntity<?> cancelClass(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {

        Map<String, Object> response = new HashMap<>();
        Optional<YogaClass> classOpt = yogaClassRepository.findById(id);

        if (classOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Class not found");
            return ResponseEntity.status(404).body(response);
        }

        YogaClass yogaClass = classOpt.get();
        yogaClass.setStatus(YogaClass.ClassStatus.CANCELLED);
        yogaClass.setCancellationReason(request.get("cancellationReason").toString());

        boolean isWeather = Boolean.parseBoolean(
                request.getOrDefault("weatherCancelled", "false").toString());
        yogaClass.setWeatherCancelled(isWeather);
        yogaClassRepository.save(yogaClass);

        // Notify all booked users
        if (yogaClass.getBookings() != null) {
            yogaClass.getBookings().forEach(booking -> {
                Notification n = new Notification();
                n.setTitle("Class Cancelled");
                n.setMessage("Your class " + yogaClass.getClassName()
                        + " has been cancelled. Reason: "
                        + yogaClass.getCancellationReason());
                n.setNotificationType(isWeather
                        ? Notification.NotificationType.WEATHER_CLASS_CANCELLED
                        : Notification.NotificationType.CLASS_CANCELLED);
                n.setRecipientRole(Notification.RecipientRole.USER);
                n.setUser(booking.getUser());
                n.setYogaClass(yogaClass);
                n.setIsWeatherAlert(isWeather);
                if (isWeather && request.containsKey("alertType")) {
                    n.setAlertType(Notification.AlertType
                            .valueOf(request.get("alertType").toString()));
                    n.setWeatherSeverity(Notification.WeatherSeverity
                            .valueOf(request.get("weatherSeverity").toString()));
                    n.setTemperature(request.containsKey("temperature")
                            && request.get("temperature") != null
                            ? Double.valueOf(request.get("temperature").toString()) : null);
                    n.setRainfallMm(request.containsKey("rainfallMm")
                            && request.get("rainfallMm") != null
                            ? Double.valueOf(request.get("rainfallMm").toString()) : null);
                    n.setWeatherDescription(request.containsKey("weatherDescription")
                            ? request.get("weatherDescription").toString() : null);
                    n.setDistrict(yogaClass.getDistrict());
                    n.setIsCancellationTrigger(true);
                }
                notificationRepository.save(n);
            });
        }

        response.put("success", true);
        response.put("message", "Class cancelled and users notified");
        return ResponseEntity.ok(response);
    }

    // ── PUBLIC: VIEW ALL CLASSES ──
    @GetMapping("/api/classes")
    public ResponseEntity<?> getAllClasses() {
        List<YogaClass> classes = yogaClassRepository
                .findByStatusOrderByClassDateAsc(YogaClass.ClassStatus.SCHEDULED);
        return ResponseEntity.ok(classes);
    }

    // ── PUBLIC: VIEW CLASS BY ID ──
    @GetMapping("/api/classes/{id}")
    public ResponseEntity<?> getClassById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<YogaClass> classOpt = yogaClassRepository.findById(id);

        if (classOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Class not found");
            return ResponseEntity.status(404).body(response);
        }

        return ResponseEntity.ok(classOpt.get());
    }

    // ── PUBLIC: VIEW CLASSES BY DISTRICT ──
    @GetMapping("/api/classes/district/{district}")
    public ResponseEntity<?> getClassesByDistrict(@PathVariable String district) {
        List<YogaClass> classes = yogaClassRepository
                .findByDistrictAndStatusOrderByClassDateAsc(
                        district, YogaClass.ClassStatus.SCHEDULED);
        return ResponseEntity.ok(classes);
    }

    // ── ADMIN: VIEW OWN CLASSES ──
    @GetMapping("/api/admin/classes/{adminId}")
    public ResponseEntity<?> getAdminClasses(@PathVariable Long adminId) {
        List<YogaClass> classes = yogaClassRepository.findByStudioAdminId(adminId);
        return ResponseEntity.ok(classes);
    }
}