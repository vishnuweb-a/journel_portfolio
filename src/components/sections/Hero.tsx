"use client";

import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

// Custom Typewriter Hook
function useTypewriter(text: string, startTyping: boolean, speed = 50) {
  const [displayText, setDisplayText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!startTyping) return;
    
    let i = 0;
    setDisplayText("");
    setIsComplete(false);
    
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDisplayText(text.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
        setIsComplete(true);
      }
    }, speed);

    return () => clearInterval(typingInterval);
  }, [text, startTyping, speed]);

  return { displayText, isComplete };
}

export function Hero() {
  const [hasEntered, setHasEntered] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const bgShapeRef1 = useRef<HTMLDivElement>(null);
  const bgShapeRef2 = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Typewriter states
  const titleTypewriter = useTypewriter("Dr. Historian Name", hasEntered, 80);
  const subtitleTypewriter = useTypewriter(
    "Uncovering the narratives of the past through Archival Research, Primary Sources, and Historical Analysis.",
    titleTypewriter.isComplete,
    30
  );

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Parallax scroll effects
      gsap.to(bgShapeRef1.current, {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });

      gsap.to(bgShapeRef2.current, {
        yPercent: -20,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
      
      gsap.to(contentRef.current, {
        yPercent: 50,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative h-[100vh] flex items-center justify-center overflow-hidden bg-background">
      {/* Background Abstract Shapes */}
      <div 
        ref={bgShapeRef1}
        className="absolute top-[10%] left-[5%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] bg-primary/5 rounded-full blur-[100px] -z-10"
      />
      <div 
        ref={bgShapeRef2}
        className="absolute bottom-[10%] right-[5%] w-[30vw] h-[30vw] max-w-[400px] max-h-[400px] bg-accent/5 rounded-full blur-[80px] -z-10"
      />

      <div ref={contentRef} className="container mx-auto px-6 lg:px-12 z-10 w-full h-full flex items-center justify-center">
        
        {/* State 1: Photo & Enter Button */}
        <div 
          className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-1000 ease-in-out ${
            hasEntered ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
          }`}
        >
          <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-primary/20 shadow-2xl mb-8 group cursor-pointer" onClick={() => setHasEntered(true)}>
            <Image 
              src="/client-photo.jpg" 
              alt="Client Photo" 
              fill 
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-110 transition-transform duration-700"
              priority
            />
            <div className="absolute inset-0 bg-background/40 group-hover:bg-transparent transition-colors duration-500" />
          </div>
          
          <button 
            onClick={() => setHasEntered(true)}
            className="px-8 py-4 bg-primary text-primary-foreground font-serif text-lg tracking-wider hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] uppercase"
          >
            Enter Portfolio
          </button>
        </div>

        {/* State 2: Typewriter Text */}
        <div 
          className={`text-center max-w-4xl mx-auto transition-all duration-1000 ease-in-out delay-500 ${
            hasEntered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
          }`}
        >
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight mb-8 leading-tight text-primary min-h-[1.2em]">
            {titleTypewriter.displayText}
            <span className={`inline-block w-1 h-[1em] bg-primary ml-2 animate-pulse ${titleTypewriter.isComplete ? 'hidden' : ''}`}></span>
          </h1>
          
          <p className="text-xl md:text-3xl text-foreground font-light leading-relaxed min-h-[3em]">
            {subtitleTypewriter.displayText}
            <span className={`inline-block w-1 h-[1em] bg-foreground ml-1 animate-pulse ${subtitleTypewriter.isComplete || !titleTypewriter.isComplete ? 'hidden' : ''}`}></span>
          </p>
          
          <div className={`mt-16 flex flex-col sm:flex-row gap-6 justify-center items-center transition-all duration-1000 delay-1000 ${subtitleTypewriter.isComplete ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
            <a href="#projects" className="px-10 py-4 bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors uppercase tracking-widest text-sm">
              Explore Research
            </a>
            <a href="#contact" className="px-10 py-4 border border-primary text-primary hover:bg-primary/10 transition-colors uppercase tracking-widest text-sm">
              Contact Me
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
