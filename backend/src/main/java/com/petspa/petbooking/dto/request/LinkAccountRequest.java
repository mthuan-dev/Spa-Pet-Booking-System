package com.petspa.petbooking.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class LinkAccountRequest {
    @NotBlank
    @Size(max = 128)
    String code;
    @NotBlank
    @Size(min = 43, max = 43)
    String verifier;
    @NotBlank
    String password;
}
