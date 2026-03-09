package com.update.smartyoga.controller;

import com.update.smartyoga.entity.StudioAdmin;
import com.update.smartyoga.repository.StudioAdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class StudioAdminController {

    @Autowired
    private StudioAdminRepository studioAdminRepository;

    // ── VIEW PROFILE ──
    @GetMapping("/profile/{id}")
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<StudioAdmin> adminOpt = studioAdminRepository.findById(id);

        if (adminOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Admin not found");
            return ResponseEntity.status(404).body(response);
        }

        return ResponseEntity.ok(adminOpt.get());
    }

    // ── UPDATE PROFILE ──
    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateProfile(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Map<String, Object> response = new HashMap<>();
        Optional<StudioAdmin> adminOpt = studioAdminRepository.findById(id);

        if (adminOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Admin not found");
            return ResponseEntity.status(404).body(response);
        }

        StudioAdmin admin = adminOpt.get();

        if (request.containsKey("name"))
            admin.setName(request.get("name"));
        if (request.containsKey("phone"))
            admin.setPhone(request.get("phone"));
        if (request.containsKey("studioName"))
            admin.setStudioName(request.get("studioName"));
        if (request.containsKey("studioAddress"))
            admin.setStudioAddress(request.get("studioAddress"));

        studioAdminRepository.save(admin);
        response.put("success", true);
        response.put("message", "Profile updated successfully");
        return ResponseEntity.ok(response);
    }
}