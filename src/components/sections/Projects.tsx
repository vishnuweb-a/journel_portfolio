"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ExternalLink, FileText } from "lucide-react";

type Project = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  pdf_file_url: string | null;
};

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching projects:", error);
      } else if (data) {
        setProjects(data);
      }
      setLoading(false);
    }

    fetchProjects();
  }, []);

  return (
    <section id="projects" className="py-24 container mx-auto px-6 lg:px-12 relative z-20 bg-background">
      <div className="mb-16">
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Selected Research & Projects</h2>
        <div className="h-1 w-24 bg-primary mb-8 rounded-full" />
        <p className="text-lg text-muted-foreground max-w-2xl">
          A collection of my academic research papers, technical projects, and experimental studies.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-muted/50">
          <p className="text-muted-foreground">No projects found. Add some from the admin dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <div key={project.id} className="bg-card border border-muted/30 rounded-2xl p-6 flex flex-col h-full hover:border-primary/50 transition-colors group">
              <h3 className="text-2xl font-serif font-bold mb-3 group-hover:text-primary transition-colors">{project.title}</h3>
              <p className="text-muted-foreground mb-6 flex-grow">{project.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {project.tags?.map((tag) => (
                  <span key={tag} className="text-xs px-3 py-1 rounded-full bg-background border border-muted text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>

              {project.pdf_file_url && (
                <a 
                  href={project.pdf_file_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors mt-auto"
                >
                  <FileText size={16} />
                  <span>View PDF Document</span>
                  <ExternalLink size={14} className="ml-1" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
