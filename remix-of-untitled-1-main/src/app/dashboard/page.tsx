"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { 
  User, 
  FolderKanban, 
  Bell, 
  Activity, 
  Loader2,
  Edit,
  Trash2,
  Plus
} from "lucide-react";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => <div className="w-full h-full" />,
});

interface Project {
  id: number;
  userId: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface UserActivity {
  id: number;
  userId: string;
  activityType: string;
  description: string | null;
  createdAt: string;
}

interface Notification {
  id: number;
  userId: string;
  title: string;
  message: string;
  read: boolean | number;
  createdAt: string;
}

export default function UserDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<"projects" | "activity" | "notifications">("projects");
  const [scrollY, setScrollY] = useState(0);
  const statsRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  // State for all data
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    status: "active"
  });

  // Parallax scroll effect
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll animation for stats cards
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in", "fade-in", "zoom-in-50", "duration-700");
          }
        });
      },
      { threshold: 0.1 }
    );

    statsRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  // Check authentication
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?redirect=/dashboard");
    }
  }, [session, isPending, router]);

  // Fetch user's data
  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.id) return;
      
      setIsLoadingData(true);
      const token = localStorage.getItem("bearer_token");
      
      try {
        const [projectsRes, activitiesRes, notificationsRes] = await Promise.all([
          fetch(`/api/projects?userId=${session.user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch(`/api/user-activity?userId=${session.user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch(`/api/notifications?userId=${session.user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
        ]);

        if (projectsRes.ok) {
          const data = await projectsRes.json();
          setProjects(data);
        }
        
        if (activitiesRes.ok) {
          const data = await activitiesRes.json();
          setActivities(data);
        }
        
        if (notificationsRes.ok) {
          const data = await notificationsRes.json();
          setNotifications(data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoadingData(false);
      }
    };

    if (session?.user) {
      fetchData();
    }
  }, [session]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id) return;

    const token = localStorage.getItem("bearer_token");
    
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: session.user.id,
          title: newProject.title,
          description: newProject.description,
          status: newProject.status,
        }),
      });

      if (response.ok) {
        const createdProject = await response.json();
        setProjects([createdProject, ...projects]);
        setNewProject({ title: "", description: "", status: "active" });
        setIsCreatingProject(false);
        toast.success("Project created successfully!");
      } else {
        toast.error("Failed to create project");
      }
    } catch (error) {
      console.error("Error creating project:", error);
      toast.error("An error occurred");
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    const token = localStorage.getItem("bearer_token");
    
    try {
      const response = await fetch(`/api/projects?id=${projectId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setProjects(projects.filter(p => p.id !== projectId));
        toast.success("Project deleted successfully!");
      } else {
        toast.error("Failed to delete project");
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("An error occurred");
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    const token = localStorage.getItem("bearer_token");
    
    try {
      const response = await fetch(`/api/notifications?id=${notificationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ read: true }),
      });

      if (response.ok) {
        setNotifications(notifications.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        ));
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  if (isPending || isLoadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden">
      {/* Floating 3D Background with parallax */}
      <div
        className="fixed top-0 right-0 w-[600px] h-[600px] opacity-10 pointer-events-none"
        style={{
          transform: `translateY(${scrollY * 0.3}px) rotateZ(${scrollY * 0.05}deg)`,
        }}
      >
        <Spline scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode" />
      </div>

      {/* Header with parallax */}
      <div className="bg-white border-b border-gray-200 shadow-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div
              style={{
                transform: `translateX(${scrollY * -0.1}px)`,
              }}
            >
              <h1 className="text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                My Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Welcome back, {session.user.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-gradient-to-r from-primary to-primary/90 text-white rounded-xl font-medium shadow-lg shadow-primary/25 hover:scale-105 transition-transform">
                {session.user.email}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Stats Grid with 3D effects */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { icon: FolderKanban, title: "Active Projects", value: activeProjects, subtitle: `${completedProjects} completed`, color: "blue", delay: 0 },
            { icon: Bell, title: "Notifications", value: notifications.length, subtitle: `${unreadNotifications} unread`, color: "purple", delay: 100 },
            { icon: Activity, title: "Activities", value: activities.length, subtitle: "Recent actions", color: "green", delay: 200 }
          ].map((stat, index) => (
            <div
              key={index}
              ref={(el) => {
                statsRefs.current[index] = el;
              }}
              className="relative group"
              style={{
                transform: "perspective(1000px)",
              }}
              onMouseMove={(e) => {
                const card = e.currentTarget;
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
              }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-500/20 to-${stat.color}-500/5 blur-xl group-hover:blur-lg transition-all duration-300 rounded-2xl`} />
              <div className="relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                  </div>
                  <div className={`w-14 h-14 bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 rounded-xl flex items-center justify-center shadow-lg shadow-${stat.color}-500/25 group-hover:scale-110 group-hover:rotate-12 transition-all`}>
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-1000">
          {/* Tab Headers */}
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex overflow-x-auto">
              <button
                onClick={() => setActiveTab("projects")}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === "projects"
                    ? "text-primary border-b-2 border-primary bg-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FolderKanban className="w-5 h-5" />
                  My Projects
                </div>
              </button>
              <button
                onClick={() => setActiveTab("activity")}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === "activity"
                    ? "text-primary border-b-2 border-primary bg-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Activity
                </div>
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`px-6 py-4 font-medium transition-colors relative ${
                  activeTab === "notifications"
                    ? "text-primary border-b-2 border-primary bg-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notifications
                  {unreadNotifications > 0 && (
                    <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-bounce">
                      {unreadNotifications}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "projects" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">My Projects</h2>
                  <button
                    onClick={() => setIsCreatingProject(!isCreatingProject)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all hover:scale-105"
                  >
                    <Plus className="w-4 h-4" />
                    New Project
                  </button>
                </div>

                {isCreatingProject && (
                  <form onSubmit={handleCreateProject} className="bg-gray-50 rounded-xl p-6 border border-gray-200 animate-in fade-in slide-in-from-top-4 duration-500">
                    <h3 className="font-semibold text-gray-900 mb-4">Create New Project</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                        <input
                          type="text"
                          required
                          value={newProject.title}
                          onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Project title"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                          value={newProject.description}
                          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Project description"
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 hover:scale-105 transition-all"
                        >
                          Create
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsCreatingProject(false)}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 hover:scale-105 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="grid gap-4">
                  {projects.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <FolderKanban className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No projects yet. Create your first project!</p>
                    </div>
                  ) : (
                    projects.map((project, index) => (
                      <div
                        key={project.id}
                        className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-left-4"
                        style={{
                          animationDelay: `${index * 100}ms`,
                          transform: "perspective(1000px)",
                        }}
                        onMouseMove={(e) => {
                          const card = e.currentTarget;
                          const rect = card.getBoundingClientRect();
                          const x = e.clientX - rect.left;
                          const y = e.clientY - rect.top;
                          const centerX = rect.width / 2;
                          const centerY = rect.height / 2;
                          const rotateX = (y - centerY) / 20;
                          const rotateY = (centerX - x) / 20;
                          card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-lg">{project.title}</h3>
                            <p className="text-gray-600 mt-1">{project.description || "No description"}</p>
                            <div className="flex items-center gap-4 mt-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                project.status === 'active' ? 'bg-green-100 text-green-700' :
                                project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {project.status}
                              </span>
                              <span className="text-sm text-gray-500">
                                Updated: {new Date(project.updatedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteProject(project.id)}
                            className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all hover:scale-110"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "activity" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">My Activity</h2>
                <div className="space-y-3">
                  {activities.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No activities yet</p>
                    </div>
                  ) : (
                    activities.map((activity, index) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all animate-in fade-in slide-in-from-right-4"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Activity className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{activity.activityType}</p>
                          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(activity.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
                <div className="space-y-3">
                  {notifications.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notification, index) => (
                      <div
                        key={notification.id}
                        className={`p-4 rounded-xl border transition-all animate-in fade-in slide-in-from-left-4 hover:scale-102 ${
                          notification.read
                            ? 'bg-gray-50 border-gray-200'
                            : 'bg-blue-50 border-blue-200'
                        }`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                              {!notification.read && (
                                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          </div>
                          {!notification.read && (
                            <button
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="ml-4 text-sm text-blue-600 hover:text-blue-700 font-medium hover:scale-105 transition-all"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}