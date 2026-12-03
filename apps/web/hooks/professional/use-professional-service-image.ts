
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
    deleteProfessionalServiceImage,
    uploadProfessionalServiceImage,
} from "@/lib/api/professional-services.api";
import { queryKeys } from "@/lib/query-keys";

type ServiceImageVariables =
    | {
          action: "upload";
          serviceId: string;
          file: File;
      }
    | {
          action: "delete";
          serviceId: string;
      };

export function useProfessionalServiceImage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variables: ServiceImageVariables) => {
            if (variables.action === "upload") {
                return uploadProfessionalServiceImage(
                    variables.serviceId,
                    variables.file,
                );
            }

            return deleteProfessionalServiceImage(variables.serviceId);
        },

        onSuccess: (_imageUrl, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.professional.services,
            });

            queryClient.invalidateQueries({
                queryKey: ["public", "services"],
            });

            queryClient.invalidateQueries({
                queryKey: queryKeys.public.service(variables.serviceId),
            });
        },
    });
}
