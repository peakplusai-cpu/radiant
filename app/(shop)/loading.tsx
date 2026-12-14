import { CatalogSkeleton, RouteLoading } from "@/components/Skeletons";

export default function HomeLoading() {
  return (
    <RouteLoading>
      <CatalogSkeleton count={4} />
    </RouteLoading>
  );
}
