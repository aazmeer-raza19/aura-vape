interface SectionTitleProps {
  title: string;
  variant?: "default" | "bold";
  compact?: boolean;
}

export default function SectionTitle({
  title,
  variant = "default",
  compact = false,
}: SectionTitleProps) {
  const isBold = variant === "bold";

  return (
    <div className={`section-title-wrap section-title-animated ${compact ? "mb-8" : "mb-14"}`}>
      <div className="section-title-line section-title-line-left" />
      <div className="section-title-center">
        <span className="diamond-sm diamond-pulse" />
        <h2
          className={
            isBold
              ? "font-sans text-base font-bold uppercase tracking-[0.1em] text-foreground sm:text-lg md:text-xl lg:text-2xl"
              : "font-display text-2xl italic text-gold-light sm:text-3xl md:text-4xl"
          }
        >
          {title}
        </h2>
        <span className="diamond-sm diamond-pulse" />
      </div>
      <div className="section-title-line section-title-line-right" />
    </div>
  );
}
