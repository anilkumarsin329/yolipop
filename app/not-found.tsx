import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell flex min-h-svh flex-col items-center justify-center gap-6 pt-28 pb-44 text-center">
      <Image src="/images/products/strawberry-hibiscus-angle.webp" alt="" width={1200} height={1200} sizes="280px" className="float w-60" />
      <h1 className="display display-md text-grape">This page went flat.</h1>
      <p className="text-lg">The link may be old or mistyped.</p>
      <Link href="/shop" className="btn btn-grape">
        Shop the flavours
      </Link>
    </div>
  );
}
