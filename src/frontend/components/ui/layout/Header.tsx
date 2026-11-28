import Link from "next/link";

export function Header() {
  return (
    <header className="flex items-center justify-between min-h-[64px] pt-4 pb-2">
      <Link
        href="/"
        className="inline-flex items-baseline gap-[2px] text-text text-[1.75rem]  font-extrabold  leading-none tracking-[-0.04em] no-underline"
      >
        coy
        <span className="w-[0.32em] h-[0.32em] rounded-full bg-pink" />
      </Link>
    </header>
  );
}
