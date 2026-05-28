package com.translator.saas.websocket;

import com.translator.saas.service.GeminiTranslationService;
import com.translator.saas.service.SpeechService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {
    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    @Autowired
    private SimpMessageSendingOperations messagingTemplate;

    @Autowired
    private GeminiTranslationService translationService;

    @Autowired
    private SpeechService speechService;

    @MessageMapping("/chat.sendMessage/{roomId}")
    public void sendMessage(@DestinationVariable String roomId, @Payload ChatMessage chatMessage) {
        if (chatMessage.getType() == ChatMessage.MessageType.CHAT) {
            try {
                // Perform real-time translation on the WebSocket thread asynchronously
                String translation = translationService.translate(
                        chatMessage.getContent(),
                        chatMessage.getSourceLang(),
                        chatMessage.getTargetLang(),
                        true // Enable multi-dialect regional slang handling by default in conversation modes
                );
                chatMessage.setTranslatedContent(translation);

                // Check if target TTS audio content is required
                String audioContent = speechService.textToSpeech(translation, chatMessage.getTargetLang());
                chatMessage.setAudioContentBase64(audioContent);
            } catch (Exception e) {
                logger.error("Error processing real-time websocket translation: {}", e.getMessage());
                chatMessage.setTranslatedContent("[Error translating] " + chatMessage.getContent());
            }
        }

        // Broadcast to the channel
        messagingTemplate.convertAndSend("/topic/room/" + roomId, chatMessage);
    }

    @MessageMapping("/chat.addUser/{roomId}")
    public void addUser(@DestinationVariable String roomId, @Payload ChatMessage chatMessage,
                        SimpMessageHeaderAccessor headerAccessor) {
        // Star user session in WebSocket attributes
        if (headerAccessor.getSessionAttributes() != null) {
            headerAccessor.getSessionAttributes().put("username", chatMessage.getSender());
            headerAccessor.getSessionAttributes().put("roomId", roomId);
        }

        messagingTemplate.convertAndSend("/topic/room/" + roomId, chatMessage);
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ChatMessage {
        public enum MessageType {
            CHAT, JOIN, LEAVE, TYPING
        }

        private MessageType type;
        private String content;
        private String translatedContent;
        private String sender;
        private String sourceLang;
        private String targetLang;
        private String audioContentBase64;
        private String timestamp;
    }
}
