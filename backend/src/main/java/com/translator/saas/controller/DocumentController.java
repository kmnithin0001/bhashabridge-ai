package com.translator.saas.controller;

import com.translator.saas.service.GeminiTranslationService;
import com.translator.saas.service.OcrService;
import com.translator.saas.service.PdfTranslationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/documents")
public class DocumentController {

    @Autowired
    private OcrService ocrService;

    @Autowired
    private PdfTranslationService pdfTranslationService;

    @Autowired
    private GeminiTranslationService geminiTranslationService;

    @PostMapping("/ocr")
    public ResponseEntity<?> translateOcrImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("sourceLang") String sourceLang,
            @RequestParam("targetLang") String targetLang) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Image file is required"));
        }

        // 1. Extract text from image via OCR
        String extractedText = ocrService.extractText(file, sourceLang);

        if (extractedText.trim().isEmpty()) {
            return ResponseEntity.ok(Map.of(
                    "extractedText", "",
                    "translatedText", "No text could be extracted from this image. Please ensure the text is clear and readable."
            ));
        }

        // 2. Translate extracted text
        String translatedText = geminiTranslationService.translate(extractedText, sourceLang, targetLang, false);

        return ResponseEntity.ok(Map.of(
                "extractedText", extractedText,
                "translatedText", translatedText
        ));
    }

    @PostMapping("/pdf")
    public ResponseEntity<?> translatePdfDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("sourceLang") String sourceLang,
            @RequestParam("targetLang") String targetLang) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "PDF file is required"));
        }

        String translatedContent = pdfTranslationService.translatePdf(file, sourceLang, targetLang);

        return ResponseEntity.ok(Map.of(
                "translatedText", translatedContent
        ));
    }

    @PostMapping("/download")
    public ResponseEntity<byte[]> downloadTranslatedFile(
            @RequestBody Map<String, String> payload) {
        
        String text = payload.getOrDefault("text", "No content");
        String filename = payload.getOrDefault("filename", "translated-doc.txt");

        byte[] textBytes = text.getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.TEXT_PLAIN)
                .body(textBytes);
    }
}
