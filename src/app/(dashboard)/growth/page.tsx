"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { GrowthSnapshot, EngagementTask, Milestone } from "@/types";
import {
  TrendingUp,
  Users,
  Eye,
  BarChart3,
  Target,
  Plus,
  CheckCircle2,
  Circle,
  MessageSquare,
  UserPlus,
  Mail,
  Share2,
  PenTool,
  Settings2,
  Zap,
  Trophy,
  ArrowUp,
  ArrowDown,
  Loader2,
} from "lucide-react";

const taskTypeIcons: Record<string, typeof MessageSquare> = {
  comment: MessageSquare,
  connect: UserPlus,
  dm: Mail,
  engage: Zap,
  share: Share2,
  create: PenTool,
  optimize: Settings2,
};

const taskTypeLabels: Record<string, string> = {
  comment: "Comment",
  connect: "Connect",
  dm: "Send DM",
  engage: "Engage",
  share: "Share",
  create: "Create",
  optimize: "Optimize",
};

const metricTypeLabels: Record<string, string> = {
  followers: "Followers",
  posts: "Posts Published",
  engagement_rate: "Engagement Rate",
  impressions: "Impressions",
  connections: "Connections",
  custom: "Custom",
};

interface PostPerf {
  id: string;
  title: string | null;
  content: string;
  format: string;
  score: number | null;
  status: string;
  engagement_data: Record<string, unknown> | null;
  posted_at: string | null;
  created_at: string;
  image_url: string | null;
}

export default function GrowthPage() {
  const [snapshots, setSnapshots] = useState<GrowthSnapshot[]>([]);
  const [tasks, setTasks] = useState<EngagementTask[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [posts, setPosts] = useState<PostPerf[]>([]);
  const [loading, setLoading] = useState(true);

  const [showSnapshotDialog, setShowSnapshotDialog] = useState(false);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [showMilestoneDialog, setShowMilestoneDialog] = useState(false);
  const [saving, setSaving] = useState(false);

  const [snapshotForm, setSnapshotForm] = useState({
    followers_count: "",
    profile_views: "",
    post_impressions: "",
    engagement_rate: "",
    connection_count: "",
  });

  const [taskForm, setTaskForm] = useState({
    task_type: "comment",
    title: "",
    description: "",
    target_name: "",
    priority: "medium",
  });

  const [milestoneForm, setMilestoneForm] = useState({
    title: "",
    description: "",
    target_value: "",
    metric_type: "followers",
    target_date: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/growth");
      const data = await res.json();
      setSnapshots(data.snapshots || []);
      setTasks(data.tasks || []);
      setMilestones(data.milestones || []);
      setPosts(data.posts || []);
    } catch {
      // silently fail
    }
    setLoading(false);
  }

  async function addSnapshot() {
    setSaving(true);
    await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add-snapshot",
        followers_count: snapshotForm.followers_count ? Number(snapshotForm.followers_count) : null,
        profile_views: snapshotForm.profile_views ? Number(snapshotForm.profile_views) : null,
        post_impressions: snapshotForm.post_impressions ? Number(snapshotForm.post_impressions) : null,
        engagement_rate: snapshotForm.engagement_rate ? Number(snapshotForm.engagement_rate) : null,
        connection_count: snapshotForm.connection_count ? Number(snapshotForm.connection_count) : null,
      }),
    });
    setShowSnapshotDialog(false);
    setSnapshotForm({ followers_count: "", profile_views: "", post_impressions: "", engagement_rate: "", connection_count: "" });
    setSaving(false);
    loadData();
  }

  async function addTask() {
    setSaving(true);
    await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add-task", ...taskForm }),
    });
    setShowTaskDialog(false);
    setTaskForm({ task_type: "comment", title: "", description: "", target_name: "", priority: "medium" });
    setSaving(false);
    loadData();
  }

  async function completeTask(taskId: string) {
    await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complete-task", task_id: taskId }),
    });
    loadData();
  }

  async function addMilestone() {
    setSaving(true);
    await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add-milestone",
        ...milestoneForm,
        target_value: milestoneForm.target_value ? Number(milestoneForm.target_value) : null,
      }),
    });
    setShowMilestoneDialog(false);
    setMilestoneForm({ title: "", description: "", target_value: "", metric_type: "followers", target_date: "" });
    setSaving(false);
    loadData();
  }

  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
  const prevSnapshot = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;

  function getChange(current: number | null, prev: number | null) {
    if (current === null || prev === null || prev === 0) return null;
    return ((current - prev) / prev * 100).toFixed(1);
  }

  const pendingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#8C57FF" }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: "#3A3541DE" }}>Growth Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "#3A3541AD" }}>
            Track your LinkedIn growth, milestones, and engagement actions
          </p>
        </div>
        <Dialog open={showSnapshotDialog} onOpenChange={setShowSnapshotDialog}>
          <DialogTrigger
            render={
              <Button
                className="text-white text-sm font-medium rounded-lg shadow-md"
                style={{ background: "#8C57FF", boxShadow: "0 2px 6px rgba(140, 87, 255, 0.4)" }}
              />
            }
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Log Today&apos;s Metrics
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Growth Metrics</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Followers</Label>
                  <Input placeholder="e.g. 1250" value={snapshotForm.followers_count} onChange={(e) => setSnapshotForm({ ...snapshotForm, followers_count: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Connections</Label>
                  <Input placeholder="e.g. 500" value={snapshotForm.connection_count} onChange={(e) => setSnapshotForm({ ...snapshotForm, connection_count: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Profile Views</Label>
                  <Input placeholder="e.g. 340" value={snapshotForm.profile_views} onChange={(e) => setSnapshotForm({ ...snapshotForm, profile_views: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Post Impressions</Label>
                  <Input placeholder="e.g. 5200" value={snapshotForm.post_impressions} onChange={(e) => setSnapshotForm({ ...snapshotForm, post_impressions: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Engagement Rate (%)</Label>
                <Input placeholder="e.g. 3.5" value={snapshotForm.engagement_rate} onChange={(e) => setSnapshotForm({ ...snapshotForm, engagement_rate: e.target.value })} />
              </div>
              <Button onClick={addSnapshot} disabled={saving} className="w-full text-white rounded-lg" style={{ background: "#8C57FF" }}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Snapshot
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* No metrics hint */}
      {!latestSnapshot && (
        <div
          className="rounded-xl p-4 flex items-center gap-3"
          style={{ background: "rgba(140, 87, 255, 0.06)", border: "1px solid rgba(140, 87, 255, 0.15)" }}
        >
          <BarChart3 className="h-5 w-5 shrink-0" style={{ color: "#8C57FF" }} />
          <p className="text-sm" style={{ color: "#3A3541AD" }}>
            No metrics logged yet. Click <strong>Log Today&apos;s Metrics</strong> to manually enter your LinkedIn stats, or connect LinkedIn API for automatic tracking.
          </p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Followers"
          value={latestSnapshot?.followers_count}
          change={getChange(latestSnapshot?.followers_count ?? null, prevSnapshot?.followers_count ?? null)}
          color="#8C57FF"
        />
        <StatCard
          icon={Eye}
          label="Profile Views"
          value={latestSnapshot?.profile_views}
          change={getChange(latestSnapshot?.profile_views ?? null, prevSnapshot?.profile_views ?? null)}
          color="#16B1FF"
        />
        <StatCard
          icon={BarChart3}
          label="Post Impressions"
          value={latestSnapshot?.post_impressions}
          change={getChange(latestSnapshot?.post_impressions ?? null, prevSnapshot?.post_impressions ?? null)}
          color="#FFB400"
        />
        <StatCard
          icon={TrendingUp}
          label="Engagement Rate"
          value={latestSnapshot?.engagement_rate ? `${latestSnapshot.engagement_rate}%` : null}
          change={getChange(latestSnapshot?.engagement_rate ?? null, prevSnapshot?.engagement_rate ?? null)}
          color="#56CA00"
        />
      </div>

      {/* Follower Growth Chart (simple bar visualization) */}
      {snapshots.length > 1 && (
        <div
          className="rounded-xl bg-white p-6"
          style={{ border: "1px solid rgba(58, 53, 65, 0.08)", boxShadow: "0 2px 9px rgba(58, 53, 65, 0.04)" }}
        >
          <h2 className="text-base font-semibold mb-4" style={{ color: "#3A3541DE" }}>Follower Growth</h2>
          <div className="flex items-end gap-1.5 h-40">
            {snapshots.slice(-14).map((s, i) => {
              const values = snapshots.slice(-14).map((x) => x.followers_count ?? 0);
              const max = Math.max(...values, 1);
              const height = ((s.followers_count ?? 0) / max) * 100;
              return (
                <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md transition-all min-h-[4px]"
                    style={{
                      height: `${Math.max(height, 3)}%`,
                      background: i === snapshots.slice(-14).length - 1 ? "#8C57FF" : "rgba(140, 87, 255, 0.25)",
                    }}
                    title={`${s.snapshot_date}: ${s.followers_count ?? 0}`}
                  />
                  <span className="text-[9px] truncate w-full text-center" style={{ color: "#3A354180" }}>
                    {new Date(s.snapshot_date).getDate()}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs mt-2 text-center" style={{ color: "#3A354180" }}>
            Last {Math.min(snapshots.length, 14)} snapshots
          </p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Milestones Roadmap */}
        <div
          className="rounded-xl bg-white p-6"
          style={{ border: "1px solid rgba(58, 53, 65, 0.08)", boxShadow: "0 2px 9px rgba(58, 53, 65, 0.04)" }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5" style={{ color: "#FFB400" }} />
              <h2 className="text-base font-semibold" style={{ color: "#3A3541DE" }}>Goal Roadmap</h2>
            </div>
            <Dialog open={showMilestoneDialog} onOpenChange={setShowMilestoneDialog}>
              <DialogTrigger
                render={
                  <Button variant="ghost" size="sm" className="h-8 text-xs" style={{ color: "#8C57FF" }} />
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Goal
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Milestone Goal</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Title</Label>
                    <Input placeholder="e.g. Reach 5,000 followers" value={milestoneForm.title} onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Description</Label>
                    <Input placeholder="Why this goal matters" value={milestoneForm.description} onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm">Target Value</Label>
                      <Input placeholder="e.g. 5000" value={milestoneForm.target_value} onChange={(e) => setMilestoneForm({ ...milestoneForm, target_value: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm">Metric</Label>
                      <Select value={milestoneForm.metric_type} onValueChange={(v) => v && setMilestoneForm({ ...milestoneForm, metric_type: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(metricTypeLabels).map(([k, v]) => (
                            <SelectItem key={k} value={k}>{v}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Target Date</Label>
                    <Input type="date" value={milestoneForm.target_date} onChange={(e) => setMilestoneForm({ ...milestoneForm, target_date: e.target.value })} />
                  </div>
                  <Button onClick={addMilestone} disabled={saving || !milestoneForm.title} className="w-full text-white rounded-lg" style={{ background: "#8C57FF" }}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add Goal
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {milestones.length === 0 ? (
            <div className="text-center py-8">
              <Target className="mx-auto h-10 w-10 mb-3" style={{ color: "#3A354140" }} />
              <p className="text-sm" style={{ color: "#3A3541AD" }}>No goals set yet</p>
              <p className="text-xs mt-1" style={{ color: "#3A354180" }}>Add milestones to track your progress</p>
            </div>
          ) : (
            <div className="space-y-4">
              {milestones.map((m) => {
                const progress = m.target_value ? Math.min((m.current_value / m.target_value) * 100, 100) : 0;
                return (
                  <div key={m.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {m.status === "completed" ? (
                          <CheckCircle2 className="h-4 w-4" style={{ color: "#56CA00" }} />
                        ) : (
                          <Circle className="h-4 w-4" style={{ color: "#8C57FF" }} />
                        )}
                        <span className="text-sm font-medium" style={{ color: "#3A3541DE" }}>{m.title}</span>
                      </div>
                      <span className="text-xs font-medium" style={{ color: "#8C57FF" }}>
                        {m.current_value.toLocaleString()}/{m.target_value?.toLocaleString() ?? "?"}
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(140, 87, 255, 0.1)" }}>
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${progress}%`,
                          background: m.status === "completed"
                            ? "#56CA00"
                            : "linear-gradient(90deg, #8C57FF, #A379FF)",
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]" style={{ color: "#3A354180" }}>
                      <span>{metricTypeLabels[m.metric_type]}</span>
                      {m.target_date && (
                        <span>Due: {new Date(m.target_date).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Engagement Tasks */}
        <div
          className="rounded-xl bg-white p-6"
          style={{ border: "1px solid rgba(58, 53, 65, 0.08)", boxShadow: "0 2px 9px rgba(58, 53, 65, 0.04)" }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5" style={{ color: "#8C57FF" }} />
              <h2 className="text-base font-semibold" style={{ color: "#3A3541DE" }}>Engagement Actions</h2>
            </div>
            <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
              <DialogTrigger
                render={
                  <Button variant="ghost" size="sm" className="h-8 text-xs" style={{ color: "#8C57FF" }} />
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Task
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Engagement Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <Label className="text-sm">Type</Label>
                    <Select value={taskForm.task_type} onValueChange={(v) => v && setTaskForm({ ...taskForm, task_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(taskTypeLabels).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Title</Label>
                    <Input placeholder="e.g. Comment on 5 competitor posts" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Target (optional)</Label>
                    <Input placeholder="e.g. @competitor_name" value={taskForm.target_name} onChange={(e) => setTaskForm({ ...taskForm, target_name: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm">Priority</Label>
                    <Select value={taskForm.priority} onValueChange={(v) => v && setTaskForm({ ...taskForm, priority: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={addTask} disabled={saving || !taskForm.title} className="w-full text-white rounded-lg" style={{ background: "#8C57FF" }}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {pendingTasks.length === 0 && completedTasks.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 className="mx-auto h-10 w-10 mb-3" style={{ color: "#3A354140" }} />
              <p className="text-sm" style={{ color: "#3A3541AD" }}>No engagement tasks</p>
              <p className="text-xs mt-1" style={{ color: "#3A354180" }}>Add tasks like commenting, connecting, or sharing</p>
            </div>
          ) : (
            <div className="space-y-2">
              {pendingTasks.map((task) => {
                const Icon = taskTypeIcons[task.task_type] || Zap;
                const priorityColor = task.priority === "high" ? "#FF4C51" : task.priority === "medium" ? "#FFB400" : "#56CA00";
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-black/[0.02]"
                  >
                    <button
                      onClick={() => completeTask(task.id)}
                      className="shrink-0"
                    >
                      <Circle className="h-[18px] w-[18px]" style={{ color: "#3A354140" }} />
                    </button>
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                      style={{ background: `${priorityColor}12` }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color: priorityColor }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "#3A3541DE" }}>{task.title}</p>
                      {task.target_name && (
                        <p className="text-xs truncate" style={{ color: "#3A354180" }}>{task.target_name}</p>
                      )}
                    </div>
                    <span
                      className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                      style={{ background: `${priorityColor}12`, color: priorityColor }}
                    >
                      {task.priority}
                    </span>
                  </div>
                );
              })}
              {completedTasks.length > 0 && (
                <div className="pt-2 mt-2" style={{ borderTop: "1px solid rgba(58, 53, 65, 0.06)" }}>
                  <p className="text-xs font-medium mb-2 px-3" style={{ color: "#3A354180" }}>
                    Completed ({completedTasks.length})
                  </p>
                  {completedTasks.slice(0, 3).map((task) => {
                    const Icon = taskTypeIcons[task.task_type] || Zap;
                    return (
                      <div key={task.id} className="flex items-center gap-3 rounded-lg px-3 py-2 opacity-60">
                        <CheckCircle2 className="h-[18px] w-[18px] shrink-0" style={{ color: "#56CA00" }} />
                        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: "#3A354160" }} />
                        <p className="text-sm line-through truncate" style={{ color: "#3A354180" }}>{task.title}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Performance */}
      <div
        className="rounded-xl bg-white p-6"
        style={{ border: "1px solid rgba(58, 53, 65, 0.08)", boxShadow: "0 2px 9px rgba(58, 53, 65, 0.04)" }}
      >
        <h2 className="text-base font-semibold mb-1" style={{ color: "#3A3541DE" }}>Content Drafts</h2>
        <p className="text-xs mb-5" style={{ color: "#3A354180" }}>
          AI-generated drafts — publish them from the Content page to track real performance
        </p>
        {posts.length === 0 ? (
          <div className="text-center py-8">
            <BarChart3 className="mx-auto h-10 w-10 mb-3" style={{ color: "#3A354140" }} />
            <p className="text-sm" style={{ color: "#3A3541AD" }}>No posts yet</p>
            <p className="text-xs mt-1" style={{ color: "#3A354180" }}>Generate posts from the Calendar to see them here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(58, 53, 65, 0.08)" }}>
                  <th className="text-left font-semibold pb-3 pr-4 text-xs uppercase tracking-wider" style={{ color: "#3A354180" }}>Post</th>
                  <th className="text-left font-semibold pb-3 pr-4 text-xs uppercase tracking-wider" style={{ color: "#3A354180" }}>Format</th>
                  <th className="text-left font-semibold pb-3 pr-4 text-xs uppercase tracking-wider" style={{ color: "#3A354180" }}>Score</th>
                  <th className="text-left font-semibold pb-3 pr-4 text-xs uppercase tracking-wider" style={{ color: "#3A354180" }}>Status</th>
                  <th className="text-left font-semibold pb-3 text-xs uppercase tracking-wider" style={{ color: "#3A354180" }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => {
                  const isPosted = post.status === "posted";
                  return (
                    <tr key={post.id} style={{ borderBottom: "1px solid rgba(58, 53, 65, 0.04)" }}>
                      <td className="py-3 pr-4 max-w-[300px]">
                        <p className="truncate font-medium" style={{ color: "#3A3541DE" }}>
                          {post.title || post.content.slice(0, 60)}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className="text-xs font-medium px-2.5 py-1 rounded-full capitalize"
                          style={{
                            background: post.format === "image" ? "rgba(22, 177, 255, 0.08)" :
                                       post.format === "carousel" ? "rgba(140, 87, 255, 0.08)" :
                                       post.format === "reel" ? "rgba(255, 76, 81, 0.08)" :
                                       "rgba(86, 202, 0, 0.08)",
                            color: post.format === "image" ? "#16B1FF" :
                                   post.format === "carousel" ? "#8C57FF" :
                                   post.format === "reel" ? "#FF4C51" :
                                   "#56CA00",
                          }}
                        >
                          {post.format}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {post.score !== null ? (
                          <span className="font-semibold" style={{ color: post.score >= 7 ? "#56CA00" : post.score >= 5 ? "#FFB400" : "#FF4C51" }}>
                            {post.score}/10
                          </span>
                        ) : (
                          <span style={{ color: "#3A354180" }}>—</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className="text-xs font-medium px-2.5 py-1 rounded-full capitalize"
                          style={{
                            background: isPosted ? "rgba(86, 202, 0, 0.08)" : "rgba(255, 180, 0, 0.08)",
                            color: isPosted ? "#56CA00" : "#FFB400",
                          }}
                        >
                          {post.status || "draft"}
                        </span>
                      </td>
                      <td className="py-3">
                        <span style={{ color: "#3A354180" }}>
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  change,
  color,
}: {
  icon: typeof Users;
  label: string;
  value: number | string | null | undefined;
  change: string | null;
  color: string;
}) {
  const isPositive = change !== null && !change.startsWith("-");

  return (
    <div
      className="rounded-xl bg-white p-5"
      style={{ border: "1px solid rgba(58, 53, 65, 0.08)", boxShadow: "0 2px 9px rgba(58, 53, 65, 0.04)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ background: `${color}12` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        {change !== null && (
          <div className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: isPositive ? "#56CA00" : "#FF4C51" }}>
            {isPositive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            {change}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold" style={{ color: "#3A3541DE" }}>
        {value !== null && value !== undefined ? (typeof value === "number" ? value.toLocaleString() : value) : "—"}
      </div>
      <div className="text-xs mt-1" style={{ color: "#3A354180" }}>{label}</div>
    </div>
  );
}
