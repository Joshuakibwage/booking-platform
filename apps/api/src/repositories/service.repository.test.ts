
import { beforeEach, describe, expect, it, vi } from "vitest";

const { queryMock } = vi.hoisted(() => ({
    queryMock: vi.fn(),
}));

vi.mock("../db.js", () => ({
    default: {
        query: queryMock,
    },
}));

import {
    createService,
    deactivateService,
    deleteServiceImage,
    findActiveServiceById,
    findActiveServicesByProfessionalId,
    updateService,
    updateServiceImage,
} from "./service.repository.js";

const service = {
    service_id: "6ba7b810-9dad-41d1-80b4-00c04fd430c8",
    professional_id: "550e8400-e29b-41d4-a716-446655440000",
    category_id: "64814c4f-1be1-4ae7-9473-6235275c396d",
    name: "Consultation",
    duration_minutes: 30,
    price: "1500.00",
    time_zone: "Africa/Nairobi",
};

const serviceImageUrl =
    "https://res.cloudinary.com/example/service-cover.jpg";

describe("findActiveServiceById", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns the active service when found", async () => {
        queryMock.mockResolvedValue({
            rows: [service],
        });

        const result = await findActiveServiceById(service.service_id);

        expect(result).toEqual(service);
        expect(queryMock).toHaveBeenCalledOnce();
        expect(queryMock).toHaveBeenCalledWith(
            expect.stringContaining("s.is_active = TRUE"),
            [service.service_id],
        );
    });

    it("returns null when the service does not exist or is inactive", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        const result = await findActiveServiceById(service.service_id);

        expect(result).toBeNull();
    });
});

describe("createService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("creates a service with its category and returns the created record", async () => {
        const createdService = {
            service_id: service.service_id,
            professional_id: service.professional_id,
            category_id: service.category_id,
            name: "Consultation",
            description: "A 30-minute consultation",
            duration_minutes: 30,
            price: "1500.00",
            image_url: null,
            is_active: true,
            created_at: new Date("2026-10-27T07:00:00.000Z"),
        };

        queryMock.mockResolvedValue({
            rows: [createdService],
        });

        const result = await createService({
            professionalId: service.professional_id,
            categoryId: service.category_id,
            name: "Consultation",
            description: "A 30-minute consultation",
            durationMinutes: 30,
            price: 1500,
        });

        expect(result).toEqual(createdService);
        expect(result?.image_url).toBeNull();

        expect(queryMock).toHaveBeenCalledWith(
            expect.stringContaining("INSERT INTO services"),
            [
                service.professional_id,
                service.category_id,
                "Consultation",
                "A 30-minute consultation",
                30,
                1500,
            ],
        );

        expect(queryMock.mock.calls[0]?.[0]).toContain("image_url");
    });

    it("uses null when the description is omitted", async () => {
        queryMock.mockResolvedValue({
            rows: [
                {
                    service_id: service.service_id,
                    professional_id: service.professional_id,
                    category_id: service.category_id,
                    name: "Consultation",
                    description: null,
                    duration_minutes: 30,
                    price: "1500.00",
                    image_url: null,
                    is_active: true,
                    created_at: new Date("2026-10-27T07:00:00.000Z"),
                },
            ],
        });

        await createService({
            professionalId: service.professional_id,
            categoryId: service.category_id,
            name: "Consultation",
            durationMinutes: 30,
            price: 1500,
        });

        expect(queryMock).toHaveBeenCalledWith(
            expect.any(String),
            [
                service.professional_id,
                service.category_id,
                "Consultation",
                null,
                30,
                1500,
            ],
        );
    });

    it("throws if the insert returns no record", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        await expect(
            createService({
                professionalId: service.professional_id,
                categoryId: service.category_id,
                name: "Consultation",
                durationMinutes: 30,
                price: 1500,
            }),
        ).rejects.toThrow("Service insert returned no record");
    });
});

describe("findActiveServicesByProfessionalId", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns active services with their categories and cover images for a professional", async () => {
        const services = [
            {
                service_id: service.service_id,
                professional_id: service.professional_id,
                category_id: service.category_id,
                category_name: "Beauty & personal care",
                name: "Consultation",
                description: "A 30-minute consultation",
                duration_minutes: 30,
                price: "1500.00",
                image_url: serviceImageUrl,
                is_active: true,
                created_at: new Date("2026-10-27T07:00:00.000Z"),
            },
        ];

        queryMock.mockResolvedValue({
            rows: services,
        });

        const result = await findActiveServicesByProfessionalId(
            service.professional_id,
        );

        expect(result).toEqual(services);
        expect(result[0]?.image_url).toBe(serviceImageUrl);
        expect(queryMock).toHaveBeenCalledOnce();

        const sql = queryMock.mock.calls[0]?.[0] as string;

        expect(sql).toContain("LEFT JOIN service_categories");
        expect(sql).toContain("c.name AS category_name");
        expect(sql).toContain("s.image_url");
        expect(sql).toContain("s.is_active = TRUE");

        expect(queryMock).toHaveBeenCalledWith(
            expect.any(String),
            [service.professional_id],
        );
    });

    it("returns an empty array when no active services exist", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        const result = await findActiveServicesByProfessionalId(
            service.professional_id,
        );

        expect(result).toEqual([]);
    });
});

describe("updateService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("updates a service and returns the updated record including its cover image", async () => {
        const updatedService = {
            service_id: service.service_id,
            professional_id: service.professional_id,
            category_id: service.category_id,
            name: "Extended Consultation",
            description: "A longer consultation",
            duration_minutes: 60,
            price: "2500.00",
            image_url: serviceImageUrl,
            is_active: true,
            created_at: new Date("2026-10-27T07:00:00.000Z"),
        };

        queryMock.mockResolvedValue({
            rows: [updatedService],
        });

        const result = await updateService({
            serviceId: service.service_id,
            professionalId: service.professional_id,
            categoryId: service.category_id,
            name: "Extended Consultation",
            description: "A longer consultation",
            durationMinutes: 60,
            price: 2500,
        });

        expect(result).toEqual(updatedService);
        expect(result?.image_url).toBe(serviceImageUrl);

        const [sql, values] = queryMock.mock.calls[0] as [
            string,
            unknown[],
        ];

        expect(sql).toContain("UPDATE services");
        expect(sql).toContain("professional_id = $2");
        expect(sql).toContain("is_active = TRUE");
        expect(sql).toContain("image_url");

        expect(values).toEqual([
            service.service_id,
            service.professional_id,
            true,
            service.category_id,
            true,
            "Extended Consultation",
            true,
            "A longer consultation",
            true,
            60,
            true,
            2500,
        ]);
    });

    it("supports updating only the category", async () => {
        const newCategoryId = "d41be121-ada2-469a-b544-52910f404ead";

        queryMock.mockResolvedValue({
            rows: [
                {
                    ...service,
                    category_id: newCategoryId,
                    description: null,
                    image_url: null,
                    is_active: true,
                },
            ],
        });

        await updateService({
            serviceId: service.service_id,
            professionalId: service.professional_id,
            categoryId: newCategoryId,
        });

        const values = queryMock.mock.calls[0]?.[1] as unknown[];

        expect(values).toEqual([
            service.service_id,
            service.professional_id,
            true,
            newCategoryId,
            false,
            null,
            false,
            null,
            false,
            null,
            false,
            null,
        ]);
    });

    it("returns null when the service is not owned by the professional or is inactive", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        const result = await updateService({
            serviceId: service.service_id,
            professionalId: service.professional_id,
            price: 2000,
        });

        expect(result).toBeNull();
    });

    it("supports updating only the price", async () => {
        queryMock.mockResolvedValue({
            rows: [
                {
                    ...service,
                    image_url: null,
                    is_active: true,
                    description: null,
                },
            ],
        });

        await updateService({
            serviceId: service.service_id,
            professionalId: service.professional_id,
            price: 2000,
        });

        const values = queryMock.mock.calls[0]?.[1] as unknown[];

        expect(values).toEqual([
            service.service_id,
            service.professional_id,
            false,
            null,
            false,
            null,
            false,
            null,
            false,
            null,
            true,
            2000,
        ]);
    });
});

describe("deactivateService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deactivates an active service owned by the professional", async () => {
        const deactivatedService = {
            service_id: service.service_id,
            professional_id: service.professional_id,
            category_id: service.category_id,
            name: service.name,
            description: null,
            duration_minutes: service.duration_minutes,
            price: service.price,
            image_url: null,
            is_active: false,
            created_at: new Date("2026-10-27T07:00:00.000Z"),
        };

        queryMock.mockResolvedValue({
            rows: [deactivatedService],
        });

        const result = await deactivateService(
            service.service_id,
            service.professional_id,
        );

        expect(result).toEqual(deactivatedService);

        expect(queryMock).toHaveBeenCalledWith(
            expect.stringContaining("SET is_active = FALSE"),
            [service.service_id, service.professional_id],
        );

        const sql = queryMock.mock.calls[0]?.[0] as string;

        expect(sql).toContain("professional_id = $2");
        expect(sql).toContain("is_active = TRUE");
        expect(sql).toContain("image_url");
    });

    it("returns null when the service cannot be deactivated", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        const result = await deactivateService(
            service.service_id,
            service.professional_id,
        );

        expect(result).toBeNull();
    });
});



describe("updateServiceImage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("updates the service image and returns the previous Cloudinary public ID", async () => {
        const resultData = {
            image_url: serviceImageUrl,
            image_public_id: "services/new-image",
            previous_image_public_id: "services/old-image",
        };

        queryMock.mockResolvedValue({
            rows: [resultData],
        });

        const result = await updateServiceImage(
            service.service_id,
            service.professional_id,
            serviceImageUrl,
            "services/new-image",
        );

        expect(result).toEqual(resultData);

        const [sql, values] = queryMock.mock.calls[0] as [
            string,
            unknown[],
        ];

        expect(sql).toContain("WITH previous AS MATERIALIZED");
        expect(sql).toContain("UPDATE services");
        expect(sql).toContain("image_url = $3");
        expect(sql).toContain("image_public_id = $4");
        expect(sql).toContain("professional_id = $2");
        expect(sql).toContain("is_active = TRUE");
        expect(sql).toContain(
            "previous.image_public_id AS previous_image_public_id",
        );

        expect(values).toEqual([
            service.service_id,
            service.professional_id,
            serviceImageUrl,
            "services/new-image",
        ]);
    });

    it("returns null when the service does not belong to the professional or is inactive", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        const result = await updateServiceImage(
            service.service_id,
            service.professional_id,
            serviceImageUrl,
            "services/new-image",
        );

        expect(result).toBeNull();
    });

    it("returns null as the previous public ID when the service had no previous image", async () => {
        const resultData = {
            image_url: serviceImageUrl,
            image_public_id: "services/new-image",
            previous_image_public_id: null,
        };

        queryMock.mockResolvedValue({
            rows: [resultData],
        });

        const result = await updateServiceImage(
            service.service_id,
            service.professional_id,
            serviceImageUrl,
            "services/new-image",
        );

        expect(result?.previous_image_public_id).toBeNull();
    });
});

describe("deleteServiceImage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("clears the service image and returns its previous Cloudinary public ID", async () => {
        const resultData = {
            previous_image_public_id: "services/old-image",
        };

        queryMock.mockResolvedValue({
            rows: [resultData],
        });

        const result = await deleteServiceImage(
            service.service_id,
            service.professional_id,
        );

        expect(result).toEqual(resultData);

        const [sql, values] = queryMock.mock.calls[0] as [
            string,
            unknown[],
        ];

        expect(sql).toContain("WITH previous AS MATERIALIZED");
        expect(sql).toContain("SET");
        expect(sql).toContain("image_url = NULL");
        expect(sql).toContain("image_public_id = NULL");
        expect(sql).toContain("professional_id = $2");
        expect(sql).toContain("is_active = TRUE");
        expect(sql).toContain("image_public_id IS NOT NULL");

        expect(values).toEqual([
            service.service_id,
            service.professional_id,
        ]);
    });

    it("returns null when the service does not exist, is inactive, or has no image", async () => {
        queryMock.mockResolvedValue({
            rows: [],
        });

        const result = await deleteServiceImage(
            service.service_id,
            service.professional_id,
        );

        expect(result).toBeNull();
    });
});
