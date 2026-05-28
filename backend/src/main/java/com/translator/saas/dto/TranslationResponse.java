package com.translator.saas.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TranslationResponse {
    private String originalText;
    private String translatedText;
    private String sourceLang;
    private String targetLang;
    private String audioContentBase64; // Option to return TTS playback inline for optimized response times
}
