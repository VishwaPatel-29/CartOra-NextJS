import Link from "next/link";

type EmptyStateProps = {
  icon?: string;
  title: string;
  description: string;
  buttonText?: string;
  buttonLink?: string;
};

export default function EmptyState({
  icon = "◇",
  title,
  description,
  buttonText = "Continue Shopping",
  buttonLink = "/",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-[#e8e7df] bg-white px-6 py-16 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#edf3ed] text-4xl text-[#173f35]">
        {icon}
      </div>

      <h2 className="mt-6 text-2xl font-bold text-[#173f35]">
        {title}
      </h2>

      <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
        {description}
      </p>

      <Link
        href={buttonLink}
        className="mt-7 rounded-full bg-[#173f35] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#245b4c]"
      >
        {buttonText}
      </Link>
    </div>
  );
}