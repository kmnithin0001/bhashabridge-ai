package com.translator.saas.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@Service
public class SpeechService {
    private static final Logger logger = LoggerFactory.getLogger(SpeechService.class);

    @Value("${whisper.api.key}")
    private String whisperApiKey;

    @Value("${whisper.api.url}")
    private String whisperApiUrl;

    @Value("${google.tts.api.key}")
    private String googleTtsApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Speech To Text using OpenAI Whisper API
     */
    public String transcribe(MultipartFile audioFile, String languageCode) {
        if (audioFile == null || audioFile.isEmpty()) {
            return "";
        }

        // Mock transcription if no API key is specified
        if ("mock-key-for-local-runs".equals(whisperApiKey) || whisperApiKey.isEmpty()) {
            logger.info("Using mock Whisper transcriber (mock key detected)");
            return getMockTranscription(languageCode);
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.setBearerAuth(whisperApiKey);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            
            // Wrap the audio file bytes in a resource with filename
            ByteArrayResource fileResource = new ByteArrayResource(audioFile.getBytes()) {
                @Override
                public String getFilename() {
                    return audioFile.getOriginalFilename() != null ? audioFile.getOriginalFilename() : "audio.webm";
                }
            };
            
            body.add("file", fileResource);
            body.add("model", "whisper-1");
            if (languageCode != null && !languageCode.isEmpty()) {
                body.add("language", languageCode.split("-")[0]); // e.g. "te" from "te-IN"
            }

            HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(whisperApiUrl, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                return root.path("text").asText().trim();
            } else {
                logger.error("Whisper transcription failed. Status: {}, Body: {}", response.getStatusCode(), response.getBody());
                return getMockTranscription(languageCode);
            }
        } catch (Exception e) {
            logger.error("Exception occurred during Whisper STT request: {}", e.getMessage());
            return getMockTranscription(languageCode);
        }
    }

    /**
     * Text To Speech using Google Text-to-Speech REST API
     */
    public String textToSpeech(String text, String languageCode) {
        if (text == null || text.trim().isEmpty()) {
            return "";
        }

        // Mock synthesis if no API key is specified
        if ("mock-key-for-local-runs".equals(googleTtsApiKey) || googleTtsApiKey.isEmpty()) {
            logger.info("Using Web Speech API fallback signal (mock key detected)");
            return ""; // Emits empty content indicating client-side Web Speech fallback is active
        }

        try {
            String url = "https://texttospeech.googleapis.com/v1/text:synthesize?key=" + googleTtsApiKey;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Construct synthesis request body
            Map<String, Object> input = new HashMap<>();
            input.put("text", text);

            Map<String, Object> voice = new HashMap<>();
            voice.put("languageCode", mapLanguageCode(languageCode));
            voice.put("ssmlGender", "NEUTRAL");

            Map<String, Object> audioConfig = new HashMap<>();
            audioConfig.put("audioEncoding", "MP3");

            Map<String, Object> body = new HashMap<>();
            body.put("input", input);
            body.put("voice", voice);
            body.put("audioConfig", audioConfig);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                return root.path("audioContent").asText(); // Returns base64 encoded MP3 string
            } else {
                logger.error("Google TTS failed. Status: {}, Body: {}", response.getStatusCode(), response.getBody());
                return ""; // Fallback signal
            }
        } catch (Exception e) {
            logger.error("Exception occurred during Google TTS request: {}", e.getMessage());
            return ""; // Fallback signal
        }
    }

    private String mapLanguageCode(String lang) {
        if (lang == null) return "en-IN";
        String clean = lang.toLowerCase();
        if (clean.contains("te")) return "te-IN";
        if (clean.contains("hi")) return "hi-IN";
        if (clean.contains("ta")) return "ta-IN";
        if (clean.contains("kn")) return "kn-IN";
        if (clean.contains("ml")) return "ml-IN";
        return "en-IN";
    }

    private String getMockTranscription(String languageCode) {
        if (languageCode == null) return "Namaste BhashaBridge";
        String clean = languageCode.toLowerCase();
        if (clean.contains("te")) return "నమస్కారం, మీరు ఎలా ఉన్నారు?";
        if (clean.contains("hi")) return "नमस्ते, आप कैसे हैं?";
        if (clean.contains("ta")) return "வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?";
        if (clean.contains("kn")) return "ನಮಸ್ಕಾರ, ನೀವು ಹೇಗಿದ್ದೀರಾ?";
        if (clean.contains("ml")) return "ഹലോ, സുഖമാണോ?";
        return "Hello, how are you?";
    }
}
