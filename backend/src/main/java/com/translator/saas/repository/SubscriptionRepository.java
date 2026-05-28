package com.translator.saas.repository;

import com.translator.saas.model.Subscription;
import com.translator.saas.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    Optional<Subscription> findByUser(User user);
    Optional<Subscription> findByUserAndIsActive(User user, boolean isActive);
}
