package com.petspa.petbooking.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import org.springframework.core.io.Resource;
import com.petspa.petbooking.service.StorageService;

@RestController
@RequestMapping("/api/booking-data/pet-images")
public class PetImageController {
    private final StorageService storage;

    public PetImageController(StorageService storage) {
        this.storage = storage;
    }
    @PostMapping
    public Map<String,String> upload(@RequestBody Map<String,String> request) {
        String image=request.getOrDefault("image", "");
        int comma=image.indexOf(',');
        if(!image.startsWith("data:image/") || comma<0 || image.length()>2800000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Ảnh không hợp lệ hoặc vượt quá 2 MB.");
        byte[] bytes;
        try { bytes=Base64.getDecoder().decode(image.substring(comma+1)); }
        catch(IllegalArgumentException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Ảnh không hợp lệ."); }
        return Map.of("url",storage.storeImage(bytes, "pets"));
    }
    @GetMapping("/{name}")
    public ResponseEntity<Resource> get(@PathVariable String name) {
        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(name).orElse(MediaType.APPLICATION_OCTET_STREAM))
                .body(storage.loadImage("pets", name));
    }
}
