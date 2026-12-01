package com.petspa.petbooking.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailSenderService {
    private final JavaMailSender mailSender;
    private final String sender;

    public EmailSenderService(
            JavaMailSender mailSender, @Value("${spring.mail.username}") String sender) {
        this.mailSender = mailSender;
        this.sender = sender;
    }
    public void sendEmail(String to, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(sender);
        message.setTo(to);
        message.setSubject("Quên mật khẩu - Pet Spa");
        message.setText("Mã OTP của bạn là: " + otp);

        mailSender.send(message);
    }
}
