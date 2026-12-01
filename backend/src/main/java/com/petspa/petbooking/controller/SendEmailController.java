package com.petspa.petbooking.controller;

import com.petspa.petbooking.service.EmailSenderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/email")
public class SendEmailController {

    @Autowired
    private EmailSenderService emailSenderService;
    @PostMapping("/test")
    public String sendTestEmail(){
        emailSenderService.sendEmail("ltvy1724@gmail.com","Test Email","Chào bạn mình đứng đây từ chiều");
        return "Email send successfully";

    }
}
