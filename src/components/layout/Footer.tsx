import Link from "next/link";
import { Mail } from "lucide-react";



const LinkedinIcon = ({ size = 20 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
);

export function Footer() {
  return (
    <footer className="border-t border-muted/30 bg-background/50 py-12 mt-24">
      <div className="container mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h3 className="text-xl font-serif font-semibold mb-2">Academic Journal</h3>
          <p className="text-sm text-muted-foreground">
            Showcasing research, ideas, and technical explorations.
          </p>
        </div>
        
        <div className="flex gap-6">
          <Link href="https://linkedin.com" target="_blank" className="text-muted-foreground hover:text-primary transition-colors">
            <LinkedinIcon size={20} />
            <span className="sr-only">LinkedIn</span>
          </Link>
          <Link href="mailto:contact@example.com" className="text-muted-foreground hover:text-primary transition-colors">
            <Mail size={20} />
            <span className="sr-only">Email</span>
          </Link>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} All rights reserved.
          </p>
          <span className="hidden md:inline">•</span>
          <Link href="/admin" className="hover:text-primary transition-colors">
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
