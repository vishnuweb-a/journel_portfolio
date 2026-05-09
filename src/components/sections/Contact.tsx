"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Send, CheckCircle, AlertCircle } from "lucide-react";

export function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");

    // First try saving to database
    const { error } = await supabase
      .from("contact_messages")
      .insert([
        {
          sender_name: formData.name,
          sender_email: formData.email,
          message: formData.message,
        },
      ]);

    if (error) {
      console.error("Error submitting form:", error);
      // We don't fail completely, we still trigger the mailto fallback below
    } 

    // Fallback/Direct email approach to ensure you get the message
    const subject = encodeURIComponent(`Portfolio Contact from ${formData.name}`);
    const body = encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`);
    window.location.href = `mailto:vb16vishnu@gmail.com?subject=${subject}&body=${body}`;

    setStatus("success");
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setStatus("idle"), 5000);
  };

  return (
    <section id="contact" className="py-24 container mx-auto px-6 lg:px-12 relative z-20 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Get in Touch</h2>
          <div className="h-1 w-24 bg-primary mx-auto rounded-full mb-8" />
          <p className="text-lg text-muted-foreground">
            Interested in collaboration, or have questions about my research? Send me a message.
          </p>
        </div>

        <div className="bg-card border border-muted/30 rounded-3xl p-8 md:p-12 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  disabled={status === "submitting"}
                  className="w-full px-4 py-3 bg-background border border-muted rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Jane Doe"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  disabled={status === "submitting"}
                  className="w-full px-4 py-3 bg-background border border-muted rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="jane@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium text-foreground">
                Message
              </label>
              <textarea
                id="message"
                required
                disabled={status === "submitting"}
                rows={5}
                className="w-full px-4 py-3 bg-background border border-muted rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can I help you?"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={status === "submitting" || status === "success"}
              className="w-full py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {status === "submitting" ? (
                <div className="w-6 h-6 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : status === "success" ? (
                <>
                  <CheckCircle size={20} />
                  <span>Message Sent!</span>
                </>
              ) : (
                <>
                  <Send size={20} />
                  <span>Send Message</span>
                </>
              )}
            </button>

            {status === "error" && (
              <div className="flex items-center gap-2 text-red-400 justify-center mt-4 text-sm font-medium">
                <AlertCircle size={16} />
                <span>There was an error sending your message. Please try again.</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
