"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { ImagePlus, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import {
    AnimatePresence,
    motion,
    useReducedMotion,
    type Variants,
} from "motion/react";

import type { ProfessionalService } from "@/lib/api/professional-services.api";
import { useDeactivateProfessionalService } from "@/hooks/professional/use-deactivate-professional-service";
import { useUpdateProfessionalService } from "@/hooks/professional/use-update-professional-service";
import { useProfessionalServiceImage } from "@/hooks/professional/use-professional-service-image";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    ProfessionalServiceForm,
    type ProfessionalServiceImageChanges,
} from "@/components/professional/services/professional-service-form";
import type { ProfessionalServiceFormValues } from "@/schemas/professional/professional-service.schema";
import { formatPrice } from "@/lib/utils/booking-formatters";

const EASE = [0.22, 1, 0.36, 1] as const;

type ProfessionalServiceListProps = {
    services: ProfessionalService[];
    isLoading: boolean;
    isError: boolean;
};

type DialogMode = "edit" | "deactivate" | null;

function getErrorMessage(
    error: unknown,
    action: "update" | "deactivate",
): string {
    if (isAxiosError<{ message?: unknown }>(error)) {
        const message = error.response?.data?.message;

        if (typeof message === "string") {
            return message;
        }
    }

    return action === "update"
        ? "We couldn't update this service. Please try again."
        : "We couldn't deactivate this service. Please try again.";
}

export function ProfessionalServiceList({
    services,
    isLoading,
    isError,
}: ProfessionalServiceListProps) {
    const reduce = useReducedMotion();

    const [selectedService, setSelectedService] =
        useState<ProfessionalService | null>(null);
    const [dialogMode, setDialogMode] = useState<DialogMode>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Tracks a successful details update when the image operation needs retrying.
    const [pendingUpdatedServiceId, setPendingUpdatedServiceId] =
        useState<string | null>(null);

    const deactivateService = useDeactivateProfessionalService();
    const updateService = useUpdateProfessionalService();
    const serviceImage = useProfessionalServiceImage();

    function openDialog(service: ProfessionalService, mode: DialogMode) {
        setSelectedService(service);
        setDialogMode(mode);
        setErrorMessage(null);
        setPendingUpdatedServiceId(null);
    }

    function closeDialog() {
        if (
            deactivateService.isPending ||
            updateService.isPending ||
            serviceImage.isPending
        ) {
            return;
        }

        setSelectedService(null);
        setDialogMode(null);
        setErrorMessage(null);
        setPendingUpdatedServiceId(null);
    }

    async function handleDeactivate() {
        if (!selectedService) return;

        setErrorMessage(null);

        try {
            await deactivateService.mutateAsync(selectedService.service_id);
            setSelectedService(null);
            setDialogMode(null);
        } catch (error: unknown) {
            setErrorMessage(getErrorMessage(error, "deactivate"));
        }
    }

    async function handleUpdateService(
        values: ProfessionalServiceFormValues,
        imageChanges: ProfessionalServiceImageChanges,
    ) {
        if (!selectedService) return;

        setErrorMessage(null);

        let serviceId = pendingUpdatedServiceId;

        try {
            // Only update the service details if they haven't already been saved.
            if (!serviceId) {
                const { categoryId, ...serviceValues } = values;

                await updateService.mutateAsync({
                    serviceId: selectedService.service_id,
                    input: {
                        ...serviceValues,
                        description: values.description.trim() || null,
                        ...(categoryId !== (selectedService.category_id ?? "")
                            ? { categoryId }
                            : {}),
                    },
                });

                serviceId = selectedService.service_id;
                setPendingUpdatedServiceId(serviceId);
            }

            // Replace the current image if a new file was selected.
            if (imageChanges.imageFile) {
                await serviceImage.mutateAsync({
                    action: "upload",
                    serviceId,
                    file: imageChanges.imageFile,
                });
            } else if (imageChanges.removeImage) {
                // Remove the existing image only when explicitly requested.
                await serviceImage.mutateAsync({
                    action: "delete",
                    serviceId,
                });
            }

            setSelectedService(null);
            setDialogMode(null);
            setPendingUpdatedServiceId(null);
        } catch (error: unknown) {
            if (serviceId) {
                setErrorMessage(
                    "Your service details were saved, but the cover image couldn't be updated. Submit again to retry the image operation.",
                );
            } else {
                setErrorMessage(getErrorMessage(error, "update"));
            }
        }
    }

    if (isLoading) {
        return (
            <div
                role="status"
                aria-live="polite"
                className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
                <span className="sr-only">Loading your services...</span>

                {Array.from({ length: 3 }, (_, index) => (
                    <div
                        key={index}
                        aria-hidden="true"
                        className="h-64 animate-pulse rounded-xl bg-muted/50 motion-reduce:animate-none"
                    />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div
                role="alert"
                className="mt-10 rounded-xl border border-destructive/30 bg-destructive/5 p-6"
            >
                <p className="font-medium">Couldn&apos;t load your services.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                    Please refresh the page and try again.
                </p>
            </div>
        );
    }

    if (services.length === 0) {
        return (
            <div className="mt-10 rounded-2xl bg-secondary px-8 py-12">
                <h2 className="text-lg font-semibold tracking-tight">
                    No services yet
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                    Add your first service to let customers discover what you
                    offer and book an appointment.
                </p>
            </div>
        );
    }

    // Cards fade in one after another; a deactivated card fades out.
    const grid: Variants = {
        hidden: {},
        show: { transition: { staggerChildren: reduce ? 0 : 0.06 } },
    };

    const card: Variants = {
        hidden: { opacity: 0, y: reduce ? 0 : 12 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: reduce ? 0 : 0.5, ease: EASE },
        },
        exit: {
            opacity: 0,
            transition: { duration: reduce ? 0 : 0.2 },
        },
    };

    const initialValues: ProfessionalServiceFormValues | undefined =
        selectedService
            ? {
                  categoryId: selectedService.category_id ?? "",
                  name: selectedService.name,
                  description: selectedService.description ?? "",
                  durationMinutes: selectedService.duration_minutes,
                  price: Number(selectedService.price),
              }
            : undefined;

    return (
        <>
            <motion.div
                className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                variants={grid}
                initial="hidden"
                animate="show"
            >
                <AnimatePresence mode="popLayout">
                    {services.map((service) => (
                        <motion.article
                            key={service.service_id}
                            layout
                            variants={card}
                            exit="exit"
                            transition={{
                                layout: {
                                    duration: reduce ? 0 : 0.4,
                                    ease: EASE,
                                },
                            }}
                            className="flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-300 hover:border-foreground/25 motion-reduce:transition-none"
                        >
                            <div className="relative aspect-video bg-secondary">
                                {service.image_url ? (
                                    <Image
                                        src={service.image_url}
                                        alt={`${service.name} cover`}
                                        fill
                                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex size-full items-center justify-center text-muted-foreground/60">
                                        <ImagePlus
                                            size={28}
                                            aria-hidden="true"
                                        />
                                        <span className="sr-only">
                                            No cover image
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-1 flex-col p-6">
                                {service.category_name && (
                                    <p className="text-xs text-muted-foreground">
                                        {service.category_name}
                                    </p>
                                )}

                                <h2 className="mt-1 font-semibold">
                                    {service.name}
                                </h2>

                                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                                    {service.description ||
                                        "No description provided."}
                                </p>

                                <div className="mt-6 flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        {service.duration_minutes} minutes
                                    </span>

                                    <span className="font-semibold tabular-nums">
                                        {formatPrice(service.price)}
                                    </span>
                                </div>

                                <div className="mt-auto flex justify-end gap-2 pt-6">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            openDialog(service, "edit")
                                        }
                                    >
                                        <Pencil
                                            size={15}
                                            aria-hidden="true"
                                        />
                                        Edit
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            openDialog(service, "deactivate")
                                        }
                                    >
                                        <Trash2
                                            size={15}
                                            aria-hidden="true"
                                        />
                                        Deactivate
                                    </Button>
                                </div>
                            </div>
                        </motion.article>
                    ))}
                </AnimatePresence>
            </motion.div>

            <Dialog
                open={dialogMode !== null}
                onOpenChange={(open) => {
                    if (!open) closeDialog();
                }}
            >
                <DialogContent
                    className={
                        dialogMode === "edit"
                            ? "max-h-[90vh] max-w-xl overflow-y-auto"
                            : undefined
                    }
                >
                    {dialogMode === "edit" &&
                        selectedService &&
                        initialValues && (
                            <>
                                <DialogHeader>
                                    <DialogTitle>Edit service</DialogTitle>
                                    <DialogDescription>
                                        Update the details customers see when
                                        they discover and book this service.
                                    </DialogDescription>
                                </DialogHeader>

                                <ProfessionalServiceForm
                                    key={selectedService.service_id}
                                    initialValues={initialValues}
                                    initialImageUrl={selectedService.image_url}
                                    currentCategory={
                                        selectedService.category_id
                                            ? {
                                                id: selectedService.category_id,
                                                name:
                                                    selectedService.category_name ??
                                                    "Current category",
                                            }
                                            : undefined
                                    }
                                    onSubmit={handleUpdateService}
                                    submitLabel={
                                        pendingUpdatedServiceId
                                            ? "Retry image update"
                                            : "Save changes"
                                    }
                                    errorMessage={errorMessage}
                                    detailsLocked={Boolean(pendingUpdatedServiceId)}
                                />
                            </>
                        )}

                    {dialogMode === "deactivate" && selectedService && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Deactivate service?</DialogTitle>
                                <DialogDescription>
                                    Customers will no longer be able to book{" "}
                                    <strong>{selectedService.name}</strong>. The
                                    service record will be retained.
                                </DialogDescription>
                            </DialogHeader>

                            {errorMessage && (
                                <p
                                    role="alert"
                                    className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                                >
                                    {errorMessage}
                                </p>
                            )}

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={deactivateService.isPending}
                                    onClick={closeDialog}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={deactivateService.isPending}
                                    onClick={handleDeactivate}
                                >
                                    {deactivateService.isPending
                                        ? "Deactivating..."
                                        : "Confirm deactivation"}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}