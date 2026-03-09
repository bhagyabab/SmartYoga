package com.update.smartyoga.controller;

import com.update.smartyoga.entity.StudioAdmin;
import com.update.smartyoga.entity.Users;
import com.update.smartyoga.repository.StudioAdminRepository;
import com.update.smartyoga.repository.UsersRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private StudioAdminRepository studioAdminRepository;

    @Autowired
    private UsersRepository usersRepository;

    // ── SUPER ADMIN LOGIN (hardcoded) ──
    @PostMapping("/superadmin/login")
    public ResponseEntity<?> superAdminLogin(@RequestBody Map<String, String> request) {
        String email    = request.get("email");
        String password = request.get("password");

        Map<String, Object> response = new HashMap<>();

        if ("super@gmail.com".equals(email) && "super123".equals(password)) {
            response.put("success", true);
            response.put("role", "SUPER_ADMIN");
            response.put("email", email);
            response.put("name", "Super Admin");
            response.put("message", "Super Admin login successful");
            return ResponseEntity.ok(response);
        }

        response.put("success", false);
        response.put("message", "Invalid super admin credentials");
        return ResponseEntity.status(401).body(response);
    }

    // ── STUDIO ADMIN REGISTER ──
    @PostMapping("/admin/register")
    public ResponseEntity<?> adminRegister(@RequestBody StudioAdmin studioAdmin) {
        Map<String, Object> response = new HashMap<>();

        if (studioAdminRepository.existsByEmail(studioAdmin.getEmail())) {
            response.put("success", false);
            response.put("message", "Email already registered");
            return ResponseEntity.status(400).body(response);
        }

        studioAdmin.setStatus(StudioAdmin.Status.ACTIVE);
        StudioAdmin saved = studioAdminRepository.save(studioAdmin);


        response.put("success", true);
        response.put("message", "Studio Admin registered successfully");
        response.put("id", saved.getId());
        response.put("name", saved.getName());
        response.put("email", saved.getEmail());
        response.put("district", saved.getDistrict());
        response.put("studioName", saved.getStudioName());
        return ResponseEntity.ok(response);
    }

    // ── STUDIO ADMIN LOGIN ──
    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> request) {
        String email    = request.get("email");
        String password = request.get("password");

        Map<String, Object> response = new HashMap<>();

        Optional<StudioAdmin> adminOpt = studioAdminRepository.findByEmail(email);

        if (adminOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email not found");
            return ResponseEntity.status(404).body(response);
        }

        StudioAdmin admin = adminOpt.get();

        // Plain password comparison — no encoder
        if (!password.equals(admin.getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid password");
            return ResponseEntity.status(401).body(response);
        }

        if (admin.getStatus() == StudioAdmin.Status.SUSPENDED) {
            response.put("success", false);
            response.put("message", "Your account has been suspended");
            return ResponseEntity.status(403).body(response);
        }

        response.put("success", true);
        response.put("role", "STUDIO_ADMIN");
        response.put("id", admin.getId());
        response.put("name", admin.getName());
        response.put("email", admin.getEmail());
        response.put("district", admin.getDistrict());
        response.put("studioName", admin.getStudioName());
        response.put("message", "Studio Admin login successful");
        return ResponseEntity.ok(response);
    }

    // ── USER REGISTER ──
    @PostMapping("/user/register")
    public ResponseEntity<?> userRegister(@RequestBody Users user) {
        Map<String, Object> response = new HashMap<>();

        if (usersRepository.existsByEmail(user.getEmail())) {
            response.put("success", false);
            response.put("message", "Email already registered");
            return ResponseEntity.status(400).body(response);
        }

        // Save plain password directly — no encoding
        user.setStatus(Users.Status.ACTIVE);
        Users saved = usersRepository.save(user);

        response.put("success", true);
        response.put("message", "User registered successfully");
        response.put("id", saved.getId());
        response.put("name", saved.getName());
        response.put("email", saved.getEmail());
        response.put("district", saved.getDistrict());
        return ResponseEntity.ok(response);
    }

    // ── USER LOGIN ──
    @PostMapping("/user/login")
    public ResponseEntity<?> userLogin(@RequestBody Map<String, String> request) {
        String email    = request.get("email");
        String password = request.get("password");

        Map<String, Object> response = new HashMap<>();

        Optional<Users> userOpt = usersRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email not found");
            return ResponseEntity.status(404).body(response);
        }

        Users user = userOpt.get();

        // Plain password comparison — no encoder
        if (!password.equals(user.getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid password");
            return ResponseEntity.status(401).body(response);
        }

        if (user.getStatus() == Users.Status.SUSPENDED) {
            response.put("success", false);
            response.put("message", "Your account has been suspended");
            return ResponseEntity.status(403).body(response);
        }

        response.put("success", true);
        response.put("role", "USER");
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("district", user.getDistrict());
        response.put("message", "User login successful");
        return ResponseEntity.ok(response);
    }
}