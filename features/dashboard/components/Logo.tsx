import { cn } from "@/lib/utils";
import { LogoIcon } from "./LogoIcon";
interface LogoProps {
  className?: string;
  textClassName?: string;
  iconClassName?: string;
  variant?: "default" | "sidebar";
}

export const Logo = ({
  className,
  textClassName,
  iconClassName,
  variant = "default",
}: LogoProps) => {
  const isSidebar = variant === "sidebar";

  // Healthy Foods brand logo, as supplied (background removed).
  return (
    <div className={cn(className, "flex items-center text-left")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/healthy-foods-logo.png"
        alt="Healthy Foods"
        width={772}
        height={284}
        className={cn("w-auto shrink-0", isSidebar ? "h-7" : "h-12", iconClassName, textClassName && "")}
      />
    </div>
  );};

export { LogoIcon };
