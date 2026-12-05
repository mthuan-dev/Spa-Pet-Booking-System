package com.petspa.petbooking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
@org.springframework.scheduling.annotation.EnableScheduling
public class PetSpaApplication {
    public static void main(String[] args) {
        SpringApplication.run(PetSpaApplication.class, args);
    }
}
