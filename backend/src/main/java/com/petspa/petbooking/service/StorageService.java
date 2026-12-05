package com.petspa.petbooking.service;

import com.petspa.petbooking.entity.UploadedImage;
import com.petspa.petbooking.repository.UploadedImageRepository;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.dao.DataAccessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import com.petspa.petbooking.util.UploadPaths;
import java.net.URI;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.logging.Level;
import java.util.logging.Logger;

@Service
public class StorageService {
    private static final Logger LOGGER = Logger.getLogger(StorageService.class.getName());
    private static final long MAX_IMAGE_BYTES = 2 * 1024 * 1024;
    private static final Set<String> ALLOWED_FOLDERS = Set.of("pets", "services");

    private final String uploadDir;
    private final UploadedImageRepository images;

    public StorageService(@Value("${app.upload-dir:uploads}") String uploadDir, UploadedImageRepository images) {
        this.uploadDir = uploadDir;
        this.images = images;
    }

    public String storeImage(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw badRequest("Vui lòng chọn ảnh.");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw badRequest("Ảnh tối đa 2 MB.");
        }
        try {
            return storeImage(file.getBytes(), folder);
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu ảnh.", exception);
        }
    }

    public String storeImage(byte[] bytes, String folder) {
        if (bytes == null || bytes.length == 0 || bytes.length > MAX_IMAGE_BYTES) {
            throw badRequest("Ảnh không hợp lệ hoặc vượt quá 2 MB.");
        }
        if (!ALLOWED_FOLDERS.contains(folder)) {
            throw badRequest("Thư mục lưu ảnh không hợp lệ.");
        }
        String extension = detectExtension(bytes);
        if (extension == null || !isDecodableImage(bytes)) {
            throw badRequest("Vui lòng chọn ảnh JPG, PNG hoặc WebP hợp lệ.");
        }
        String path = folder + "/" + UUID.randomUUID() + "." + extension;
        images.save(new UploadedImage(path, bytes));
        return "/uploads/" + path;
    }

    public Resource loadImage(String folder, String name) {
        Path file = resolveImage("/uploads/" + folder + "/" + name, folder);
        if (file == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        var stored = images.findById(folder + "/" + name);
        if (stored.isPresent()) {
            return new ByteArrayResource(stored.get().getData());
        }
        // Images bundled with the application remain available at their existing URLs.
        if (!Files.isRegularFile(file) || !Files.isReadable(file)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return new FileSystemResource(file);
    }

    public void deleteImage(String imagePath, String allowedFolder) {
        Path file = resolveImage(imagePath, allowedFolder);
        if (file == null) return;
        try {
            images.deleteById(allowedFolder + "/" + file.getFileName());
            Files.deleteIfExists(file);
        } catch (IOException | SecurityException | DataAccessException exception) {
            LOGGER.log(Level.WARNING, "Không thể xóa ảnh cũ: " + imagePath, exception);
        }
    }

    public boolean isSameImage(String first, String second, String folder) {
        if (Objects.equals(first, second)) return true;
        Path file = resolveImage(first, folder);
        return file != null && file.equals(resolveImage(second, folder));
    }

    private Path resolveImage(String imagePath, String folder) {
        if (imagePath == null || !ALLOWED_FOLDERS.contains(folder)) return null;
        String path = imagePath;
        try {
            URI uri = URI.create(imagePath);
            if (uri.isAbsolute()) {
                if (!isCurrentServer(uri)) return null;
                path = uri.getPath();
            }
        } catch (IllegalArgumentException exception) {
            return null;
        }
        if (path == null) return null;
        String prefix = "/uploads/" + folder + "/";
        String legacyPrefix = "/api/booking-data/pet-images/";
        String filename;
        if (path.startsWith(prefix)) filename = path.substring(prefix.length());
        else if ("pets".equals(folder) && path.startsWith(legacyPrefix)) filename = path.substring(legacyPrefix.length());
        else return null;
        if (!filename.matches("[a-zA-Z0-9][a-zA-Z0-9_-]*\\.(?:jpg|jpeg|png|webp)")) return null;
        return UploadPaths.resolve(uploadDir).resolve(folder).resolve(filename);
    }

    private boolean isCurrentServer(URI uri) {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes)) return false;
        var request = attributes.getRequest();
        int port = uri.getPort() == -1 ? ("https".equalsIgnoreCase(uri.getScheme()) ? 443 : 80) : uri.getPort();
        return request.getScheme().equalsIgnoreCase(uri.getScheme())
                && request.getServerName().equalsIgnoreCase(uri.getHost())
                && request.getServerPort() == port;
    }

    private static ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static String detectExtension(byte[] h) {
        if (h.length >= 3
                && (h[0] & 0xFF) == 0xFF
                && (h[1] & 0xFF) == 0xD8
                && (h[2] & 0xFF) == 0xFF) return "jpg";
        if (h.length >= 8
                && (h[0] & 0xFF) == 0x89
                && h[1] == 'P'
                && h[2] == 'N'
                && h[3] == 'G'
                && h[4] == 0x0D
                && h[5] == 0x0A
                && h[6] == 0x1A
                && h[7] == 0x0A) return "png";
        if (h.length >= 12
                && h[0] == 'R'
                && h[1] == 'I'
                && h[2] == 'F'
                && h[3] == 'F'
                && h[8] == 'W'
                && h[9] == 'E'
                && h[10] == 'B'
                && h[11] == 'P') return "webp";
        return null;
    }

    private static boolean isDecodableImage(byte[] bytes) {
        try (var input = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) return false;
            var reader = readers.next();
            try {
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width <= 0 || height <= 0 || width > 10000 || height > 10000
                        || (long) width * height > 16_000_000) return false;
                return reader.read(0) != null;
            } finally {
                reader.dispose();
            }
        } catch (IOException exception) {
            return false;
        }
    }
}
