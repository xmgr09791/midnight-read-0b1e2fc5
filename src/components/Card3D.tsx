import { useMouseTilt } from "@/hooks/useMouseTilt";
import { cn } from "@/lib/utils";

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  glowOnHover?: boolean;
}

const Card3D = ({ children, className, glowOnHover = true }: Card3DProps) => {
  const { transform, handleMouseMove, handleMouseLeave } = useMouseTilt(10);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "transition-all duration-300 ease-out will-change-transform",
        glowOnHover && "hover:glow-gold",
        className
      )}
      style={{ transform, transformStyle: "preserve-3d" }}
    >
      {children}
    </div>
  );
};

export default Card3D;
