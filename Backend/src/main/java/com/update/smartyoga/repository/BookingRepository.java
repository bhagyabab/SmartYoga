package com.update.smartyoga.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.update.smartyoga.entity.Booking;


@Repository
public interface BookingRepository extends JpaRepository<Booking, Long>{

	List<Booking> findByYogaClassStudioAdminId(Long adminId);

	List<Booking> findByUserId(Long userId);

	boolean existsByUserIdAndYogaClassId(Long userId, Long classId);

}
