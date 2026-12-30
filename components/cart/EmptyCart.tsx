import Image from "next/image";
import Link from "next/link";

export function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 py-10 text-center">
      <div className="blob blob-spin relative grid size-52 place-items-center bg-bubble">
        <Image src="/images/products/strawberry-hibiscus-angle.webp" alt="" width={220} height={220} className="float w-44" />
      </div>
      <p className="title text-3xl">Nothing fizzing yet</p>
      <p className="max-w-[26ch] text-plum/80">Pick a flavour and it will show up here.</p>
      <Link href="/shop" onClick={onNavigate} className="btn btn-grape">
        Shop the flavours
      </Link>
    </div>
  );
}
