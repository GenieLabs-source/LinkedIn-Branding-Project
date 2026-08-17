"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";

interface CompetitorRadarProps {
  userData: Record<string, number>;
  competitorData: Record<string, number>[];
  competitorNames: string[];
}

export function CompetitorRadarChart({
  userData,
  competitorData,
  competitorNames,
}: CompetitorRadarProps) {
  const categories = Object.keys(userData);

  const data = categories.map((cat) => {
    const entry: Record<string, string | number> = { category: cat, You: userData[cat] };
    competitorData.forEach((cd, i) => {
      entry[competitorNames[i] || `Competitor ${i + 1}`] = cd[cat] || 0;
    });
    return entry;
  });

  const colors = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <BarChart3 className="h-5 w-5 text-primary" />
          Competitive Positioning
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={data}>
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
            />
            <Radar
              name="You"
              dataKey="You"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.2}
              strokeWidth={2}
            />
            {competitorNames.map((name, i) => (
              <Radar
                key={name}
                name={name}
                dataKey={name}
                stroke={colors[(i + 1) % colors.length]}
                fill={colors[(i + 1) % colors.length]}
                fillOpacity={0.05}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            ))}
            <Legend
              wrapperStyle={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
