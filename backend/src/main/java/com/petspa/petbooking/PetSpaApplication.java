package com.petspa.petbooking;

import com.petspa.petbooking.service.EmailSenderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
public class PetSpaApplication {
    public static void main(String[] args) {
        SpringApplication.run(PetSpaApplication.class, args);
    }
}
