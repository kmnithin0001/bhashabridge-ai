package com.translator.saas.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiTranslationService {
    private static final Logger logger = LoggerFactory.getLogger(GeminiTranslationService.class);

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String translate(String text, String sourceLang, String targetLang, String dialect) {
        if (text == null || text.trim().isEmpty()) {
            return "";
        }

        if (sourceLang.equalsIgnoreCase(targetLang)) {
            return text;
        }

        if ("mock-key-for-local-runs".equals(geminiApiKey) || geminiApiKey.isEmpty()) {
            logger.info("Using mock translator fallback (mock key detected)");
            return getLocalMockTranslation(text, targetLang, dialect);
        }

        try {
            String url = geminiApiUrl + "?key=" + geminiApiKey;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            String prompt = constructPrompt(text, sourceLang, targetLang, dialect);

            Map<String, Object> part = new HashMap<>();
            part.put("text", prompt);

            Map<String, Object> content = new HashMap<>();
            content.put("parts", List.of(part));

            Map<String, Object> body = new HashMap<>();
            body.put("contents", List.of(content));

            Map<String, Object> safetySetting = new HashMap<>();
            safetySetting.put("category", "HARM_CATEGORY_HARASSMENT");
            safetySetting.put("threshold", "BLOCK_NONE");
            body.put("safetySettings", List.of(safetySetting));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode rootNode = objectMapper.readTree(response.getBody());
                JsonNode textNode = rootNode.path("candidates").get(0)
                        .path("content").path("parts").get(0).path("text");
                
                return textNode.asText().trim();
            } else {
                logger.error("Gemini API error. Status: {}, Body: {}", response.getStatusCode(), response.getBody());
                return getLocalMockTranslation(text, targetLang, dialect);
            }
        } catch (Exception e) {
            logger.error("Exception occurred during Gemini API translation request: {}", e.getMessage());
            return getLocalMockTranslation(text, targetLang, dialect);
        }
    }

    private String constructPrompt(String text, String source, String target, String dialect) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are BhashaBridge AI, a professional translation engine specializing in Indian regional languages.\n");
        sb.append("Translate the following input text accurately from ").append(source).append(" to ").append(target).append(".\n");
        
        String cleanDialect = dialect != null ? dialect.toUpperCase() : "STANDARD";
        
        if ("TELANGANA".equals(cleanDialect)) {
            sb.append("Optimize the translation for authentic Telangana Telugu dialect. ");
            sb.append("Use signature words like 'pora', 'ettunnav', 'sollu', 'nalla', 'baap', 'katha' and spoken Hyderabadi elements naturally where suitable. ");
            sb.append("Make it sound natural and colloquial, reflecting authentic Telangana slang.\n");
        } else if ("RAYALASEEMA".equals(cleanDialect)) {
            sb.append("Optimize the translation for Rayalaseema Telugu dialect. ");
            sb.append("Use signature Seema words like 'nayano', 'seera', 'yeda', 'abba', 'kondodu' and appropriate respectful forms specific to Rayalaseema conversation.\n");
        } else if ("HINGLISH".equals(cleanDialect) || "TENGLISH".equals(cleanDialect)) {
            sb.append("Optimize the translation for authentic mixed-slang dialogue (e.g. Hinglish / Tenglish / spoken Indian style). ");
            sb.append("Keep familiar English words in their Latin alphabet or standard transliterations if a local speaker would naturally use them. ");
            sb.append("Make it sound natural and colloquial, suitable for immediate verbal speech or WhatsApp chat.\n");
        } else {
            sb.append("Provide a grammatically correct, highly premium and natural translation preserving regional formal context.\n");
        }
        
        sb.append("CRITICAL INSTRUCTION: Return ONLY the raw translated text. Do not include any tags, notes, quote characters, explanation, or conversational introductory lines.\n\n");
        sb.append("Input Text to translate:\n");
        sb.append("\"\"\"\n").append(text).append("\n\"\"\"");
        
        return sb.toString();
    }

    private String getLocalMockTranslation(String text, String targetLang, String dialect) {
        String cleanTarget = targetLang.toLowerCase();
        String cleanDialect = dialect != null ? dialect.toLowerCase() : "standard";

        if (cleanTarget.contains("telugu")) {
            if ("telangana".equals(cleanDialect)) {
                return "[Telangana Telugu Dialect] భయ్యా! " + text + " ఎట్లున్నావు రా?";
            } else if ("rayalaseema".equals(cleanDialect)) {
                return "[Rayalaseema Telugu Dialect] నాయనో! " + text + " ఎక్కడున్నావయ్యా?";
            }
            return "[Telugu Trans] " + text + " (అనువాదం)";
        } else if (cleanTarget.contains("hindi")) {
            if ("hinglish".equals(cleanDialect)) {
                return "[Hinglish] " + text + ", kaise ho bhai?";
            }
            return "[Hindi Trans] " + text + " (अनुवाद)";
        }
        return "[English Trans] " + text;
    }
}
