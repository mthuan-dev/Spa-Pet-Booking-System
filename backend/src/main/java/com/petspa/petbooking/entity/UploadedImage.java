package com.petspa.petbooking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "uploaded_image")
public class UploadedImage {
    @Id
    @Column(name = "image_path", length = 255)
    private String path;

    @Lob
    @Column(name = "image_data", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] data;

    protected UploadedImage() {}

    public UploadedImage(String path, byte[] data) {
        this.path = path;
        this.data = data;
    }

    public byte[] getData() {
        return data;
    }
}
