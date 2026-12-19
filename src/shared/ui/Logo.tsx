import Image from "next/image";
import { logoImage } from "@/shared/assets";
import { cn } from "@/shared/lib";

export function Logo({ name, className }: { name: string; className?: string }) {
  const split = name.lastIndexOf(" ");
  const lines = split === -1 ? [name] : [name.slice(0, split), name.slice(split + 1)];

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <Image src={logoImage} alt="" width={40} height={40} className="size-10 shrink-0" />
      <span
        className={cn(
          "font-display font-bold tracking-wide text-white",
          lines.length > 1 ? "text-[22px] leading-[0.95]" : "text-3xl leading-none",
        )}
      >
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
    </span>
  );
}
