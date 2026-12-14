import { formatPhone } from "@/lib/format";

export function NamePhone({ name, phone }: { name: string; phone: string }) {
  return (
    <div className="min-w-0 flex-1 overflow-hidden">
      <div className="-ml-6 flex flex-wrap items-center gap-y-0.5 [&>*]:relative [&>*]:pl-6 [&>*]:before:absolute [&>*]:before:left-2.5 [&>*]:before:font-normal [&>*]:before:text-muted/60 [&>*]:before:content-['|']">
        <h2 className="max-w-full truncate text-[1.0625rem] font-semibold leading-6">{name}</h2>
        <p className="h-6 shrink-0 whitespace-nowrap text-[0.9375rem] font-semibold leading-6 tabular-nums tracking-wide">{formatPhone(phone)}</p>
      </div>
    </div>
  );
}
