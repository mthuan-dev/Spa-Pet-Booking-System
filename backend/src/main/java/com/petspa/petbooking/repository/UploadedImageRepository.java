package com.petspa.petbooking.repository;

import com.petspa.petbooking.entity.UploadedImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UploadedImageRepository extends JpaRepository<UploadedImage, String> {}
