
import type { RequestHandler } from "express";
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: 1,
    },
});

function createImageUploadMiddleware(
    imageLabel: "Profile image" | "Service image",
): RequestHandler {
    return (req, res, next) => {
        upload.single("image")(req, res, (error: unknown) => {
            if (error instanceof multer.MulterError) {
                if (error.code === "LIMIT_FILE_SIZE") {
                    res.status(413).json({
                        status: "error",
                        message: `${imageLabel}s must not exceed 5 MB`,
                    });
                    return;
                }

                res.status(400).json({
                    status: "error",
                    message: `Invalid ${imageLabel.toLowerCase()} upload`,
                });
                return;
            }

            if (error) {
                next(error);
                return;
            }

            void validateImage(req, res, next, imageLabel);
        });
    };
}

async function validateImage(
    req: Parameters<RequestHandler>[0],
    res: Parameters<RequestHandler>[1],
    next: Parameters<RequestHandler>[2],
    imageLabel: "Profile image" | "Service image",
): Promise<void> {
    if (!req.file) {
        res.status(400).json({
            status: "error",
            message: `${imageLabel} is required`,
        });
        return;
    }

    try {
        const detectedType = await fileTypeFromBuffer(req.file.buffer);

        if (
            !detectedType ||
            !ALLOWED_IMAGE_TYPES.has(detectedType.mime)
        ) {
            res.status(400).json({
                status: "error",
                message: "Only JPEG, PNG, WebP and AVIF images are supported",
            });
            return;
        }

        req.file.mimetype = detectedType.mime;

        next();
    } catch (error) {
        next(error);
    }
}

export const uploadProfileImage: RequestHandler =
    createImageUploadMiddleware("Profile image");

export const uploadServiceImage: RequestHandler =
    createImageUploadMiddleware("Service image");