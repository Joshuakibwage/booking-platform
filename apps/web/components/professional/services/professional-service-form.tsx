
"use client";

import {
    useEffect,
    useId,
    useRef,
    useState,
    type ChangeEvent,
} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    AnimatePresence,
    motion,
    useReducedMotion,
    type Variants,
} from "motion/react";
import { ImagePlus, X } from "lucide-react";
import Image from "next/image";

import { AuthFormField } from "@/components/auth/auth-form-field";
import { Button } from "@/components/ui/button";
import { usePublicServiceCategories } from "@/hooks/public/use-public-service-categories";
import {
    professionalServiceSchema,
    type ProfessionalServiceFormValues,
} from "@/schemas/professional/professional-service.schema";

const EASE = [0.22, 1, 0.36, 1] as const;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
];

export type ProfessionalServiceImageChanges = {
    imageFile: File | null;
    removeImage: boolean;
};

type ProfessionalServiceFormProps = {
    initialValues?: ProfessionalServiceFormValues;
    initialImageUrl?: string | null;
    currentCategory?: {
        id: string;
        name: string;
    };
    onSubmit: (
        values: ProfessionalServiceFormValues,
        imageChanges: ProfessionalServiceImageChanges,
    ) => Promise<void>;
    submitLabel?: string;
    errorMessage?: string | null;
    detailsLocked?: boolean;
};

const defaultValues: ProfessionalServiceFormValues = {
    categoryId: "",
    name: "",
    description: "",
    durationMinutes: 30,
    price: 0,
};

/** Error text that eases in and out instead of popping. */
function FieldError({ id, message }: { id: string; message?: string }) {
    const reduce = useReducedMotion();

    return (
        <AnimatePresence initial={false}>
            {message && (
                <motion.p
                    key="error"
                    id={id}
                    role="alert"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                    className="overflow-hidden text-sm text-destructive"
                >
                    {message}
                </motion.p>
            )}
        </AnimatePresence>
    );
}

export function ProfessionalServiceForm({
    initialValues = defaultValues,
    initialImageUrl = null,
    currentCategory,
    onSubmit,
    submitLabel = "Create service",
    errorMessage,
    detailsLocked = false,
}: ProfessionalServiceFormProps) {
    const reduce = useReducedMotion();
    const formId = useId();

    const previewUrlRef = useRef<string | null>(null);

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [shouldRemoveImage, setShouldRemoveImage] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    // Free the preview's object URL when the form unmounts.
    useEffect(() => {
        return () => {
            if (previewUrlRef.current) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
        };
    }, []);

    // Sets the selected image and its preview together, releasing the old preview.
    function selectImage(file: File | null) {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
        }

        const nextPreviewUrl = file ? URL.createObjectURL(file) : null;

        previewUrlRef.current = nextPreviewUrl;
        setSelectedImage(file);
        setPreviewUrl(nextPreviewUrl);
    }

    const displayedImageUrl =
        previewUrl ?? (shouldRemoveImage ? null : initialImageUrl);

    const {
        data: categories = [],
        isLoading: isLoadingCategories,
        isError: isCategoriesError,
    } = usePublicServiceCategories();

    const isCurrentCategoryInactive =
        currentCategory !== undefined &&
        !categories.some(
            (category) => category.category_id === currentCategory.id,
        );

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ProfessionalServiceFormValues>({
        resolver: zodResolver(professionalServiceSchema),
        defaultValues: initialValues,
    });

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const input = event.currentTarget;
        const file = input.files?.[0];

        if (!file) return;

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setImageError("Choose a JPEG, PNG, WebP, or AVIF image.");
            input.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setImageError("The image must not exceed 5 MB.");
            input.value = "";
            return;
        }

        setImageError(null);
        setShouldRemoveImage(false);
        selectImage(file);

        // Allow selecting the same file again after clearing it.
        input.value = "";
    }

    function handleRemoveImage() {
        if (selectedImage) {
            selectImage(null);
            setImageError(null);
            return;
        }

        if (initialImageUrl) {
            setShouldRemoveImage(true);
            setImageError(null);
        }
    }

    function handleKeepImage() {
        setShouldRemoveImage(false);
        setImageError(null);
    }

    async function handleFormSubmit(values: ProfessionalServiceFormValues) {
        await onSubmit(values, {
            imageFile: selectedImage,
            removeImage: shouldRemoveImage,
        });
    }

    // Fields rise in one after another when the form mounts.
    const container: Variants = {
        hidden: {},
        show: {
            transition: {
                staggerChildren: reduce ? 0 : 0.06,
                delayChildren: reduce ? 0 : 0.05,
            },
        },
    };

    const item: Variants = {
        hidden: { opacity: 0, y: reduce ? 0 : 10 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: reduce ? 0 : 0.45, ease: EASE },
        },
    };

    const categoriesUnavailable =
        isLoadingCategories || isCategoriesError || categories.length === 0;

    return (
        <motion.form
            onSubmit={handleSubmit(handleFormSubmit)}
            className="space-y-5"
            variants={container}
            initial="hidden"
            animate="show"
        >
            {/* Optional service cover image */}
            <motion.div variants={item} className="space-y-2">
                <label
                    htmlFor={`${formId}-image`}
                    className="text-sm font-medium"
                >
                    Service cover image
                </label>

                <div className="overflow-hidden rounded-xl border border-border">
                    <div className="relative aspect-video bg-secondary">
                        {displayedImageUrl ? (
                            <Image
                                src={displayedImageUrl}
                                alt="Service cover preview"
                                fill
                                sizes="(min-width: 640px) 36rem, 100vw"
                                // Local previews are blob: URLs, which the image optimizer can't fetch.
                                unoptimized={Boolean(previewUrl)}
                                className="object-cover"
                            />
                        ) : (
                            <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                                <ImagePlus size={28} aria-hidden="true" />
                                <span className="text-sm">
                                    No cover image selected
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 p-3">
                        <label
                            htmlFor={`${formId}-image`}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
                        >
                            <ImagePlus size={16} aria-hidden="true" />
                            {selectedImage || initialImageUrl
                                ? "Choose another image"
                                : "Choose image"}
                        </label>

                        <input
                            id={`${formId}-image`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            onChange={handleImageChange}
                            className="sr-only"
                        />

                        {shouldRemoveImage ? (
                            <button
                                type="button"
                                onClick={handleKeepImage}
                                className="text-sm text-muted-foreground underline underline-offset-4"
                            >
                                Keep current image
                            </button>
                        ) : selectedImage || initialImageUrl ? (
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="inline-flex items-center gap-1 text-sm text-destructive"
                            >
                                <X size={15} aria-hidden="true" />
                                {selectedImage
                                    ? "Clear selection"
                                    : "Remove image"}
                            </button>
                        ) : null}
                    </div>
                </div>

                <p className="text-xs text-muted-foreground">
                    Optional. Use JPEG, PNG, WebP, or AVIF, up to 5 MB. A 16:9
                    image works best.
                </p>

                <FieldError
                    id={`${formId}-image-error`}
                    message={imageError ?? undefined}
                />
            </motion.div>

            {detailsLocked && (
                <p className="text-sm text-muted-foreground">
                    Your service details have already been saved. You can now
                    retry the cover image operation or finish without an image
                    change.
                </p>
            )}

            {/* Service details */}
            <fieldset
                disabled={detailsLocked}
                className="min-w-0 space-y-5 border-0 p-0 disabled:opacity-70"
            >
                {/* Service category */}
                <motion.div variants={item} className="space-y-2">
                    <label htmlFor="categoryId" className="text-sm font-medium">
                        Service category
                    </label>

                    <select
                        id="categoryId"
                        {...register("categoryId")}
                        disabled={categoriesUnavailable}
                        aria-invalid={Boolean(errors.categoryId)}
                        aria-describedby={
                            errors.categoryId ? "category-error" : undefined
                        }
                        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <option value="">
                            {isLoadingCategories
                                ? "Loading categories..."
                                : "Select a category"}
                        </option>

                        {isCurrentCategoryInactive && currentCategory && (
                            <option value={currentCategory.id}>
                                {currentCategory.name} (inactive)
                            </option>
                        )}

                        {categories.map((category) => (
                            <option
                                key={category.category_id}
                                value={category.category_id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    {isCategoriesError && (
                        <p role="alert" className="text-sm text-destructive">
                            We couldn&apos;t load categories. Please try again.
                        </p>
                    )}

                    {!isLoadingCategories &&
                        !isCategoriesError &&
                        categories.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                No service categories are currently available.
                            </p>
                        )}

                    <FieldError
                        id="category-error"
                        message={errors.categoryId?.message}
                    />
                </motion.div>

                {/* Service name */}
                <motion.div variants={item}>
                    <AuthFormField
                        id="name"
                        label="Service name"
                        placeholder="e.g. Haircut and styling"
                        registration={register("name")}
                        error={errors.name?.message}
                    />
                </motion.div>

                {/* Description */}
                <motion.div variants={item} className="space-y-2">
                    <label
                        htmlFor="description"
                        className="text-sm font-medium"
                    >
                        Description
                    </label>

                    <textarea
                        id="description"
                        rows={4}
                        placeholder="Describe what customers can expect from this service."
                        {...register("description")}
                        aria-invalid={Boolean(errors.description)}
                        aria-describedby={
                            errors.description
                                ? "description-error"
                                : undefined
                        }
                        className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
                    />

                    <FieldError
                        id="description-error"
                        message={errors.description?.message}
                    />
                </motion.div>

                {/* Duration and price */}
                <motion.div
                    variants={item}
                    className="grid gap-5 sm:grid-cols-2"
                >
                    <div className="space-y-2">
                        <label
                            htmlFor="durationMinutes"
                            className="text-sm font-medium"
                        >
                            Duration (minutes)
                        </label>

                        <input
                            id="durationMinutes"
                            type="number"
                            min="1"
                            step="1"
                            {...register("durationMinutes", {
                                valueAsNumber: true,
                            })}
                            aria-invalid={Boolean(errors.durationMinutes)}
                            aria-describedby={
                                errors.durationMinutes
                                    ? "duration-error"
                                    : undefined
                            }
                            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
                        />

                        <FieldError
                            id="duration-error"
                            message={errors.durationMinutes?.message}
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="price" className="text-sm font-medium">
                            Price
                        </label>

                        <input
                            id="price"
                            type="number"
                            min="0"
                            step="0.01"
                            {...register("price", {
                                valueAsNumber: true,
                            })}
                            aria-invalid={Boolean(errors.price)}
                            aria-describedby={
                                errors.price ? "price-error" : undefined
                            }
                            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
                        />

                        <FieldError
                            id="price-error"
                            message={errors.price?.message}
                        />
                    </div>
                </motion.div>
            </fieldset>

            {/* Server-side form error */}
            <AnimatePresence initial={false}>
                {errorMessage && (
                    <motion.p
                        key="form-error"
                        role="alert"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                        className="overflow-hidden rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                    >
                        {errorMessage}
                    </motion.p>
                )}
            </AnimatePresence>

            {/* Submit */}
            <motion.div variants={item}>
                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || categoriesUnavailable}
                >
                    {isSubmitting ? "Saving..." : submitLabel}
                </Button>
            </motion.div>
        </motion.form>
    );
}
