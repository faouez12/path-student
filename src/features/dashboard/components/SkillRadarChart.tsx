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
          <PolarGrid stroke="rgba(20, 18, 16, 0.14)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#141210", fontSize: 11, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 5]}
            tickCount={6}
            tick={{ fill: "#5C5552", fontSize: 10 }}
          />
          <Radar
            name={requiredLabel}
            dataKey="required"
            stroke="#957D83"
            fill="#957D83"
            fillOpacity={0.22}
          />
          <Radar
            name={achievedLabel}
            dataKey="achieved"
            stroke="#141210"
            fill="#141210"
            fillOpacity={0.42}
          />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
