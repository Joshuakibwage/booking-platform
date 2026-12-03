import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import express from "express";
import type { Request, Response, NextFunction } from "express";

const {
    createServiceMock,
    updateServiceMock,
    deactivateServiceMock,
    updateServiceImageMock,
    deleteServiceImageMock,
    uploadServiceImageMock,
    deleteServiceImageAssetMock,
    findProfessionalProfileIdByUserIdMock,
    findActiveServiceCategoryByIdMock,
} = vi.hoisted(() => ({
    createServiceMock: vi.fn(),
    updateServiceMock: vi.fn(),
    deactivateServiceMock: vi.fn(),
    updateServiceImageMock: vi.fn(),
    deleteServiceImageMock: vi.fn(),
    uploadServiceImageMock: vi.fn(),
    deleteServiceImageAssetMock: vi.fn(),
    findProfessionalProfileIdByUserIdMock: vi.fn(),
    findActiveServiceCategoryByIdMock: vi.fn(),
}));

vi.mock("../repositories/service.repository.js", () => ({
    createService: createServiceMock,
    updateService: updateServiceMock,
    deactivateService: deactivateServiceMock,
    updateServiceImage: updateServiceImageMock,
    deleteServiceImage: deleteServiceImageMock,
}));

vi.mock("../repositories/professional-profile.repository.js", () => ({
    findProfessionalProfileIdByUserId:
        findProfessionalProfileIdByUserIdMock,
}));

vi.mock("../repositories/service-category.repository.js", () => ({
    findActiveServiceCategoryById: findActiveServiceCategoryByIdMock,
}));

vi.mock("../services/cloudinary.service.js", () => ({
    uploadServiceImage: uploadServiceImageMock,
    deleteServiceImageAsset: deleteServiceImageAssetMock,
}));

import {
    createServiceHandler,
    updateServiceHandler,
    deactivateServiceHandler,
    uploadServiceImageHandler,
    deleteServiceImageHandler,
} from "./service.controller.js";

const userId = "550e8400-e29b-41d4-a716-446655440000";
const professionalId = "7ba7b810-9dad-41d1-80b4-00c04fd430c8";
const serviceId = "3ba7b810-9dad-41d1-80b4-00c04fd430c8";
const categoryId = "64814c4f-1be1-4ae7-9473-6235275c396d";

const activeCategory = {
    category_id: categoryId,
    name: "Beauty & personal care",
    slug: "beauty-personal-care",
    description: null,
    image_url: null,
    is_active: true,
    display_order: 1,
    created_at: new Date("2026-10-27T07:00:00.000Z"),
};

const app = express();

app.use(express.json());

app.use((req: Request, _res: Response, next: NextFunction) => {
    req.session = { user: { userId } } as Request["session"];
    next();
});

app.post("/professionals/services", createServiceHandler);
app.patch("/professionals/services/:serviceId", updateServiceHandler);

app.patch(
    "/professionals/services/:serviceId/deactivate",
    deactivateServiceHandler,
);

app.post(
    "/professionals/services/:serviceId/image",
    (req, _res, next) => {
        Object.assign(req, {
            file: { buffer: Buffer.from("test-image") },
        });
        next();
    },
    uploadServiceImageHandler,
);

app.delete(
    "/professionals/services/:serviceId/image",
    deleteServiceImageHandler,
);

describe("POST /professionals/services", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findProfessionalProfileIdByUserIdMock.mockResolvedValue(
            professionalId,
        );

        findActiveServiceCategoryByIdMock.mockResolvedValue(activeCategory);
    });

    it("creates a service for the authenticated professional", async () => {
        const service = {
            service_id: serviceId,
            professional_id: professionalId,
            category_id: categoryId,
            name: "Haircut",
            description: "A standard haircut",
            duration_minutes: 30,
            price: "500.00",
            is_active: true,
            created_at: new Date("2026-10-27T07:00:00.000Z"),
        };

        createServiceMock.mockResolvedValue(service);

        const response = await request(app)
            .post("/professionals/services")
            .send({
                name: "Haircut",
                description: "A standard haircut",
                durationMinutes: 30,
                price: 500,
                categoryId,
            });

        expect(response.status).toBe(201);
        expect(response.body.status).toBe("success");
        expect(response.body.data.service_id).toBe(serviceId);

        expect(findProfessionalProfileIdByUserIdMock).toHaveBeenCalledWith(
            userId,
        );

        expect(findActiveServiceCategoryByIdMock).toHaveBeenCalledWith(
            categoryId,
        );

        expect(createServiceMock).toHaveBeenCalledWith({
            professionalId,
            name: "Haircut",
            description: "A standard haircut",
            durationMinutes: 30,
            price: 500,
            categoryId,
        });
    });

    it("rejects invalid input without querying the database", async () => {
        const response = await request(app)
            .post("/professionals/services")
            .send({
                name: "Haircut",
                durationMinutes: 0,
                price: 500,
            });

        expect(response.status).toBe(400);
        expect(createServiceMock).not.toHaveBeenCalled();

        expect(
            findProfessionalProfileIdByUserIdMock,
        ).not.toHaveBeenCalled();

        expect(
            findActiveServiceCategoryByIdMock,
        ).not.toHaveBeenCalled();
    });

    it("rejects creation when the category does not exist or is inactive", async () => {
        findActiveServiceCategoryByIdMock.mockResolvedValue(null);

        const response = await request(app)
            .post("/professionals/services")
            .send({
                name: "Haircut",
                durationMinutes: 30,
                price: 500,
                categoryId,
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Invalid or inactive service category",
        );

        expect(findActiveServiceCategoryByIdMock).toHaveBeenCalledWith(
            categoryId,
        );

        expect(createServiceMock).not.toHaveBeenCalled();
    });

    it("rejects creation when the user has no professional profile", async () => {
        findProfessionalProfileIdByUserIdMock.mockResolvedValue(null);

        const response = await request(app)
            .post("/professionals/services")
            .send({
                name: "Haircut",
                durationMinutes: 30,
                price: 500,
                categoryId,
            });

        expect(response.status).toBe(403);
        expect(response.body.message).toBe("Professional profile required");
        expect(createServiceMock).not.toHaveBeenCalled();

        expect(
            findActiveServiceCategoryByIdMock,
        ).not.toHaveBeenCalled();
    });

    it("forwards repository errors to Express error handling", async () => {
        createServiceMock.mockRejectedValue(new Error("Database failure"));

        const errorApp = express();

        errorApp.use(express.json());

        errorApp.use((req: Request, _res: Response, next: NextFunction) => {
            req.session = { user: { userId } } as Request["session"];
            next();
        });

        errorApp.post("/professionals/services", createServiceHandler);

        errorApp.use((
            error: Error,
            _req: Request,
            res: Response,
            _next: NextFunction,
        ) => {
            res.status(500).json({ message: error.message });
        });

        const response = await request(errorApp)
            .post("/professionals/services")
            .send({
                name: "Haircut",
                durationMinutes: 30,
                price: 500,
                categoryId,
            });

        expect(response.status).toBe(500);
        expect(response.body.message).toBe("Database failure");
    });
});

describe("PATCH /professionals/services/:serviceId", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findProfessionalProfileIdByUserIdMock.mockResolvedValue(
            professionalId,
        );

        findActiveServiceCategoryByIdMock.mockResolvedValue(activeCategory);
    });

    it("updates a service using the authenticated professional's profile", async () => {
        const updatedService = {
            service_id: serviceId,
            professional_id: professionalId,
            category_id: categoryId,
            name: "Premium Haircut",
            description: null,
            duration_minutes: 45,
            price: "750.00",
            is_active: true,
            created_at: new Date("2026-10-27T07:00:00.000Z"),
        };

        updateServiceMock.mockResolvedValue(updatedService);

        const response = await request(app)
            .patch(`/professionals/services/${serviceId}`)
            .send({ price: 750 });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data.name).toBe("Premium Haircut");

        expect(findProfessionalProfileIdByUserIdMock).toHaveBeenCalledWith(
            userId,
        );

        expect(updateServiceMock).toHaveBeenCalledWith({
            serviceId,
            professionalId,
            price: 750,
        });

        expect(
            findActiveServiceCategoryByIdMock,
        ).not.toHaveBeenCalled();
    });

    it("updates a service category", async () => {
        updateServiceMock.mockResolvedValue({
            service_id: serviceId,
            professional_id: professionalId,
            category_id: categoryId,
        });

        const response = await request(app)
            .patch(`/professionals/services/${serviceId}`)
            .send({ categoryId });

        expect(response.status).toBe(200);

        expect(findActiveServiceCategoryByIdMock).toHaveBeenCalledWith(
            categoryId,
        );

        expect(updateServiceMock).toHaveBeenCalledWith({
            serviceId,
            professionalId,
            categoryId,
        });
    });

    it("rejects an update when the category does not exist or is inactive", async () => {
        findActiveServiceCategoryByIdMock.mockResolvedValue(null);

        const response = await request(app)
            .patch(`/professionals/services/${serviceId}`)
            .send({ categoryId });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Invalid or inactive service category",
        );

        expect(findActiveServiceCategoryByIdMock).toHaveBeenCalledWith(
            categoryId,
        );

        expect(updateServiceMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid category ID during an update", async () => {
        const response = await request(app)
            .patch(`/professionals/services/${serviceId}`)
            .send({ categoryId: "invalid-id" });

        expect(response.status).toBe(400);
        expect(updateServiceMock).not.toHaveBeenCalled();

        expect(
            findActiveServiceCategoryByIdMock,
        ).not.toHaveBeenCalled();
    });

    it("rejects an empty update", async () => {
        const response = await request(app)
            .patch(`/professionals/services/${serviceId}`)
            .send({});

        expect(response.status).toBe(400);
        expect(updateServiceMock).not.toHaveBeenCalled();
    });

    it("returns 404 when the service does not exist", async () => {
        updateServiceMock.mockResolvedValue(null);

        const response = await request(app)
            .patch(`/professionals/services/${serviceId}`)
            .send({ price: 750 });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Service not found");
    });
});

describe("PATCH /professionals/services/:serviceId/deactivate", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findProfessionalProfileIdByUserIdMock.mockResolvedValue(
            professionalId,
        );
    });

    it("deactivates a service belonging to the authenticated professional", async () => {
        deactivateServiceMock.mockResolvedValue(true);

        const response = await request(app)
            .patch(`/professionals/services/${serviceId}/deactivate`);

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
    });

    it("returns 404 when the service cannot be deactivated", async () => {
        deactivateServiceMock.mockResolvedValue(false);

        const response = await request(app)
            .patch(`/professionals/services/${serviceId}/deactivate`);

        expect(response.status).toBe(404);
    });
});

describe("POST /professionals/services/:serviceId/image", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findProfessionalProfileIdByUserIdMock.mockResolvedValue(
            professionalId,
        );

        uploadServiceImageMock.mockResolvedValue({
            publicId: "new-image-public-id",
            secureUrl: "https://res.cloudinary.com/test/new-image.jpg",
        });

        updateServiceImageMock.mockResolvedValue({
            image_url: "https://res.cloudinary.com/test/new-image.jpg",
            image_public_id: "new-image-public-id",
            previous_image_public_id: "old-image-public-id",
        });
    });

    it("uploads a service image and replaces the previous image", async () => {
        const response = await request(app)
            .post(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data.imageUrl).toBe(
            "https://res.cloudinary.com/test/new-image.jpg",
        );

        expect(uploadServiceImageMock).toHaveBeenCalledWith(
            serviceId,
            Buffer.from("test-image"),
        );

        expect(updateServiceImageMock).toHaveBeenCalledWith(
            serviceId,
            professionalId,
            "https://res.cloudinary.com/test/new-image.jpg",
            "new-image-public-id",
        );

        expect(deleteServiceImageAssetMock).toHaveBeenCalledWith(
            "old-image-public-id",
        );
    });

    it("cleans up the uploaded image when the database update fails", async () => {
        updateServiceImageMock.mockRejectedValue(
            new Error("Database failure"),
        );

        const response = await request(app)
            .post(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(500);

        expect(deleteServiceImageAssetMock).toHaveBeenCalledWith(
            "new-image-public-id",
        );
    });

    it("cleans up the uploaded image and returns 404 when the service is not found", async () => {
        updateServiceImageMock.mockResolvedValue(null);

        const response = await request(app)
            .post(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Service not found");

        expect(deleteServiceImageAssetMock).toHaveBeenCalledWith(
            "new-image-public-id",
        );
    });

    it("does not fail the request when deleting the previous image fails", async () => {
        deleteServiceImageAssetMock.mockRejectedValue(
            new Error("Cloudinary cleanup failure"),
        );

        const consoleError = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        try {
            const response = await request(app)
                .post(`/professionals/services/${serviceId}/image`);

            expect(response.status).toBe(200);
            expect(response.body.status).toBe("success");
        } finally {
            consoleError.mockRestore();
        }
    });

    it("rejects an upload when the user has no professional profile", async () => {
        findProfessionalProfileIdByUserIdMock.mockResolvedValue(null);

        const response = await request(app)
            .post(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(403);
        expect(response.body.message).toBe("Professional profile required");

        expect(uploadServiceImageMock).not.toHaveBeenCalled();
        expect(updateServiceImageMock).not.toHaveBeenCalled();
    });
});

describe("DELETE /professionals/services/:serviceId/image", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findProfessionalProfileIdByUserIdMock.mockResolvedValue(
            professionalId,
        );

        deleteServiceImageMock.mockResolvedValue({
            previous_image_public_id: "old-image-public-id",
        });
    });

    it("deletes the service image and removes its Cloudinary asset", async () => {
        const response = await request(app)
            .delete(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data.imageUrl).toBeNull();

        expect(deleteServiceImageMock).toHaveBeenCalledWith(
            serviceId,
            professionalId,
        );

        expect(deleteServiceImageAssetMock).toHaveBeenCalledWith(
            "old-image-public-id",
        );
    });

    it("returns 404 when the service has no image or cannot be found", async () => {
        deleteServiceImageMock.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe(
            "Service not found or has no image",
        );

        expect(deleteServiceImageAssetMock).not.toHaveBeenCalled();
    });

    it("still succeeds when Cloudinary image deletion fails", async () => {
        deleteServiceImageAssetMock.mockRejectedValue(
            new Error("Cloudinary cleanup failure"),
        );

        const consoleError = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        try {
            const response = await request(app)
                .delete(`/professionals/services/${serviceId}/image`);

            expect(response.status).toBe(200);
            expect(response.body.data.imageUrl).toBeNull();
        } finally {
            consoleError.mockRestore();
        }
    });

    it("rejects deletion when the user has no professional profile", async () => {
        findProfessionalProfileIdByUserIdMock.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/professionals/services/${serviceId}/image`);

        expect(response.status).toBe(403);
        expect(deleteServiceImageMock).not.toHaveBeenCalled();
    });
});