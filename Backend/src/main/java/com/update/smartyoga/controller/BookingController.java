package com.update.smartyoga.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.update.smartyoga.entity.Booking;
import com.update.smartyoga.entity.Notification;
import com.update.smartyoga.entity.Users;
import com.update.smartyoga.entity.YogaClass;
import com.update.smartyoga.repository.BookingRepository;
import com.update.smartyoga.repository.NotificationRepository;
import com.update.smartyoga.repository.UsersRepository;
import com.update.smartyoga.repository.YogaClassRepository;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UsersRepository usersRepository;

    @Autowired
    private YogaClassRepository yogaClassRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    // ── USER: CONFIRM BOOKING ──
    @PostMapping
    public ResponseEntity<?> confirmBooking(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();

        Long userId  = Long.valueOf(request.get("userId").toString());
        Long classId = Long.valueOf(request.get("classId").toString());

        Optional<Users> userOpt  = usersRepository.findById(userId);
        Optional<YogaClass> classOpt = yogaClassRepository.findById(classId);

        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(404).body(response);
        }

        if (classOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Class not found");
            return ResponseEntity.status(404).body(response);
        }

        YogaClass yogaClass = classOpt.get();
        Users user = userOpt.get();

        // Check available spots
        if (yogaClass.getAvailableSpots() <= 0) {
            response.put("success", false);
            response.put("message", "No spots available — class is full");
            return ResponseEntity.status(400).body(response);
        }

        // Check already booked
        if (bookingRepository.existsByUserIdAndYogaClassId(userId, classId)) {
            response.put("success", false);
            response.put("message", "You have already booked this class");
            return ResponseEntity.status(400).body(response);
        }

        // Create booking
        Booking booking = new Booking();
        booking.setUser(user);
        booking.setYogaClass(yogaClass);
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        booking.setPricingType(Booking.PricingType.valueOf(yogaClass.getPricingType().name()));
        booking.setAmount(yogaClass.getFee());
        Booking saved = bookingRepository.save(booking);

        // Reduce available spots
        yogaClass.setAvailableSpots(yogaClass.getAvailableSpots() - 1);
        yogaClassRepository.save(yogaClass);

        // Send booking confirmation notification to user
        Notification n = new Notification();
        n.setTitle("Booking Confirmed!");
        n.setMessage("Your booking for " + yogaClass.getClassName()
                + " is confirmed. Reference: " + saved.getBookingReference());
        n.setNotificationType(Notification.NotificationType.BOOKING_CONFIRMED);
        n.setRecipientRole(Notification.RecipientRole.USER);
        n.setUser(user);
        n.setYogaClass(yogaClass);
        n.setBooking(saved);
        notificationRepository.save(n);

        // Send registration alert to super admin
        Notification adminAlert = new Notification();
        adminAlert.setTitle("New Booking");
        adminAlert.setMessage(user.getName() + " booked "
                + yogaClass.getClassName() + " in " + yogaClass.getDistrict());
        adminAlert.setNotificationType(Notification.NotificationType.BOOKING_CONFIRMED);
        adminAlert.setRecipientRole(Notification.RecipientRole.SUPER_ADMIN);
        notificationRepository.save(adminAlert);

        response.put("success", true);
        response.put("message", "Booking confirmed successfully");
        response.put("bookingReference", saved.getBookingReference());
        response.put("className", yogaClass.getClassName());
        response.put("amount", yogaClass.getFee());
        return ResponseEntity.ok(response);
    }

    // ── USER: VIEW OWN BOOKINGS ──
    @GetMapping("/my/{userId}")
    public ResponseEntity<?> getMyBookings(@PathVariable Long userId) {
        List<Booking> bookings = bookingRepository.findByUserId(userId);
        return ResponseEntity.ok(bookings);
    }

    // ── USER: CANCEL BOOKING ──
    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<Booking> bookingOpt = bookingRepository.findById(id);

        if (bookingOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "Booking not found");
            return ResponseEntity.status(404).body(response);
        }

        Booking booking = bookingOpt.get();
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        booking.setCancellationReason("Cancelled by user");
        bookingRepository.save(booking);

        // Restore available spot
        YogaClass yogaClass = booking.getYogaClass();
        yogaClass.setAvailableSpots(yogaClass.getAvailableSpots() + 1);
        yogaClassRepository.save(yogaClass);

        response.put("success", true);
        response.put("message", "Booking cancelled successfully");
        return ResponseEntity.ok(response);
    }

    // ── ADMIN: VIEW BOOKINGS FOR OWN CLASSES ──
    @GetMapping("/admin/{adminId}")
    public ResponseEntity<?> getAdminBookings(@PathVariable Long adminId) {
        List<Booking> bookings = bookingRepository.findByYogaClassStudioAdminId(adminId);
        return ResponseEntity.ok(bookings);
    }
}