"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const BAR_COLOR = "#A67550";
const PIE_COLORS = ["#A67550", "#3D6B44", "#8A8278", "#9B2C2C", "#8B6914"];

export function RevenueChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div style={{ width: "100%", height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#8A8278" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#8A8278" }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${v}`} width={48} />
          <Tooltip formatter={(v) => [fmt(Number(v)), "Receita"]} contentStyle={{ fontSize: 12, border: "1px solid #E0DAD2", borderRadius: 8 }} />
          <Bar dataKey="value" fill={BAR_COLOR} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusPieChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div style={{ width: "100%", height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="45%" outerRadius={70} dataKey="value" nameKey="name" label={({ percent }) => `${Math.round((percent ?? 0) * 100)}%`} labelLine={false}>
            {data.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => [v, "Sessões"]} contentStyle={{ fontSize: 12, border: "1px solid #E0DAD2", borderRadius: 8 }} />
          <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OcupacaoChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div style={{ width: "100%", height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <XAxis type="number" tick={{ fontSize: 12, fill: "#8A8278" }} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: "#8A8278" }} axisLine={false} tickLine={false} width={32} />
          <Tooltip formatter={(v) => [v, "Sessões"]} contentStyle={{ fontSize: 12, border: "1px solid #E0DAD2", borderRadius: 8 }} />
          <Bar dataKey="value" fill={BAR_COLOR} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
