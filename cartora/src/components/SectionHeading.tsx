type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={`mb-8 ${
        align === "center" ? "text-center" : "text-left"
      }`}
    >
      {eyebrow && (
        <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
          {eyebrow}
        </p>
      )}

      <h2 className="text-3xl font-bold tracking-tight text-[#173f35] md:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mt-3 text-sm leading-7 text-gray-500 md:text-base">
          {description}
        </p>
      )}
    </div>
  );
}