import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import AnimatedSection from "@/components/AnimatedSection";
import { Home, ShoppingBag, User, History, ArrowLeft, Play, Lock, CheckCircle, Loader2, BookOpen, Clock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useDevToolsProtection } from "@/hooks/useDevToolsProtection";

interface Lesson {
  id: string;
  title: string;
  video_url: string | null;
  duration: string | null;
  sort_order: number;
  is_free: boolean;
}

const CoursePlayer = () => {
  const { user } = useAuth();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { devToolsOpen } = useDevToolsProtection();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [activeLesson, setActiveLesson] = useState(0);
  const [orderStatus, setOrderStatus] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  // Screen recording detection
  useEffect(() => {
    const handleVisibility = () => {
      // Basic check - not foolproof but adds a layer
      if (document.visibilityState === "hidden") {
        setIsRecording(true);
        setTimeout(() => setIsRecording(false), 2000);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Detect screen capture API if available
    if (navigator.mediaDevices) {
      const origGetDisplayMedia = navigator.mediaDevices.getDisplayMedia;
      if (origGetDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia = async function (constraints) {
          setIsRecording(true);
          throw new Error("Screen recording is not allowed");
        };
      }
    }

    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (!user || !courseId) return;
    const fetchCourse = async () => {
      const { data: orders } = await supabase
        .from("orders")
        .select("id, status")
        .eq("user_id", user.id)
        .eq("product_id", courseId)
        .order("created_at", { ascending: false });

      // Prioritize completed order
      const completedOrder = (orders || []).find(o => o.status === "completed");
      const order = completedOrder || (orders || [])[0];

      
      setOrderStatus(order?.status || null);
      setHasAccess(order?.status === "completed");

      const { data: product } = await supabase
        .from("products")
        .select("*")
        .eq("id", courseId)
        .maybeSingle();
      setCourse(product);

      // Fetch lessons from DB
      const { data: dbLessons } = await supabase
        .from("lessons")
        .select("*")
        .eq("product_id", courseId)
        .order("sort_order", { ascending: true });
      setLessons((dbLessons as Lesson[]) || []);
      setLoading(false);
    };
    fetchCourse();
  }, [user, courseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <BookOpen size={48} className="mx-auto text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground mb-4">Course not found</p>
          <Button variant="outline" onClick={() => navigate("/dashboard/courses")}>Back to Courses</Button>
        </div>
      </div>
    );
  }

  if (orderStatus === "pending") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Clock size={48} className="mx-auto text-yellow-500 mb-4" />
          <h2 className="font-display text-xl font-bold text-foreground mb-2">Payment Verification Pending</h2>
          <p className="text-muted-foreground text-sm mb-6">Aapka payment admin verify kar raha hai. 24 hours mein access mil jayega.</p>
          <Button variant="outline" onClick={() => navigate("/dashboard/purchases")}>
            <ArrowLeft size={14} className="mr-1" /> My Orders
          </Button>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Lock size={48} className="mx-auto text-muted-foreground/40 mb-4" />
          <h2 className="font-display text-xl font-bold text-foreground mb-2">Access Denied</h2>
          <p className="text-muted-foreground text-sm mb-6">You need to purchase this course to access the content.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => navigate("/dashboard/courses")}>
              <ArrowLeft size={14} className="mr-1" /> My Courses
            </Button>
            <Button onClick={() => navigate(`/product/${courseId}`)} className="bg-primary text-primary-foreground">
              Buy Now
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // DevTools detected overlay
  if (devToolsOpen) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <ShieldAlert size={64} className="mx-auto text-destructive mb-4" />
          <h2 className="font-display text-xl font-bold text-foreground mb-2">⚠️ Security Alert</h2>
          <p className="text-muted-foreground text-sm mb-2">Developer tools detected! Content protected hai.</p>
          <p className="text-xs text-muted-foreground">Please close developer tools to continue watching.</p>
        </div>
      </div>
    );
  }

  const currentLesson = lessons[activeLesson];

  const parseVideoUrl = (url: string) => {
    // YouTube detection
    const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]+)/);
    if (ytMatch) return { url: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1&showinfo=0&controls=1&fs=1&iv_load_policy=3`, provider: "embed" as const };
    // Bunny.net Stream detection
    const bunnyEmbedMatch = url.match(/iframe\.mediadelivery\.net\/embed\/(\d+)\/([a-zA-Z0-9-]+)/);
    if (bunnyEmbedMatch) return { url: `https://iframe.mediadelivery.net/embed/${bunnyEmbedMatch[1]}/${bunnyEmbedMatch[2]}?autoplay=true&preload=true`, provider: "embed" as const };
    const bunnyVideoMatch = url.match(/video\.bunnycdn\.com\/play\/(\d+)\/([a-zA-Z0-9-]+)/);
    if (bunnyVideoMatch) return { url: `https://iframe.mediadelivery.net/embed/${bunnyVideoMatch[1]}/${bunnyVideoMatch[2]}?autoplay=true&preload=true`, provider: "embed" as const };
    // Direct/local video URL (.mp4, .webm, etc.)
    return { url, provider: "direct" as const };
  };

  const getVideoInfo = () => {
    const raw = currentLesson?.video_url || course.video_url;
    if (!raw) return null;
    return parseVideoUrl(raw);
  };

  const videoInfo = getVideoInfo();
  const videoUrl = videoInfo?.url || null;
  const videoProvider = videoInfo?.provider || "direct";
  const isEmbed = videoProvider === "embed";
  const displayLessons = lessons.length > 0 ? lessons : [];

  return (
    <div className="min-h-screen bg-background pb-20 select-none" style={{ WebkitUserSelect: "none" }}>
      {/* Screen recording overlay */}
      {isRecording && (
        <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center">
          <p className="text-white font-bold text-xl">🔒 Screen Recording Blocked</p>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-30 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center gap-3 max-w-7xl mx-auto">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate("/dashboard/courses")}>
            <ArrowLeft size={18} />
          </Button>
          <img src={logo} alt="Logo" className="w-7 h-7 rounded-lg" />
          <span className="font-display font-bold text-sm text-foreground truncate">{course.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-0 lg:gap-4 p-0 lg:p-4">
        {/* Video Player */}
        <div className="flex-1">
          <div className="relative bg-black aspect-video w-full" onContextMenu={(e) => e.preventDefault()}>
            {/* Transparent overlay to block inspect/right-click on iframe */}
            {isEmbed && (
              <div 
                className="absolute inset-0 z-10" 
                style={{ pointerEvents: "auto" }}
                onContextMenu={(e) => e.preventDefault()}
                onClick={(e) => {
                  const el = e.currentTarget;
                  el.style.pointerEvents = "none";
                  setTimeout(() => { el.style.pointerEvents = "auto"; }, 300);
                }}
              />
            )}
            {!videoUrl ? (
              <div className="absolute inset-0 flex items-center justify-center text-white/60">
                <div className="text-center">
                  <Play size={48} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No video uploaded yet</p>
                </div>
              </div>
            ) : isEmbed ? (
              <iframe
                key={activeLesson}
                src={videoUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={course.title}
                referrerPolicy="no-referrer"
              />) : (
              <video
                key={activeLesson}
                controls
                autoPlay
                controlsList="nodownload noplaybackrate nofullscreen"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
                className="w-full h-full"
                poster={course.image_url}
              >
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            )}
          </div>

          {/* Current Lesson Info */}
          <div className="p-4">
            <AnimatedSection>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-lg md:text-xl font-bold text-foreground">
                    {currentLesson?.title || course.title}
                  </h1>
                  {displayLessons.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Lesson {activeLesson + 1} of {displayLessons.length}
                      {currentLesson?.duration && ` • ${currentLesson.duration}`}
                    </p>
                  )}
                </div>
                {displayLessons.length > 1 && (
                  <div className="flex items-center gap-2">
                    {activeLesson > 0 && (
                      <Button variant="outline" size="sm" onClick={() => setActiveLesson(prev => prev - 1)}>
                        Previous
                      </Button>
                    )}
                    {activeLesson < displayLessons.length - 1 && (
                      <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setActiveLesson(prev => prev + 1)}>
                        Next Lesson
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </AnimatedSection>

            {/* Progress */}
            {displayLessons.length > 0 && (
              <div className="mt-4 bg-card border border-border rounded-lg p-3">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Progress</span>
                  <span>{Math.round(((activeLesson + 1) / displayLessons.length) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${((activeLesson + 1) / displayLessons.length) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lesson Sidebar */}
        {displayLessons.length > 0 && (
          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-card border border-border rounded-none lg:rounded-xl lg:mt-0 p-4">
              <h2 className="font-display font-semibold text-foreground text-sm mb-3">
                📚 Course Content ({displayLessons.length} Lessons)
              </h2>
              <div className="space-y-1">
                {displayLessons.map((lesson, i) => (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLesson(i)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                      i === activeLesson
                        ? "bg-primary/10 border border-primary/20"
                        : "hover:bg-secondary/50"
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      i < activeLesson
                        ? "bg-green-500/20 text-green-600"
                        : i === activeLesson
                        ? "bg-primary/20 text-primary"
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {i < activeLesson ? <CheckCircle size={14} /> : i === activeLesson ? <Play size={12} /> : i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium truncate ${i === activeLesson ? "text-primary" : "text-foreground"}`}>
                        {lesson.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{lesson.duration || "—"}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around h-14 max-w-lg mx-auto">
          <Link to="/dashboard" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <Home size={20} />
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          <Link to="/products" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <ShoppingBag size={20} />
            <span className="text-[10px] font-medium">Shop</span>
          </Link>
          <Link to="/dashboard/purchases" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <History size={20} />
            <span className="text-[10px] font-medium">Orders</span>
          </Link>
          <Link to="/dashboard/settings" className="flex flex-col items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors">
            <User size={20} />
            <span className="text-[10px] font-medium">Account</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default CoursePlayer;
