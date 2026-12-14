import { CartSkeleton, RouteLoading } from "@/components/Skeletons";

export default function CartLoading() {
  return (
    <RouteLoading>
      <main className="page narrow">
        <div className="title-block">
          <span className="eyebrow">購物袋</span>
          <h1>購物袋</h1>
        </div>
        <CartSkeleton />
      </main>
    </RouteLoading>
  );
}
