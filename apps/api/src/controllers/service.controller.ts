
import type { NextFunction, Request, Response } from "express";
import {
    createService,
    deactivateService,
    deleteServiceImage,
    findActiveServicesByProfessionalId,
    updateService,
    updateServiceImage,
} from "../repositories/service.repository.js";
import { findProfessionalProfileIdByUserId } from "../repositories/professional-profile.repository.js";
import {
    validateCreateService,
    validateUpdateService,
} from "../validators/service.validator.js";
import { findActiveServiceCategoryById } from "../repositories/service-category.repository.js";

import {
    uploadServiceImage,
    deleteServiceImageAsset,
} from "../services/cloudinary.service.js";


export async function createServiceHandler(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const input = validateCreateService(req.body);

        if (!input) {
            return res.status(400).json({
                status: "error",
                message: "Invalid service input",
            });
        }

        const user = req.session.user;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Authentication required",
            });
        }

        const professionalId =
            await findProfessionalProfileIdByUserId(user.userId);

        if (!professionalId) {
            return res.status(403).json({
                status: "error",
                message: "Professional profile required",
            });
        }

        const category = await findActiveServiceCategoryById(
            input.categoryId,
        );

        if (!category) {
            return res.status(400).json({
                status: "error",
                message: "Invalid or inactive service category",
            });
        }

        const service = await createService({
            professionalId,
            ...input,
        });

        return res.status(201).json({
            status: "success",
            data: service,
        });
    } catch (error) {
        next(error);
    }
}

export async function updateServiceHandler(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const serviceId = req.params.serviceId;

        if (typeof serviceId !== "string" || !serviceId) {
            return res.status(400).json({
                status: "error",
                message: "Invalid service ID",
            });
        }

        const input = validateUpdateService(req.body);

        if (!input) {
            return res.status(400).json({
                status: "error",
                message: "Invalid service input",
            });
        }

        const user = req.session.user;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Authentication required",
            });
        }

        const professionalId =
            await findProfessionalProfileIdByUserId(user.userId);

        if (!professionalId) {
            return res.status(403).json({
                status: "error",
                message: "Professional profile required",
            });
        }

        if (input.categoryId !== undefined) {
            const category = await findActiveServiceCategoryById(
                input.categoryId,
            );

            if (!category) {
                return res.status(400).json({
                    status: "error",
                    message: "Invalid or inactive service category",
                });
            }
        }

        const service = await updateService({
            serviceId,
            professionalId,
            ...input,
        });

        if (!service) {
            return res.status(404).json({
                status: "error",
                message: "Service not found",
            });
        }

        return res.status(200).json({
            status: "success",
            data: service,
        });
    } catch (error) {
        next(error);
    }
}


export async function uploadServiceImageHandler(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const serviceId = req.params.serviceId;

        if (typeof serviceId !== "string" || !serviceId) {
            return res.status(400).json({
                status: "error",
                message: "Invalid service ID",
            });
        }

        const user = req.session.user;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Authentication required",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                status: "error",
                message: "Service image is required",
            });
        }

        const professionalId =
            await findProfessionalProfileIdByUserId(user.userId);

        if (!professionalId) {
            return res.status(403).json({
                status: "error",
                message: "Professional profile required",
            });
        }

        let uploadedImage;

        let updatedImage;

        try {
            uploadedImage = await uploadServiceImage(
                serviceId,
                req.file.buffer,
            );

            updatedImage = await updateServiceImage(
                serviceId,
                professionalId,
                uploadedImage.secureUrl,
                uploadedImage.publicId,
            );
        } catch (error) {
            if (uploadedImage) {
                try {
                    await deleteServiceImageAsset(uploadedImage.publicId);
                } catch (cleanupError) {
                    console.error("Failed to clean up uploaded service image", {
                        serviceId,
                        publicId: uploadedImage.publicId,
                        error: cleanupError,
                    });
                }
            }

            return next(error);
        }

        if (!updatedImage) {
            try {
                await deleteServiceImageAsset(uploadedImage.publicId);
            } catch (cleanupError) {
                console.error("Failed to clean up uploaded service image", {
                    serviceId,
                    publicId: uploadedImage.publicId,
                    error: cleanupError,
                });
            }

            return res.status(404).json({
                status: "error",
                message: "Service not found",
            });
        }

        if (
            updatedImage.previous_image_public_id &&
            updatedImage.previous_image_public_id !==
                uploadedImage.publicId
        ) {
            try {
                await deleteServiceImageAsset(
                    updatedImage.previous_image_public_id,
                );
            } catch (cleanupError) {
                console.error("Failed to delete previous service image", {
                    serviceId,
                    publicId: updatedImage.previous_image_public_id,
                    error: cleanupError,
                });
            }
        }

        return res.status(200).json({
            status: "success",
            data: {
                imageUrl: updatedImage.image_url,
            },
        });
    } catch (error) {
        next(error);
    }
}


export async function deleteServiceImageHandler(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const serviceId = req.params.serviceId;

        if (typeof serviceId !== "string" || !serviceId) {
            return res.status(400).json({
                status: "error",
                message: "Invalid service ID",
            });
        }

        const user = req.session.user;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Authentication required",
            });
        }

        const professionalId =
            await findProfessionalProfileIdByUserId(user.userId);

        if (!professionalId) {
            return res.status(403).json({
                status: "error",
                message: "Professional profile required",
            });
        }

        const deletedImage = await deleteServiceImage(
            serviceId,
            professionalId,
        );

        if (!deletedImage) {
            return res.status(404).json({
                status: "error",
                message: "Service not found or has no image",
            });
        }

        try {
            await deleteServiceImageAsset(
                deletedImage.previous_image_public_id,
            );
        } catch (cleanupError) {
            console.error("Failed to delete service image from Cloudinary", {
                serviceId,
                publicId: deletedImage.previous_image_public_id,
                error: cleanupError,
            });
        }

        return res.status(200).json({
            status: "success",
            data: {
                imageUrl: null,
            },
        });
    } catch (error) {
        next(error);
    }
}


export async function deactivateServiceHandler(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const serviceId = req.params.serviceId;

        if (typeof serviceId !== "string" || !serviceId) {
            return res.status(400).json({
                status: "error",
                message: "Invalid service ID",
            });
        }

        const user = req.session.user;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Authentication required",
            });
        }

        const professionalId =
            await findProfessionalProfileIdByUserId(user.userId);

        if (!professionalId) {
            return res.status(403).json({
                status: "error",
                message: "Professional profile required",
            });
        }

        const service = await deactivateService(serviceId, professionalId);

        if (!service) {
            return res.status(404).json({
                status: "error",
                message: "Service not found",
            });
        }

        return res.status(200).json({
            status: "success",
            data: service,
        });
    } catch (error) {
        next(error);
    }
}


export async function getProfessionalServicesHandler(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const user = req.session.user;

        if (!user) {
            return res.status(401).json({
                status: "error",
                message: "Authentication required",
            });
        }

        const professionalId =
            await findProfessionalProfileIdByUserId(user.userId);

        if (!professionalId) {
            return res.status(403).json({
                status: "error",
                message: "Professional profile required",
            });
        }

        const services =
            await findActiveServicesByProfessionalId(professionalId);

        return res.status(200).json({
            status: "success",
            data: services,
        });
    } catch (error) {
        next(error);
    }
}