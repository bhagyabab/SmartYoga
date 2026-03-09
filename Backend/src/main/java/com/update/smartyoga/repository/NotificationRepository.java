package com.update.smartyoga.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.update.smartyoga.entity.Notification;
import com.update.smartyoga.entity.Notification.RecipientRole;
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

	List<Notification> findByRecipientRoleOrderByCreatedAtDesc(RecipientRole superAdmin);

	List<Notification> findByStudioAdminIdOrderByCreatedAtDesc(Long adminId);

	List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

}
