package com.translator.saas.repository;

import com.translator.saas.model.SavedTranslation;
import com.translator.saas.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedTranslationRepository extends JpaRepository<SavedTranslation, Long> {
    List<SavedTranslation> findByUserOrderBySavedAtDesc(User user);
    Optional<SavedTranslation> findByUserAndOriginalTextAndTargetLang(User user, String originalText, String targetLang);
    boolean existsByUserAndOriginalTextAndTargetLang(User user, String originalText, String targetLang);
    void deleteByUserAndOriginalTextAndTargetLang(User user, String originalText, String targetLang);
}
