export default function Watermark() {
  if (process.env.NEXT_PUBLIC_WATERMARK === "false") return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-4 right-4 select-none -rotate-6 text-[10px] uppercase tracking-wide text-[#EDEDED] opacity-20"
    >
      Ghadir Shaar Photography
    </span>
  );
}
