"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminStats, QuestionStat } from "@/app/types/survey";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface StatsDashboardProps {
  adminKey: string;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"];

export function StatsDashboard({ adminKey }: StatsDashboardProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [adminKey]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/admin/stats", {
        headers: {
          "X-Admin-Key": adminKey,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError("Unauthorized - Invalid admin key");
        } else {
          setError("Failed to fetch statistics");
        }
        return;
      }

      const data = await response.json();
      setStats(data);
      setError(null);
    } catch (error) {
      console.error("Error fetching stats:", error);
      setError("Failed to fetch statistics");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        <p className="mt-4 text-gray-600">Loading statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-red-800">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-gray-600">No statistics available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Responses</CardTitle>
            <CardDescription>All survey sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalResponses}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Completed Sessions</CardTitle>
            <CardDescription>Sessions with submitted responses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.completedSessions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Completion Rate</CardTitle>
            <CardDescription>Percentage of completed surveys</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.completionRate.toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Question Statistics */}
      {stats.questionStats.map((questionStat, index) => (
        <Card key={questionStat.questionId}>
          <CardHeader>
            <CardTitle className="text-lg">{questionStat.questionText}</CardTitle>
            <CardDescription>
              Type: {questionStat.questionType === "multiple_choice" ? "Single Choice" : "Multiple Select"} | 
              Total Responses: {questionStat.totalResponses}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {questionStat.totalResponses > 0 ? (
              <div className="mt-4">
                {questionStat.questionType === "multiple_choice" ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={Object.entries(questionStat.distribution).map(([name, value]) => ({ name, value }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={Object.entries(questionStat.distribution).map(([name, value]) => ({ name, value }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {Object.entries(questionStat.distribution).map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No responses yet</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
