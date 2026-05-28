package com.translator.saas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TranslationRequest {
    private String text;
    private String sourceLang;
    private String targetLang;
    private boolean hinglishSupport; 
    private String dialect; // "STANDARD", "TELANGANA", "RAYALASEEMA", "HINGLISH", "TENGLISH"
}
