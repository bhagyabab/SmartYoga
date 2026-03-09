package com.update.smartyoga.controller;

import com.update.smartyoga.entity.StudioAdmin;
import com.update.smartyoga.entity.Users;
import com.update.smartyoga.entity.Notification;
import com.update.smartyoga.repository.StudioAdminRepository;
import com.update.smartyoga.repository.UsersRepository;
import com.update.smartyoga.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/superadmin")
@CrossOrigin(origins = "*")
public class SuperAdminController {

    @Autowired
    private UsersRepository usersRepository;

    @Autowired
    private StudioAdminRepository studioAdminRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    // ── VIEW ALL USERS ──
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        List<Users> users = usersRepository.findAll();
        return ResponseEntity.ok(users);
    }

    // ── VIEW ALL STUDIO ADMINS ──
    @GetMapping("/admins")
    public ResponseEntity<?> getAllAdmins() {
        List<StudioAdmin> admins = studioAdminRepository.findAll();
        return ResponseEntity.ok(admins);
    }

    // ── ACTIVATE / SUSPEND USER ──
    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Map<String, Object> response = new HashMap<>();
        Optional<Users> userOpt = usersRepository.findById(id);

        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(404).body(response);
        }

        Users user = userOpt.get();
        String status = request.get("status");

        if ("ACTIVE".equals(status)) {
            user.setStatus(Users.Status.ACTIVE);
        } else if ("SUSPENDED".equals(status)) {
            user.setStatus(Users.Status.SUSPENDED);
        } else if ("INACTIVE".equals(status)) {
            user.setStatus(Users.Status.INACTIVE);
        }

        usersRepository.save(user);
        response.put("success", true);
        response.put("message", "User status updated to " + status);
        return ResponseEntity.ok(response);
    }

    // ── ACTIVATE / SUSPEND STUDIO ADMIN ──
    @PutMapping("/admins/{id}/status")
    public ResponseEntity<?> updateAdminStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Map<String, Object> response = new HashMap<>();
        Optional<StudioAdmin> adminOpt = studioAdminRepository.findById(id);

        if (adminOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Studio Admin not found");
            return ResponseEntity.status(404).body(response);
        }

        StudioAdmin admin = adminOpt.get();
        String status = request.get("status");

        if ("ACTIVE".equals(status)) {
            admin.setStatus(StudioAdmin.Status.ACTIVE);
        } else if ("SUSPENDED".equals(status)) {
            admin.setStatus(StudioAdmin.Status.SUSPENDED);
        } else if ("INACTIVE".equals(status)) {
            admin.setStatus(StudioAdmin.Status.INACTIVE);
        }

        studioAdminRepository.save(admin);
        response.put("success", true);
        response.put("message", "Admin status updated to " + status);
        return ResponseEntity.ok(response);
    }

    // ── VIEW ALL NOTIFICATIONS (registrations + weather alerts) ──
    @GetMapping("/notifications")
    public ResponseEntity<?> getAllNotifications() {
        List<Notification> notifications = notificationRepository
                .findByRecipientRoleOrderByCreatedAtDesc(
                        Notification.RecipientRole.SUPER_ADMIN);
        return ResponseEntity.ok(notifications);
    }

    // ── DELETE USER ──
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        if (!usersRepository.existsById(id)) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(404).body(response);
        }

        usersRepository.deleteById(id);
        response.put("success", true);
        response.put("message", "User deleted successfully");
        return ResponseEntity.ok(response);
    }

    // ── DELETE STUDIO ADMIN ──
    @DeleteMapping("/admins/{id}")
    public ResponseEntity<?> deleteAdmin(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        if (!studioAdminRepository.existsById(id)) {
            response.put("success", false);
            response.put("message", "Studio Admin not found");
            return ResponseEntity.status(404).body(response);
        }

        studioAdminRepository.deleteById(id);
        response.put("success", true);
        response.put("message", "Studio Admin deleted successfully");
        return ResponseEntity.ok(response);
    }
}