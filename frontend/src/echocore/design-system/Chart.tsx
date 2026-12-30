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
  gold?: boolean[];
};
export default function Chart({
  labels,
  gold,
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
  const signature = JSON.stringify({ labels, series, radar, line, max, gold });
  useEffect(() => {
    if (!el.current || !ready) return;
    const node = el.current;
    let chart: ReturnType<typeof init> | undefined;
    const draw = () => {
      if (!chart) return;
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
              data:
                gold && !i
                  ? s.values.map((value, j) =>
                      gold[j] && value != null
                        ? {
                            value,
                            symbolSize: 14,
                            itemStyle: { color: token("ec-gold") || "#a27212" },
                          }
                        : value,
                    )
                  : s.values,
              showAllSymbol: gold ? true : "auto",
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
                  showAllSymbol: gold ? true : "auto",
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
    // Wait for actual dimensions. Transient or hidden panels need no SVG tree.
    const stop = watchPalette(draw);
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      if (!chart) {
        chart = init(node, undefined, { renderer: "svg", width, height });
        chart.on("click", (e) => callback.current?.(e.dataIndex));
        draw();
      } else if (chart.getWidth() !== width || chart.getHeight() !== height)
        chart.resize({ width, height });
    });
    resize.observe(node);
    return () => {
      resize.disconnect();
      stop();
      chart?.dispose();
    };
  }, [signature, ready]);
  return ready ? (
    <div ref={el} className="plot" aria-hidden="true" />
  ) : (
    <p>Insufficient Data</p>
  );
}
