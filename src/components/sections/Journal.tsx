"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Calendar } from "lucide-react";

type JournalEntry = {
  id: string;
  title: string;
  content: string;
  published_at: string;
};

export function Journal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEntries() {
      const { data, error } = await supabase
        .from("journal_entries")
        .select("*")
        .order("published_at", { ascending: false });

      if (error) {
        console.error("Error fetching journal entries:", error);
      } else if (data) {
        setEntries(data);
      }
      setLoading(false);
    }

    fetchEntries();
  }, []);

  return (
    <section id="journal" className="py-24 bg-card/30 border-y border-muted/30 relative z-20">
      <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Ideas & Journal</h2>
          <div className="h-1 w-24 bg-primary mx-auto rounded-full mb-8" />
          <p className="text-lg text-muted-foreground">
            Notes, thoughts, and progress logs from my ongoing research.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-20 bg-background rounded-2xl border border-muted/50">
            <p className="text-muted-foreground">No journal entries yet.</p>
          </div>
        ) : (
          <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted before:to-transparent">
            {entries.map((entry, index) => (
              <div key={entry.id} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active`}>
                {/* Timeline dot */}
                <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-primary shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                  <div className="w-2 h-2 bg-background rounded-full" />
                </div>
                
                {/* Content */}
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-background p-6 rounded-2xl border border-muted/30 shadow-sm hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-2 text-sm text-primary mb-3 font-medium">
                    <Calendar size={14} />
                    <time dateTime={entry.published_at}>
                      {new Date(entry.published_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  </div>
                  <h3 className="text-xl font-serif font-bold mb-3">{entry.title}</h3>
                  <div className="prose prose-invert prose-p:text-muted-foreground max-w-none prose-sm">
                    {/* Basic text rendering. Could use a markdown parser here if needed */}
                    <p className="whitespace-pre-wrap">{entry.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
