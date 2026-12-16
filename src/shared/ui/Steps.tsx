import type { ReactNode } from "react";
import { cn } from "@/shared/lib";

export type StepItem = {
  title: string;
  text: string;
  extra?: ReactNode;
};

export function Steps({ items, columns = 3 }: { items: readonly StepItem[]; columns?: 3 | 4 }) {
  return (
    <ol className={cn("grid gap-10", columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3")}>
      {items.map((item, index) => (
        <li key={item.title}>
          <span className="slot">{index + 1}</span>
          <h3 className="mt-4 font-display text-2xl font-medium leading-tight text-white">{item.title}</h3>
          <p className="mt-2 leading-7 text-body">{item.text}</p>
          {item.extra ? <div className="mt-5">{item.extra}</div> : null}
        </li>
      ))}
    </ol>
  );
}
