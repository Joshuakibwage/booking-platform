import Image from "next/image";
import Link from "next/link";
import { ImagePlus } from "lucide-react";

import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { PublicService } from "@/lib/api/public-discovery.api";
import { formatPrice } from "@/lib/utils/booking-formatters";

type PublicServiceCardProps = {
    service: PublicService;
};

export function PublicServiceCard({ service }: PublicServiceCardProps) {
    return (
        <Card className="h-full gap-0 overflow-hidden py-0 transition-colors duration-300 hover:border-foreground/25 motion-reduce:transition-none">
            <div className="relative aspect-video w-full bg-muted">
                {service.image_url ? (
                    <Image
                        src={service.image_url}
                        alt={service.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground/50">
                        <ImagePlus
                            aria-hidden="true"
                            className="size-8"
                            strokeWidth={1.25}
                        />
                        <span className="sr-only">
                            No cover image available
                        </span>
                    </div>
                )}
            </div>

            <CardHeader className="gap-1 px-6 pt-6">
                {service.category_name && (
                    <p className="text-xs text-muted-foreground">
                        {service.category_name}
                    </p>
                )}

                <CardTitle className="text-base">{service.name}</CardTitle>

                <p className="text-sm text-muted-foreground">
                    By {service.professional_name}
                </p>

                {service.description && (
                    <CardDescription className="mt-2 line-clamp-2">
                        {service.description}
                    </CardDescription>
                )}
            </CardHeader>

            <CardFooter className="mt-auto flex-col items-stretch gap-5 px-6 pb-6 pt-6">
                <div className="flex items-baseline justify-between gap-4">
                    <p className="text-lg font-semibold tabular-nums">
                        {formatPrice(service.price)}
                    </p>

                    <p className="text-sm text-muted-foreground">
                        {service.duration_minutes} min
                    </p>
                </div>

                <Button
                    nativeButton={false}
                    className="w-full"
                    render={<Link href={`/book/${service.service_id}`} />}
                >
                    Book now
                </Button>
            </CardFooter>
        </Card>
    );
}