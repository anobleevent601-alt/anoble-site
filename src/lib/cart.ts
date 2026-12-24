import type { Product } from "@/lib/rms/types";

/** Same shape as the browser cart's CartProduct (see QuoteProvider). */
export const toCartProductServer = (p: Product) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  price: p.price,
  size: p.size,
  department: p.department,
  accessories: p.accessories,
  category: p.category,
  image: p.images[0],
});
