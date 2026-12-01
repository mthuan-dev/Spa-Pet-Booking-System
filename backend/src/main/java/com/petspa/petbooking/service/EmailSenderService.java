package com.petspa.petbooking.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailSenderService {
    @Autowired
    private JavaMailSender mailSender;
    public void sendEmail(String to, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom("hangiahao2004@gmail.com");
        message.setTo(to);
        message.setSubject("Quên mật khẩu - Pet Spa");
        message.setText("Mã OTP của bạn là: " + otp);

        mailSender.send(message);
    }
}
