package com.petspa.petbooking.util;

import java.nio.file.Files;
import java.nio.file.Path;

public final class UploadPaths {
    private UploadPaths() {}

    public static Path resolve(String configuredDirectory) {
        Path directory = Path.of(configuredDirectory);
        Path workingDirectory = Path.of("").toAbsolutePath().normalize();
        // The default storage stays at the project root when Maven runs in backend/.
        if ("uploads".equals(configuredDirectory)
                && workingDirectory.getFileName() != null
                && "backend".equals(workingDirectory.getFileName().toString())
                && Files.isRegularFile(workingDirectory.resolve("pom.xml"))) {
            return workingDirectory.getParent().resolve("uploads");
        }
        return directory.toAbsolutePath().normalize();
    }
}
