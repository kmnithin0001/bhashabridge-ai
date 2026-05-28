package com.translator.saas.controller;

import com.translator.saas.config.UserDetailsImpl;
import com.translator.saas.dto.TranslationRequest;
import com.translator.saas.dto.TranslationResponse;
import com.translator.saas.model.SavedTranslation;
import com.translator.saas.model.Translation;
import com.translator.saas.model.User;
import com.translator.saas.repository.SavedTranslationRepository;
import com.translator.saas.repository.TranslationRepository;
import com.translator.saas.repository.UserRepository;
import com.translator.saas.service.GeminiTranslationService;
import com.translator.saas.service.SpeechService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/translate")
public class TranslationController {

    @Autowired
    private GeminiTranslationService translationService;

    @Autowired
    private SpeechService speechService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TranslationRepository translationRepository;

    @Autowired
    private SavedTranslationRepository savedTranslationRepository;

    @PostMapping
    public ResponseEntity<?> translateText(@RequestBody TranslationRequest request, Authentication authentication) {
        User user = null;
        if (authentication != null && authentication.isAuthenticated() && !(authentication.getPrincipal() instanceof String)) {
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            user = userRepository.findById(userDetails.getId()).orElse(null);
        }

        if (user != null) {
            if (user.getApiCallsUsed() >= user.getApiCallsLimit() && "FREE".equals(user.getSubscriptionType())) {
                return ResponseEntity.status(HttpStatus.PAYMENT_REQUIRED)
                        .body(Map.of("message", "Daily translation limit reached! Please upgrade to Pro or Business plan."));
            }
        }

        // Determine active dialect formatting
        String activeDialect = request.getDialect();
        if (activeDialect == null || activeDialect.trim().isEmpty()) {
            activeDialect = request.isHinglishSupport() ? "HINGLISH" : "STANDARD";
        }

        // Perform translation via Gemini with dialect configurations
        String translatedText = translationService.translate(
                request.getText(),
                request.getSourceLang(),
                request.getTargetLang(),
                activeDialect
        );

        String audioBase64 = "";
        try {
            audioBase64 = speechService.textToSpeech(translatedText, request.getTargetLang());
        } catch (Exception e) {
            // Log warning
        }

        Translation translation = Translation.builder()
                .user(user)
                .sourceLang(request.getSourceLang())
                .targetLang(request.getTargetLang())
                .originalText(request.getText())
                .translatedText(translatedText)
                .isVoice(false)
                .isSaved(false)
                .build();

        translationRepository.save(translation);

        if (user != null) {
            user.setApiCallsUsed(user.getApiCallsUsed() + 1);
            userRepository.save(user);
        }

        return ResponseEntity.ok(TranslationResponse.builder()
                .originalText(request.getText())
                .translatedText(translatedText)
                .sourceLang(request.getSourceLang())
                .targetLang(request.getTargetLang())
                .audioContentBase64(audioBase64)
                .build());
    }

    @PostMapping("/guest")
    public ResponseEntity<?> translateTextGuest(@RequestBody TranslationRequest request) {
        String activeDialect = request.getDialect();
        if (activeDialect == null || activeDialect.trim().isEmpty()) {
            activeDialect = request.isHinglishSupport() ? "HINGLISH" : "STANDARD";
        }

        String translatedText = translationService.translate(
                request.getText(),
                request.getSourceLang(),
                request.getTargetLang(),
                activeDialect
        );
        return ResponseEntity.ok(TranslationResponse.builder()
                .originalText(request.getText())
                .translatedText(translatedText)
                .sourceLang(request.getSourceLang())
                .targetLang(request.getTargetLang())
                .build());
    }

    @GetMapping("/history")
    public ResponseEntity<?> getTranslationHistory(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        List<Translation> list = translationRepository.findByUserOrderByCreatedAtDesc(user);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveTranslationBookmark(@RequestBody Map<String, String> payload, Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        String original = payload.get("originalText");
        String translated = payload.get("translatedText");
        String source = payload.get("sourceLang");
        String target = payload.get("targetLang");

        if (savedTranslationRepository.existsByUserAndOriginalTextAndTargetLang(user, original, target)) {
            return ResponseEntity.ok(Map.of("message", "Already saved!"));
        }

        SavedTranslation saved = SavedTranslation.builder()
                .user(user)
                .sourceLang(source)
                .targetLang(target)
                .originalText(original)
                .translatedText(translated)
                .build();

        savedTranslationRepository.save(saved);
        return ResponseEntity.ok(Map.of("message", "Saved successfully!", "id", saved.getId()));
    }

    @GetMapping("/saved")
    public ResponseEntity<?> getSavedTranslations(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        List<SavedTranslation> list = savedTranslationRepository.findByUserOrderBySavedAtDesc(user);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/unsave")
    @Transactional
    public ResponseEntity<?> deleteTranslationBookmark(@RequestBody Map<String, String> payload, Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId()).orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        String original = payload.get("originalText");
        String target = payload.get("targetLang");

        savedTranslationRepository.deleteByUserAndOriginalTextAndTargetLang(user, original, target);
        return ResponseEntity.ok(Map.of("message", "Unsaved successfully!"));
    }
}
