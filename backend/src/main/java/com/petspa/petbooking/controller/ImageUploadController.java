package com.petspa.petbooking.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;
import com.petspa.petbooking.service.StorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import java.time.Duration;

@RestController
public class ImageUploadController {
    private final StorageService storageService;

    public ImageUploadController(StorageService storageService) {
        this.storageService = storageService;
    }

    @PostMapping("/api/service-images")
    public Map<String, String> uploadServiceImage(@RequestParam("file") MultipartFile file) {
        return Map.of("hinhanh", storageService.storeImage(file, "services"));
    }

    @PostMapping("/api/pet-images")
    public Map<String, String> uploadPetImage(@RequestParam("file") MultipartFile file) {
        return Map.of("hinhAnh", storageService.storeImage(file, "pets"));
    }

    @GetMapping("/uploads/{folder}/{name}")
    public ResponseEntity<Resource> image(@PathVariable String folder, @PathVariable String name) {
        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(name).orElse(MediaType.APPLICATION_OCTET_STREAM))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)))
                .body(storageService.loadImage(folder, name));
    }
}
