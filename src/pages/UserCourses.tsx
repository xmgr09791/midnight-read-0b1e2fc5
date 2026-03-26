import { Link } from "react-router-dom";
import DashboardSidebar from "@/components/DashboardSidebar";
import AnimatedSection from "@/components/AnimatedSection";
import { BookOpen, Play, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const UserCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchCourses = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, products(id, title, image_url, category)")
        .eq("user_id", user.id)
        .eq("status", "completed");
      const purchased = (data || []).map((o: any) => o.products).filter(Boolean);
      setCourses(purchased);
      setLoading(false);
    };
    fetchCourses();
  }, [user]);

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 p-4 pt-16 md:p-8">
        <AnimatedSection>
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">My Courses</h1>
            <p className="text-muted-foreground mt-1">Continue your learning journey</p>
          </div>
        </AnimatedSection>

        {loading ? (
          <div className="text-center text-muted-foreground py-12">Loading...</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag size={48} className="mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground mb-2">No courses purchased yet</p>
            <Button variant="outline" asChild><a href="/products">Browse Products</a></Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, i) => (
              <AnimatedSection key={course.id} delay={i * 100}>
                <div className="bg-card border border-border rounded-xl overflow-hidden group">
                  <div className="h-36 bg-secondary relative flex items-center justify-center">
                    {course.image_url ? (
                      <img src={course.image_url} alt={course.title} className="w-full h-full object-cover" />
                    ) : (
                      <BookOpen size={32} className="text-muted-foreground/30" />
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-semibold text-foreground mb-2 line-clamp-1">{course.title}</h3>
                    <p className="text-xs text-muted-foreground mb-3">{course.category}</p>
                    <Link to={`/dashboard/course/${course.id}`}>
                      <Button size="sm" className="bg-accent text-accent-foreground hover:opacity-90 text-xs">
                        <Play size={12} className="mr-1" /> Start Learning
                      </Button>
                    </Link>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default UserCourses;
