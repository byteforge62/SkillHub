import { cn } from "@/lib/cn";

const variantStyles = {
  surface: "bg-surface border border-line",
  glass: "bg-surface border border-line",
  sage: "bg-sage border border-transparent",
  sageSoft: "bg-sage-soft border border-transparent",
  forest: "bg-forest-deep text-text-on-dark border border-white/10",
  plain: "bg-transparent",
};

/**
 * Container for genuinely grouped content. Deliberately flat: a hairline and
 * one radius step, no stacked shadows — cards should not compete with course
 * titles or progress numbers for attention.
 */
export const Card = ({
  children,
  className,
  variant = "surface",
  as: Component = "div",
  padded = true,
  ...props
}) => (
  <Component
    className={cn(
      "relative rounded-[12px]",
      padded && "p-5 sm:p-6",
      variantStyles[variant] ?? variantStyles.surface,
      className,
    )}
    {...props}
  >
    {children}
  </Component>
);

export const GlassCard = (props) => <Card {...props} variant="glass" />;
export const BentoCard = (props) => <Card {...props} />;
export const ForestCard = (props) => <Card {...props} variant="forest" />;

export default Card;
