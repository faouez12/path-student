"use client";

import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export type RadarPoint = {
  skillId: string;
  name: string;
  requiredLevel: number;
  achievedLevel: number;
};

/**
 * Recharts Skill Radar comparing the student's current level vs Dream Job target level.
 */
export function SkillRadarChart({
  data,
  achievedLabel,
  requiredLabel,
}: {
  data: RadarPoint[];
  achievedLabel: string;
  requiredLabel: string;
}) {
  if (data.length === 0) return null;

  const chartData = data.slice(0, 7).map((item) => ({
    subject: item.name.length > 14 ? `${item.name.slice(0, 12)}…` : item.name,
    achieved: item.achievedLevel,
    required: item.requiredLevel,
  }));

  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
          <PolarGrid stroke="#E2E8F0" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 5]}
            tickCount={6}
            tick={{ fill: "#94A3B8", fontSize: 10 }}
          />
          <Radar
            name={requiredLabel}
            dataKey="required"
            stroke="#94A3B8"
            fill="#CBD5E1"
            fillOpacity={0.25}
          />
          <Radar
            name={achievedLabel}
            dataKey="achieved"
            stroke="#4F46E5"
            fill="#4F46E5"
            fillOpacity={0.45}
          />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
