
import { Router } from "express";
import type { Router as ExpressRouter } from "express";

import { getAvailability } from "../controllers/availability.controller.js";
import { getProfessionalBookings } from "../controllers/professional-bookings.controller.js";
import { getPublicProfessionalsHandler } from "../controllers/public-professional.controller.js";

import {
    createProfessionalProfileHandler,
    updateProfessionalProfileHandler,
    getProfessionalProfileHandler,
    getAuthenticatedProfessionalProfileHandler,
    uploadProfessionalProfileImageHandler,
} from "../controllers/professional-profile.controller.js";

import {
    createServiceHandler,
    getProfessionalServicesHandler,
    updateServiceHandler,
    deactivateServiceHandler,
    uploadServiceImageHandler,
    deleteServiceImageHandler,
} from "../controllers/service.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";

import {
    uploadProfileImage,
    uploadServiceImage,
} from "../middleware/profile-image-upload.middleware.js";

import {
    listWeeklyAvailabilityHandler,
    createWeeklyAvailabilityHandler,
    updateWeeklyAvailabilityHandler,
    deleteWeeklyAvailabilityHandler,
} from "../controllers/weekly-availability.controller.js";

import {
    listAvailabilityExceptionsHandler,
    createAvailabilityExceptionHandler,
    updateAvailabilityExceptionHandler,
    deleteAvailabilityExceptionHandler,
} from "../controllers/availability-exception.controller.js";

const router: ExpressRouter = Router();

// Public professional directory
router.get("/", getPublicProfessionalsHandler);

// Public professional routes
router.get("/:professionalId/availability", getAvailability);
router.get("/:professionalId/profile", getProfessionalProfileHandler);

// Professional bookings
router.get("/bookings", requireAuth, getProfessionalBookings);

// Professional profile
router.post("/profile", requireAuth, createProfessionalProfileHandler);

router.get(
    "/profile",
    requireAuth,
    getAuthenticatedProfessionalProfileHandler,
);

router.patch("/profile", requireAuth, updateProfessionalProfileHandler);

// Professional profile image
router.post(
    "/profile/image",
    requireAuth,
    uploadProfileImage,
    uploadProfessionalProfileImageHandler,
);

// Professional services
router.get("/services", requireAuth, getProfessionalServicesHandler);

router.post("/services", requireAuth, createServiceHandler);

router.patch("/services/:serviceId", requireAuth, updateServiceHandler);

router.post(
    "/services/:serviceId/image",
    requireAuth,
    uploadServiceImage,
    uploadServiceImageHandler,
);

router.delete(
    "/services/:serviceId/image",
    requireAuth,
    deleteServiceImageHandler,
);

router.patch(
    "/services/:serviceId/deactivate",
    requireAuth,
    deactivateServiceHandler,
);

// Weekly availability
router.get(
    "/weekly-availability",
    requireAuth,
    listWeeklyAvailabilityHandler,
);

router.post(
    "/weekly-availability",
    requireAuth,
    createWeeklyAvailabilityHandler,
);

router.patch(
    "/weekly-availability/:availabilityId",
    requireAuth,
    updateWeeklyAvailabilityHandler,
);

router.delete(
    "/weekly-availability/:availabilityId",
    requireAuth,
    deleteWeeklyAvailabilityHandler,
);

// Availability exceptions
router.get(
    "/exceptions",
    requireAuth,
    listAvailabilityExceptionsHandler,
);

router.post(
    "/exceptions",
    requireAuth,
    createAvailabilityExceptionHandler,
);

router.patch(
    "/exceptions/:exceptionId",
    requireAuth,
    updateAvailabilityExceptionHandler,
);

router.delete(
    "/exceptions/:exceptionId",
    requireAuth,
    deleteAvailabilityExceptionHandler,
);

export default router;
