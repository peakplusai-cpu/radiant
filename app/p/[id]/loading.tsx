import { ProductSkeleton, RouteLoading } from "@/components/Skeletons";

export default function ProductLoading() {
  return (
    <RouteLoading>
      <ProductSkeleton />
    </RouteLoading>
  );
}
