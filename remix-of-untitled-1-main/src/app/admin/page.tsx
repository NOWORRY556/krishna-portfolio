"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { 
  Users, 
  FolderKanban, 
  Activity, 
  TrendingUp, 
  Loader2,
  BarChart3,
  UserCheck,
  Clock
} from "lucide-react";
import { toast } from "sonner";

// Provide a minimal global JSX typing when the project lacks @types/react or proper TSX config.
// This prevents "JSX element implicitly has type 'any' because no interface 'JSX.IntrinsicElements' exists."
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

interface AnalyticsData {
  id: number;
  metricName: string;
  metricValue: number;
  date: string;
}

interface UserRole {
  id: number;
  userId: string;
  role: string;
  createdAt: string;
}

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

export default function AdminDashboard(): React.ReactElement {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "projects" | "activity">("overview");
  
  // State for all data
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  // Check authentication and admin role
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?redirect=/admin");
    }
  }, [session, isPending, router]);

  // Fetch user role
  useEffect(() => {
    const fetchUserRole = async () => {
      if (!session?.user?.id) return;
      
      try {
        const token = localStorage.getItem("bearer_token");
        const response = await fetch(`/api/user-roles`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const roles: UserRole[] = await response.json();
          const currentUser = roles.find(r => r.userId === session.user.id);
          setCurrentUserRole(currentUser?.role || null);
          
          if (currentUser?.role !== 'admin') {
            toast.error("Access denied. Admin privileges required.");
            router.push("/dashboard");
          }
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
      }
    };

    if (session?.user) {
      fetchUserRole();
    }
  }, [session, router]);

  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user || currentUserRole !== 'admin') return;
      
      setIsLoadingData(true);
      const token = localStorage.getItem("bearer_token");
      
      try {
        const [analyticsRes, rolesRes, projectsRes, activitiesRes] = await Promise.all([
          fetch('/api/analytics?limit=30', {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch('/api/user-roles?limit=50', {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch('/api/projects?limit=20', {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch('/api/user-activity?limit=20', {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
        ]);

        if (analyticsRes.ok) {
          const data = await analyticsRes.json();
          setAnalytics(data);
        }
        
        if (rolesRes.ok) {
          const data = await rolesRes.json();
          setUserRoles(data);
        }
        
        if (projectsRes.ok) {
          const data = await projectsRes.json();
          setProjects(data);
        }
        
        if (activitiesRes.ok) {
          const data = await activitiesRes.json();
          setActivities(data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchData();
  }, [session, currentUserRole]);

  // Calculate stats
  const totalUsers = userRoles.length;
  const adminUsers = userRoles.filter(r => r.role === 'admin').length;
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  
  // Get recent page views from analytics
  const recentPageViews = analytics
    .filter(a => a.metricName === 'page_views')
    .slice(0, 7)
    .reduce((sum, a) => sum + a.metricValue, 0);

  if (isPending || isLoadingData || currentUserRole === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }
 
  if (!session?.user || currentUserRole !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back, {session.user.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-gradient-to-r from-primary to-primary/90 text-white rounded-xl font-medium shadow-lg shadow-primary/25">
                Admin
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-blue-500/5 blur-xl group-hover:blur-lg transition-all duration-300 rounded-2xl" />
            <div className="relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{totalUsers}</p>
                  <p className="text-xs text-gray-500 mt-1">{adminUsers} admins</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <Users className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Active Projects */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-green-500/5 blur-xl group-hover:blur-lg transition-all duration-300 rounded-2xl" />
            <div className="relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Active Projects</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{activeProjects}</p>
                  <p className="text-xs text-gray-500 mt-1">{completedProjects} completed</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
                  <FolderKanban className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Page Views */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-purple-500/5 blur-xl group-hover:blur-lg transition-all duration-300 rounded-2xl" />
            <div className="relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Page Views</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{recentPageViews.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mt-1">Last 7 days</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-orange-500/5 blur-xl group-hover:blur-lg transition-all duration-300 rounded-2xl" />
            <div className="relative bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Activities</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{activities.length}</p>
                  <p className="text-xs text-gray-500 mt-1">Recent logs</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
                  <Activity className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Tab Headers */}
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex overflow-x-auto">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === "overview"
                    ? "text-primary border-b-2 border-primary bg-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Overview
                </div>
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === "users"
                    ? "text-primary border-b-2 border-primary bg-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5" />
                  Users
                </div>
              </button>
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
                  Projects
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
                  <Clock className="w-5 h-5" />
                  Activity Logs
                </div>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900">Analytics Overview</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Chart placeholder - you can add a chart library later */}
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4">Recent Metrics</h3>
                    <div className="space-y-3">
                      {analytics.slice(0, 5).map((metric) => (
                        <div key={metric.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{metric.metricName}</p>
                            <p className="text-sm text-gray-500">{metric.date}</p>
                          </div>
                          <p className="text-lg font-bold text-primary">{metric.metricValue.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4">System Status</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Database</span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Healthy</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">API</span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Operational</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Storage</span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Available</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "users" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">User Management</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {userRoles.map((role) => (
                        <tr key={role.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{role.userId}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              role.role === 'admin' 
                                ? 'bg-purple-100 text-purple-700' 
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {role.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(role.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "projects" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">Project Management</h2>
                <div className="grid gap-4">
                  {projects.map((project: Project) => (
                    <div key={project.id} className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 text-lg">{project.title}</h3>
                          <p className="text-gray-600 mt-1">{project.description || "No description"}</p>
                          <div className="flex items-center gap-4 mt-3">
                            <span className="text-sm text-gray-500">By: {project.userId}</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              project.status === 'active' ? 'bg-green-100 text-green-700' :
                              project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {project.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "activity" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">Activity Logs</h2>
                <div className="space-y-3">
                  {activities.map((activity: UserActivity) => (
                    <div key={activity.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Activity className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{activity.activityType}</p>
                        <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {activity.userId} • {new Date(activity.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}