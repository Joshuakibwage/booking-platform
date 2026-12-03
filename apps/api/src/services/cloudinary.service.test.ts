
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { configMock, uploadStreamMock, destroyMock } = vi.hoisted(() => ({
    configMock: vi.fn(),
    uploadStreamMock: vi.fn(),
    destroyMock: vi.fn(),
}));

vi.mock("cloudinary", () => ({
    v2: {
        config: configMock,
        uploader: {
            upload_stream: uploadStreamMock,
            destroy: destroyMock,
        },
    },
}));

import {
    deleteProfileImageAsset,
    deleteServiceImageAsset,
    uploadProfileImage,
    uploadServiceImage,
} from "./cloudinary.service.js";

type UploadCallback = (
    error: Error | null,
    result?: {
        public_id?: string;
        secure_url?: string;
    },
) => void;

describe("cloudinary.service", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubEnv("CLOUDINARY_CLOUD_NAME", "test-cloud");
        vi.stubEnv("CLOUDINARY_API_KEY", "test-api-key");
        vi.stubEnv("CLOUDINARY_API_SECRET", "test-api-secret");
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    describe("uploadProfileImage", () => {
        it("uploads a profile image and returns its Cloudinary details", async () => {
            const buffer = Buffer.from("test-image");
            const streamEndMock = vi.fn();

            uploadStreamMock.mockImplementationOnce(
                (...args: unknown[]) => {
                    const callback = args[1] as UploadCallback;

                    callback(null, {
                        public_id: "schedulyn/professional-profiles/profile-123/profile-123_uuid",
                        secure_url: "https://res.cloudinary.com/test/profile.jpg",
                    });

                    return {
                        end: streamEndMock,
                    };
                },
            );

            const result = await uploadProfileImage("profile-123", buffer);

            expect(result).toEqual({
                publicId:
                    "schedulyn/professional-profiles/profile-123/profile-123_uuid",
                secureUrl: "https://res.cloudinary.com/test/profile.jpg",
            });

            expect(uploadStreamMock).toHaveBeenCalledWith(
                expect.objectContaining({
                    folder: "schedulyn/professional-profiles/profile-123",
                    resource_type: "image",
                    overwrite: false,
                }),
                expect.any(Function),
            );

            expect(streamEndMock).toHaveBeenCalledWith(buffer);
        });
    });

    describe("uploadServiceImage", () => {
        it("uploads a service image and returns its Cloudinary details", async () => {
            const buffer = Buffer.from("test-service-image");
            const streamEndMock = vi.fn();

            uploadStreamMock.mockImplementationOnce(
                (...args: unknown[]) => {
                    const callback = args[1] as UploadCallback;

                    callback(null, {
                        public_id:
                            "schedulyn/services/service-123/service-123_uuid",
                        secure_url:
                            "https://res.cloudinary.com/test/service.jpg",
                    });

                    return {
                        end: streamEndMock,
                    };
                },
            );

            const result = await uploadServiceImage("service-123", buffer);

            expect(result).toEqual({
                publicId:
                    "schedulyn/services/service-123/service-123_uuid",
                secureUrl: "https://res.cloudinary.com/test/service.jpg",
            });

            expect(uploadStreamMock).toHaveBeenCalledWith(
                expect.objectContaining({
                    folder: "schedulyn/services/service-123",
                    resource_type: "image",
                    overwrite: false,
                }),
                expect.any(Function),
            );

            expect(streamEndMock).toHaveBeenCalledWith(buffer);
        });
    });

    describe("upload errors", () => {
        it("rejects when Cloudinary returns an upload error", async () => {
            const uploadError = new Error("Cloudinary upload failed");

            uploadStreamMock.mockImplementationOnce(
                (...args: unknown[]) => {
                    const callback = args[1] as UploadCallback;

                    callback(uploadError);

                    return {
                        end: vi.fn(),
                    };
                },
            );

            await expect(
                uploadServiceImage(
                    "service-123",
                    Buffer.from("test-image"),
                ),
            ).rejects.toThrow("Cloudinary upload failed");
        });

        it("rejects when Cloudinary returns an invalid upload result", async () => {
            uploadStreamMock.mockImplementationOnce(
                (...args: unknown[]) => {
                    const callback = args[1] as UploadCallback;

                    callback(null, {});

                    return {
                        end: vi.fn(),
                    };
                },
            );

            await expect(
                uploadServiceImage(
                    "service-123",
                    Buffer.from("test-image"),
                ),
            ).rejects.toThrow(
                "Cloudinary returned an invalid upload result",
            );
        });
    });

    describe("deleteProfileImageAsset", () => {
        it("deletes a profile image from Cloudinary", async () => {
            destroyMock.mockResolvedValueOnce({ result: "ok" });

            await deleteProfileImageAsset("profile-image-public-id");

            expect(destroyMock).toHaveBeenCalledWith(
                "profile-image-public-id",
                {
                    resource_type: "image",
                    invalidate: true,
                },
            );
        });
    });

    describe("deleteServiceImageAsset", () => {
        it("deletes a service image from Cloudinary", async () => {
            destroyMock.mockResolvedValueOnce({ result: "ok" });

            await deleteServiceImageAsset("service-image-public-id");

            expect(destroyMock).toHaveBeenCalledWith(
                "service-image-public-id",
                {
                    resource_type: "image",
                    invalidate: true,
                },
            );
        });
    });
});
