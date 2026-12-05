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
public class RegisterRequest {
    @Email
    @NotBlank
    String email;
    @NotBlank
    @Size(min = 8, max = 72)
    String password;
    @NotBlank
    @Size(max = 100)
    String fullname;

    String phone;
}

