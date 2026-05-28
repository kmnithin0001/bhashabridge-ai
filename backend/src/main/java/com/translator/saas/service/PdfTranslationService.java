package com.translator.saas.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class PdfTranslationService {
    private static final Logger logger = LoggerFactory.getLogger(PdfTranslationService.class);

    @Autowired
    private GeminiTranslationService geminiTranslationService;

    public String translatePdf(MultipartFile pdfFile, String sourceLang, String targetLang) {
        if (pdfFile == null || pdfFile.isEmpty()) {
            return "";
        }

        try {
            // Load and strip PDF text using Apache PDFBox Loader (compatible with 3.x)
            byte[] fileBytes = pdfFile.getBytes();
            String rawText = extractTextFromPdfBytes(fileBytes);

            if (rawText.trim().isEmpty()) {
                return "Warning: We could not extract any text from this PDF file. It might be scanned or image-only.";
            }

            // Standardize rawText size to prevent blowing up Gemini token limits on huge PDFs
            String truncatedText = rawText;
            if (rawText.length() > 5000) {
                truncatedText = rawText.substring(0, 5000) + "\n\n[Content truncated due to size limits in translation sandbox]";
            }

            // Translate the extracted text using our specialized regional prompts
            return geminiTranslationService.translate(truncatedText, sourceLang, targetLang, false);
        } catch (Exception e) {
            logger.error("Error processing PDF translation: {}", e.getMessage());
            return "Failed to parse and translate PDF: " + e.getMessage() + "\n\nEnsure this is a digital text PDF.";
        }
    }

    private String extractTextFromPdfBytes(byte[] fileBytes) throws IOException {
        try (PDDocument document = Loader.loadPDF(fileBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }
}
