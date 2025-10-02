import { useState, useEffect } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StickyHeaderProps {
  coupleInitials: string;
}

export function StickyHeader({ coupleInitials }: StickyHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-40 py-4 transition-all duration-300 ${
        isScrolled 
          ? "bg-white/95 backdrop-blur-sm shadow-lg text-foreground" 
          : "text-white"
      }`}
      data-testid="sticky-header"
    >
      <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
        <h2 className="font-script text-2xl font-bold" data-testid="couple-initials">
          {coupleInitials}
        </h2>
        
        <div className="hidden md:flex gap-6 font-medium">
          <button 
            onClick={() => scrollToSection("hero")}
            className="hover:text-secondary transition"
            data-testid="nav-home"
          >
            Home
          </button>
          <button 
            onClick={() => scrollToSection("story")}
            className="hover:text-secondary transition"
            data-testid="nav-story"
          >
            Our Story
          </button>
          <button 
            onClick={() => scrollToSection("events")}
            className="hover:text-secondary transition"
            data-testid="nav-events"
          >
            Events
          </button>
          <button 
            onClick={() => scrollToSection("gallery")}
            className="hover:text-secondary transition"
            data-testid="nav-gallery"
          >
            Gallery
          </button>
          <button 
            onClick={() => scrollToSection("rsvp")}
            className="hover:text-secondary transition"
            data-testid="nav-rsvp"
          >
            RSVP
          </button>
        </div>
        
        <Button variant="ghost" size="icon" className="md:hidden" data-testid="mobile-menu">
          <Menu className="h-5 w-5" />
        </Button>
      </div>
    </nav>
  );
}
