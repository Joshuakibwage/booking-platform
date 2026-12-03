
import { createElement, type ImgHTMLAttributes } from "react";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import { ProfessionalServiceForm } from "@/components/professional/services/professional-service-form";
import { usePublicServiceCategories } from "@/hooks/public/use-public-service-categories";

vi.mock("@/hooks/public/use-public-service-categories", () => ({
    usePublicServiceCategories: vi.fn(),
}));

// Test image display without invoking Next.js image optimisation.
vi.mock("next/image", () => ({
    default: ({
        fill: _fill,
        priority: _priority,
        sizes: _sizes,
        unoptimized: _unoptimized,
        ...props
    }: Record<string, unknown>) =>
        createElement("img", props as ImgHTMLAttributes<HTMLImageElement>),
}));

const activeCategoryId = "22222222-2222-4222-8222-222222222222";
const inactiveCategoryId = "11111111-1111-4111-8111-111111111111";

const initialValues = {
    categoryId: activeCategoryId,
    name: "Classic haircut",
    description: "A classic haircut",
    durationMinutes: 30,
    price: 1500,
};

const createObjectURLDescriptor = Object.getOwnPropertyDescriptor(
    URL,
    "createObjectURL",
);
const revokeObjectURLDescriptor = Object.getOwnPropertyDescriptor(
    URL,
    "revokeObjectURL",
);

function mockCategories() {
    vi.mocked(usePublicServiceCategories).mockReturnValue({
        data: [
            {
                category_id: activeCategoryId,
                name: "Hair",
                slug: "hair",
                description: "Hair services",
                image_url: "",
                is_active: true,
                display_order: 1,
                created_at: "2026-01-01",
            },
        ],
        isLoading: false,
        isError: false,
    } as ReturnType<typeof usePublicServiceCategories>);
}

function createImageFile(
    name = "cover.png",
    type = "image/png",
    size = 100,
) {
    return new File([new Uint8Array(size)], name, { type });
}

beforeEach(() => {
    mockCategories();

    Object.defineProperty(URL, "createObjectURL", {
        configurable: true,
        value: vi.fn(() => "blob:test-image"),
    });

    Object.defineProperty(URL, "revokeObjectURL", {
        configurable: true,
        value: vi.fn(),
    });
});

afterEach(() => {
    cleanup();

    if (createObjectURLDescriptor) {
        Object.defineProperty(
            URL,
            "createObjectURL",
            createObjectURLDescriptor,
        );
    } else {
        delete (URL as Partial<typeof URL>).createObjectURL;
    }

    if (revokeObjectURLDescriptor) {
        Object.defineProperty(
            URL,
            "revokeObjectURL",
            revokeObjectURLDescriptor,
        );
    } else {
        delete (URL as Partial<typeof URL>).revokeObjectURL;
    }

    vi.clearAllMocks();
});

describe("ProfessionalServiceForm", () => {
    it("keeps an inactive current category visible and selected when editing", () => {
        render(
            <ProfessionalServiceForm
                initialValues={{
                    ...initialValues,
                    categoryId: inactiveCategoryId,
                }}
                currentCategory={{
                    id: inactiveCategoryId,
                    name: "Barbering",
                }}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        const categorySelect = screen.getByRole("combobox", {
            name: "Service category",
        });

        expect(
            screen.getByRole("option", {
                name: "Barbering (inactive)",
            }),
        ).toBeInTheDocument();

        expect(categorySelect).toHaveValue(inactiveCategoryId);
        expect(categorySelect).toBeEnabled();
    });

    it("displays a preview when a valid image is selected", () => {
        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        const imageInput = screen.getByLabelText("Service cover image");
        const imageFile = createImageFile();

        fireEvent.change(imageInput, {
            target: { files: [imageFile] },
        });

        expect(
            screen.getByAltText("Service cover preview"),
        ).toHaveAttribute("src", "blob:test-image");

        expect(
            screen.getByRole("button", { name: "Clear selection" }),
        ).toBeInTheDocument();
    });

    it("passes the selected image to onSubmit", async () => {
        const onSubmit = vi.fn().mockResolvedValue(undefined);
        const imageFile = createImageFile();

        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={onSubmit}
            />,
        );

        fireEvent.change(screen.getByLabelText("Service cover image"), {
            target: { files: [imageFile] },
        });

        fireEvent.click(
            screen.getByRole("button", { name: "Create service" }),
        );

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: initialValues.name,
                }),
                {
                    imageFile,
                    removeImage: false,
                },
            );
        });
    });

    it("rejects unsupported image types", async () => {
        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        fireEvent.change(screen.getByLabelText("Service cover image"), {
            target: {
                files: [createImageFile("document.txt", "text/plain")],
            },
        });

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Choose a JPEG, PNG, WebP, or AVIF image.",
        );

        expect(
            screen.queryByAltText("Service cover preview"),
        ).not.toBeInTheDocument();
    });

    it("rejects images larger than 5 MB", async () => {
        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        const oversizedImage = createImageFile(
            "large.png",
            "image/png",
            5 * 1024 * 1024 + 1,
        );

        fireEvent.change(screen.getByLabelText("Service cover image"), {
            target: { files: [oversizedImage] },
        });

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "The image must not exceed 5 MB.",
        );

        expect(
            screen.queryByAltText("Service cover preview"),
        ).not.toBeInTheDocument();
    });

    it("clears a selected image without requesting removal of an existing image", async () => {
        const onSubmit = vi.fn().mockResolvedValue(undefined);
        const imageFile = createImageFile();

        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={onSubmit}
            />,
        );

        fireEvent.change(screen.getByLabelText("Service cover image"), {
            target: { files: [imageFile] },
        });

        fireEvent.click(
            screen.getByRole("button", { name: "Clear selection" }),
        );

        expect(
            screen.getByText("No cover image selected"),
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole("button", { name: "Create service" }),
        );

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(
                expect.any(Object),
                {
                    imageFile: null,
                    removeImage: false,
                },
            );
        });
    });

    it("marks an existing image for removal", async () => {
        const onSubmit = vi.fn().mockResolvedValue(undefined);

        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                initialImageUrl="https://example.com/service-cover.jpg"
                onSubmit={onSubmit}
            />,
        );

        expect(
            screen.getByAltText("Service cover preview"),
        ).toHaveAttribute(
            "src",
            "https://example.com/service-cover.jpg",
        );

        fireEvent.click(screen.getByRole("button", { name: "Remove image" }));

        expect(
            screen.queryByAltText("Service cover preview"),
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "Keep current image" }),
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole("button", { name: "Create service" }),
        );

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(
                expect.any(Object),
                {
                    imageFile: null,
                    removeImage: true,
                },
            );
        });
    });

    it("restores an existing image when the user chooses to keep it", async () => {
        const onSubmit = vi.fn().mockResolvedValue(undefined);

        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                initialImageUrl="https://example.com/service-cover.jpg"
                submitLabel="Save changes"
                onSubmit={onSubmit}
            />,
        );

        fireEvent.click(screen.getByRole("button", { name: "Remove image" }));

        fireEvent.click(
            screen.getByRole("button", { name: "Keep current image" }),
        );

        expect(
            screen.getByAltText("Service cover preview"),
        ).toHaveAttribute(
            "src",
            "https://example.com/service-cover.jpg",
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Save changes" }),
        );

        await waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith(
                expect.any(Object),
                {
                    imageFile: null,
                    removeImage: false,
                },
            );
        });
    });

    it("locks service details while keeping image controls available", () => {
        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                initialImageUrl="https://example.com/service-cover.jpg"
                detailsLocked
                submitLabel="Retry image update"
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        expect(
            screen.getByRole("combobox", { name: "Service category" }),
        ).toBeDisabled();

        expect(
            screen.getByRole("textbox", { name: /service name/i }),
        ).toBeDisabled();

        expect(
            screen.getByRole("textbox", { name: /description/i }),
        ).toBeDisabled();

        expect(
            screen.getByRole("spinbutton", { name: /duration/i }),
        ).toBeDisabled();

        expect(
            screen.getByRole("spinbutton", { name: /price/i }),
        ).toBeDisabled();

        expect(
            screen.getByLabelText("Service cover image"),
        ).toBeEnabled();

        expect(
            screen.getByRole("button", { name: "Remove image" }),
        ).toBeEnabled();

        expect(
            screen.getByRole("button", { name: "Retry image update" }),
        ).toBeEnabled();
    });

    it("revokes the previous preview URL when another image is selected", () => {
        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        const imageInput = screen.getByLabelText("Service cover image");

        fireEvent.change(imageInput, {
            target: { files: [createImageFile("first.png")] },
        });

        fireEvent.change(imageInput, {
            target: { files: [createImageFile("second.png")] },
        });

        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-image");
    });

    it("revokes the preview URL when the selected image is cleared", () => {
        render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        fireEvent.change(screen.getByLabelText("Service cover image"), {
            target: { files: [createImageFile()] },
        });

        fireEvent.click(
            screen.getByRole("button", { name: "Clear selection" }),
        );

        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-image");
    });

    it("revokes the preview URL when the form unmounts", () => {
        const { unmount } = render(
            <ProfessionalServiceForm
                initialValues={initialValues}
                onSubmit={vi.fn().mockResolvedValue(undefined)}
            />,
        );

        fireEvent.change(screen.getByLabelText("Service cover image"), {
            target: { files: [createImageFile()] },
        });

        unmount();

        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-image");
    });
});
