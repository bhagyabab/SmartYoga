package com.update.smartyoga.controller;

import com.update.smartyoga.entity.Users;
import com.update.smartyoga.repository.UsersRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UsersRepository usersRepository;

    // ── VIEW PROFILE ──
    @GetMapping("/profile/{id}")
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<Users> userOpt = usersRepository.findById(id);

        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(404).body(response);
        }

        return ResponseEntity.ok(userOpt.get());
    }

    // ── UPDATE PROFILE ──
    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateProfile(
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

        if (request.containsKey("name"))
            user.setName(request.get("name"));
        if (request.containsKey("phone"))
            user.setPhone(request.get("phone"));

        usersRepository.save(user);
        response.put("success", true);
        response.put("message", "Profile updated successfully");
        return ResponseEntity.ok(response);
    }
}