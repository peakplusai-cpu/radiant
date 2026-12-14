function MastheadShell() {
  return (
    <header className="masthead" aria-hidden="true">
      <div className="masthead-inner">
        <nav className="mast-nav" />
        <span className="brand-logo">
          <img src="/logo-mark.png" alt="" width={56} height={56} />
        </span>
        <div className="mast-tools" />
      </div>
    </header>
  );
}

export function CatalogSkeleton({ count = 4, flush = false }: { count?: number; flush?: boolean }) {
  const cards = Math.max(1, count);
  return (
    <main className="page catalog-skeleton" aria-busy="true" aria-label="載入商品">
      <div className={`toolbar${flush ? " flush" : ""}`} aria-hidden="true">
        <div className="sortbar">
          <span className="skel-chip" />
          <span className="skel-chip" />
          <span className="skel-chip" />
          <span className="skel-chip wide" />
        </div>
        <div className="finder">
          <span className="skel-field" />
        </div>
      </div>
      <div className="cats" aria-hidden="true">
        <span className="skel-chip" />
        <span className="skel-chip" />
        <span className="skel-chip wide" />
      </div>
      <section className="grid" aria-hidden="true">
        {Array.from({ length: cards }, (_, index) => (
          <div className="card" key={index}>
            <div className="frame skel-block" />
            <div className="card-body">
              <div className="skel-line" />
              <div className="skel-line short" />
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

export function ProductSkeleton() {
  return (
    <main className="page" aria-busy="true" aria-label="載入商品">
      <div className="crumbs" aria-hidden="true">
        <span className="skel-line short" />
      </div>
      <div className="product" aria-hidden="true">
        <div className="gallery">
          <div className="thumbs">
            <div className="thumb skel-block" />
            <div className="thumb skel-block" />
          </div>
          <div className="frame skel-block" />
        </div>
        <div>
          <div className="skel-line short" />
          <div className="skel-line" />
          <div className="skel-line price" />
          <div className="skel-line short" />
        </div>
      </div>
    </main>
  );
}

export function CartSkeleton() {
  return (
    <div className="cart-grid" aria-busy="true" aria-label="載入購物袋">
      <div aria-hidden="true">
        {[0, 1].map((key) => (
          <div className="line" key={key}>
            <div className="frame skel-block" />
            <div>
              <div className="skel-line" />
              <div className="skel-line short" />
            </div>
            <div className="skel-line short" />
          </div>
        ))}
      </div>
      <aside className="summary" aria-hidden="true">
        <div className="skel-line" />
        <div className="skel-line" />
        <div className="skel-line short" />
        <div className="skel-block skel-btn" />
      </aside>
    </div>
  );
}

export function RouteLoading({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <MastheadShell />
      {children}
    </>
  );
}
