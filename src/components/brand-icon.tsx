import type { BrandLogo } from "@/lib/brands";

export function BrandIcon({ brand }: { brand: BrandLogo }) {
  const size = brand.viewBox / brand.scale;
  const offset = (brand.viewBox - size) / 2;
  return (
    <svg
      viewBox={`${offset} ${offset} ${size} ${size}`}
      className="size-full"
      style={{ backgroundColor: brand.background }}
      aria-hidden="true"
    >
      {brand.paths.map((path) => (
        <path key={path.d} d={path.d} fill={path.fill} />
      ))}
    </svg>
  );
}
