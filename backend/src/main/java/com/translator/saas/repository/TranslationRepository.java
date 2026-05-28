package com.translator.saas.repository;

import com.translator.saas.model.Translation;
import com.translator.saas.model.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TranslationRepository extends JpaRepository<Translation, Long> {
    List<Translation> findByUserOrderByCreatedAtDesc(User user);
    List<Translation> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
}
