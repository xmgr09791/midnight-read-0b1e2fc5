import { Play, FileDown, Star } from "lucide-react";
import { Link } from "react-router-dom";

interface ProductCardProps {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  type: "course" | "template" | "ebook";
  rating: number;
  students?: number;
  image?: string;
}

const typeLabels = {
  course: { label: "Course", icon: Play },
  template: { label: "Template", icon: FileDown },
  ebook: { label: "E-Book", icon: FileDown },
};

const ProductCard = ({ id, title, description, price, originalPrice, type, rating, students }: ProductCardProps) => {
  const TypeIcon = typeLabels[type].icon;

  return (
    <Link to={`/product/${id}`} className="group block">
      <div className="bg-gradient-card rounded-xl border border-border hover:border-gold/30 transition-all duration-300 overflow-hidden shine-effect">
        {/* Image placeholder */}
        <div className="h-44 bg-secondary relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
          <div className="absolute inset-0 bg-secondary transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/90 text-primary-foreground text-xs font-semibold">
              <TypeIcon size={12} />
              {typeLabels[type].label}
            </span>
          </div>
        </div>

        <div className="p-5">
          <h3 className="font-display font-semibold text-foreground mb-1 group-hover:text-gradient-gold transition-colors line-clamp-1">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{description}</p>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-primary text-primary" />
              <span className="text-sm font-medium text-foreground">{rating}</span>
            </div>
            {students && (
              <span className="text-xs text-muted-foreground">({students} students)</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-lg text-foreground">₹{price.toLocaleString()}</span>
            {originalPrice && (
              <span className="text-sm text-muted-foreground line-through">₹{originalPrice.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
