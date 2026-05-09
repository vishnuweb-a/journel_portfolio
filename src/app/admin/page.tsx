"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { LogIn, Upload, Plus, FileText, Calendar, Trash2 } from "lucide-react";

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Existing Data State
  const [projects, setProjects] = useState<any[]>([]);
  const [journals, setJournals] = useState<any[]>([]);

  // Project form state
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [projectTags, setProjectTags] = useState("");
  const [projectFile, setProjectFile] = useState<File | null>(null);
  const [projectUploading, setProjectUploading] = useState(false);

  // Journal form state
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [journalPublishing, setJournalPublishing] = useState(false);

  useEffect(() => {
    let mounted = true;

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session);
        if (session) fetchData();
        setLoading(false);
      }
    });

    // Listen for auth changes (login/logout)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        if (_event === 'SIGNED_OUT') {
          setSession(null);
          setProjects([]);
          setJournals([]);
        } else if (session) {
          setSession(session);
        }
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchData = async () => {
    const { data: pData } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    const { data: jData } = await supabase.from("journal_entries").select("*").order("published_at", { ascending: false });
    if (pData) setProjects(pData);
    if (jData) setJournals(jData);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setAuthError(error.message);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleAddProject = async (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!projectTitle || !projectDesc) return;
    setProjectUploading(true);
    
    let pdfUrl = null;

    if (projectFile) {
      const fileExt = projectFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-files')
        .upload(filePath, projectFile);

      if (uploadError) {
        console.error("Error uploading file:", uploadError);
        alert("Failed to upload PDF");
        setProjectUploading(false);
        return;
      }

      const { data } = supabase.storage.from('project-files').getPublicUrl(filePath);
      pdfUrl = data.publicUrl;
    }

    const { error } = await supabase.from("projects").insert([
      {
        title: projectTitle,
        description: projectDesc,
        tags: projectTags.split(",").map(t => t.trim()).filter(t => t !== ""),
        pdf_file_url: pdfUrl,
      }
    ]);

    setProjectUploading(false);
    if (error) {
      alert("Error adding project: " + error.message);
    } else {
      alert("Project added successfully!");
      setProjectTitle("");
      setProjectDesc("");
      setProjectTags("");
      setProjectFile(null);
      fetchData();
    }
  };

  const handleDeleteProject = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) return;
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) alert("Error deleting project: " + error.message);
    else fetchData();
  };

  const handleAddJournal = async (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!journalTitle || !journalContent) return;
    setJournalPublishing(true);

    const { error } = await supabase.from("journal_entries").insert([
      {
        title: journalTitle,
        content: journalContent,
      }
    ]);

    setJournalPublishing(false);
    if (error) {
      alert("Error publishing entry: " + error.message);
    } else {
      alert("Journal entry published!");
      setJournalTitle("");
      setJournalContent("");
      fetchData();
    }
  };

  const handleDeleteJournal = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this entry?")) return;
    const { error } = await supabase.from("journal_entries").delete().eq("id", id);
    if (error) alert("Error deleting entry: " + error.message);
    else fetchData();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-xl border border-muted/50">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-serif font-bold mb-2">Admin Login</h1>
            <p className="text-muted-foreground">Sign in to manage your portfolio</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="w-full px-4 py-2 bg-background border border-muted rounded-lg focus:ring-2 focus:ring-primary outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                className="w-full px-4 py-2 bg-background border border-muted rounded-lg focus:ring-2 focus:ring-primary outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {authError && <p className="text-red-400 text-sm">{authError}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition flex items-center justify-center gap-2"
            >
              <LogIn size={20} />
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-12">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-serif font-bold">Admin Dashboard</h1>
          <button 
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg transition text-sm font-medium"
          >
            Sign Out
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Projects Section */}
          <div className="space-y-8">
            <div className="bg-card p-8 rounded-2xl border border-muted/50">
              <div className="flex items-center gap-3 mb-6">
                <FileText className="text-primary" />
                <h2 className="text-2xl font-serif font-semibold">New Project</h2>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-background border border-muted rounded-lg outline-none"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    className="w-full px-4 py-2 bg-background border border-muted rounded-lg outline-none resize-none"
                    rows={4}
                    value={projectDesc}
                    onChange={(e) => setProjectDesc(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-background border border-muted rounded-lg outline-none"
                    value={projectTags}
                    onChange={(e) => setProjectTags(e.target.value)}
                    placeholder="Archives, 18th Century, Manuscripts"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">PDF File (optional)</label>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="w-full px-4 py-2 bg-background border border-muted rounded-lg outline-none text-sm"
                    onChange={(e) => setProjectFile(e.target.files?.[0] || null)}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddProject}
                  disabled={projectUploading}
                  className="w-full py-3 mt-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {projectUploading ? "Uploading..." : <><Upload size={18} /> Add Project</>}
                </button>
              </form>
            </div>

            <div className="bg-card p-8 rounded-2xl border border-muted/50">
              <h2 className="text-xl font-serif font-semibold mb-4">Existing Projects</h2>
              <div className="space-y-3">
                {projects.map(p => (
                  <div key={p.id} className="flex justify-between items-center p-3 bg-background rounded-lg border border-muted/30">
                    <span className="font-medium truncate mr-4">{p.title}</span>
                    <button type="button" onClick={(e) => handleDeleteProject(e, p.id)} className="text-red-400 hover:text-red-300 p-2 shrink-0">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                {projects.length === 0 && <p className="text-muted-foreground text-sm">No projects found.</p>}
              </div>
            </div>
          </div>

          {/* Journal Section */}
          <div className="space-y-8">
            <div className="bg-card p-8 rounded-2xl border border-muted/50">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="text-primary" />
                <h2 className="text-2xl font-serif font-semibold">New Journal Entry</h2>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-background border border-muted rounded-lg outline-none"
                    value={journalTitle}
                    onChange={(e) => setJournalTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Content (Markdown supported in thought)</label>
                  <textarea
                    className="w-full px-4 py-2 bg-background border border-muted rounded-lg outline-none resize-none"
                    rows={10}
                    value={journalContent}
                    onChange={(e) => setJournalContent(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddJournal}
                  disabled={journalPublishing}
                  className="w-full py-3 mt-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {journalPublishing ? "Publishing..." : <><Plus size={18} /> Publish Entry</>}
                </button>
              </form>
            </div>

            <div className="bg-card p-8 rounded-2xl border border-muted/50">
              <h2 className="text-xl font-serif font-semibold mb-4">Existing Entries</h2>
              <div className="space-y-3">
                {journals.map(j => (
                  <div key={j.id} className="flex justify-between items-center p-3 bg-background rounded-lg border border-muted/30">
                    <span className="font-medium truncate mr-4">{j.title}</span>
                    <button type="button" onClick={(e) => handleDeleteJournal(e, j.id)} className="text-red-400 hover:text-red-300 p-2 shrink-0">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                {journals.length === 0 && <p className="text-muted-foreground text-sm">No journal entries found.</p>}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
