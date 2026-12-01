package com.petspa.petbooking.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class GoogleAuthenticationRequest {
    @Email
    @NotBlank
    String email;
    @NotBlank
    String fullname;

    String googleId;
    boolean email_verifed;
}
