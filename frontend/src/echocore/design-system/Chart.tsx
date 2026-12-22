import { watchPalette } from "../design-system/appearance";
import { useEffect, useRef } from "react";
import { init, use } from "echarts/core";
import { LineChart, BarChart, RadarChart } from "echarts/charts";
import {
  TooltipComponent,
  GridComponent,
  RadarComponent,
} from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
use([
  TooltipComponent,
  LineChart,
  BarChart,
  RadarChart,
  GridComponent,
  RadarComponent,
  SVGRenderer,
]);
type Props = {
  labels: string[];
  series: { name: string; values: (number | null)[] }[];
  line?: boolean;
  max?: number;
  select?: (index: number) => void;
  radar: boolean;
};
export default function Chart({
  labels,
  series,
  radar,
  line,
  max = 100,
  select,
}: Props) {
  const el = useRef<HTMLDivElement>(null);
  const ready = series.some((s) => s.values.some((x) => x != null));
  const callback = useRef(select);
  callback.current = select;
  const signature = JSON.stringify({ labels, series, radar, line, max });
  useEffect(() => {
    if (!el.current || !ready) return;
    const chart = init(el.current, undefined, { renderer: "svg" });
    const draw = () => {
      const css = getComputedStyle(document.documentElement);
      const token = (k: string) => css.getPropertyValue("--" + k).trim();
      const ink = token("color-text-primary"),
        grid = token("muted"),
        colors = [token("series-one"), token("series-two")];
      const base = {
        animation: false,
        tooltip: callback.current
          ? {
              trigger: "item",
              renderMode: "richText",
              confine: true,
              transitionDuration: 0,
              formatter: (entry: { dataIndex: number; value: number }) =>
                labels[entry.dataIndex] +
                " · " +
                entry.value.toLocaleString("en", { maximumFractionDigits: 1 }) +
                (max === 100 ? "%" : " credits"),
            }
          : undefined,
        color: colors,
        textStyle: { color: ink, fontFamily: token("body") },
      };
      if (line) {
        chart.setOption(
          {
            ...base,
            grid: { top: 20, bottom: 36, left: 55, right: 25 },
            xAxis: {
              type: "category",
              data: labels,
              axisLabel: { color: ink, hideOverlap: true },
            },
            yAxis: {
              type: "value",
              min: 0,
              max,
              axisLabel: { color: ink },
              splitLine: { lineStyle: { color: grid, type: "dotted" } },
            },
            series: series.map((s, i) => ({
              name: s.name,
              type: "line",
              data: s.values,
              symbol: i ? "diamond" : "circle",
              symbolSize: 10,
              connectNulls: false,
              lineStyle: { type: i ? "dashed" : "solid" },
            })),
          },
          true,
        );
      } else if (radar && series.every((s) => !s.values.includes(null))) {
        chart.setOption(
          {
            ...base,
            radar: {
              radius: "58%",
              axisName: { color: ink },
              nameGap: 7,
              indicator: labels.map((name) => ({ name, max: 100 })),
              splitNumber: 4,
              splitArea: { show: false },
              axisLine: { lineStyle: { color: grid } },
              splitLine: { lineStyle: { color: grid } },
            },
            series: [
              {
                type: "radar",
                data: series.map((s, i) => ({
                  value: s.values,
                  name: s.name,
                  symbol: i ? "diamond" : "circle",
                  lineStyle: { width: 3, type: i ? "dashed" : "solid" },
                })),
              },
            ],
          },
          true,
        );
      } else
        chart.setOption(
          {
            ...base,
            grid: { top: 10, bottom: 28, left: 62, right: 24 },
            xAxis: {
              type: "value",
              max: 100,
              interval: 50,
              axisLabel: { formatter: "{value}%", color: ink },
              splitLine: { lineStyle: { color: grid, type: "dotted" } },
            },
            yAxis: {
              type: "category",
              inverse: true,
              data: labels,
              axisLabel: { color: ink },
              axisLine: { lineStyle: { color: grid } },
              axisTick: { show: false },
            },
            series: series.map((s, i) => ({
              type: "bar",
              name: s.name,
              data: s.values,
              barWidth: 12,
              itemStyle: { borderRadius: i ? 0 : 6 },
            })),
          },
          true,
        );
    };
    chart.on("click", (e) => callback.current?.(e.dataIndex));
    draw();
    const stop = watchPalette(draw);
    const resize = new ResizeObserver(() => chart.resize());
    resize.observe(el.current);
    return () => {
      resize.disconnect();
      stop();
      chart.dispose();
    };
  }, [signature, ready]);
  return ready ? (
    <div ref={el} className="plot" aria-hidden="true" />
  ) : (
    <p>Insufficient Data</p>
  );
}
