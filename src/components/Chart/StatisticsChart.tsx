import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

interface StatisticsChartProps {
  type: 'line' | 'bar' | 'pie';
  data: any;
  title?: string;
  height?: number | string;
  options?: EChartsOption;
}

/**
 * 统计图表组件 - 基于ECharts
 */
export const StatisticsChart: React.FC<StatisticsChartProps> = ({
  type,
  data,
  title,
  height = 400,
  options = {},
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // 初始化图表
    if (!chartInstanceRef.current) {
      chartInstanceRef.current = echarts.init(chartRef.current);
    }

    const chart = chartInstanceRef.current;

    // 根据类型生成配置
    let chartOptions: EChartsOption = {};

    switch (type) {
      case 'line':
        chartOptions = {
          title: {
            text: title,
            left: 'center',
          },
          tooltip: {
            trigger: 'axis',
          },
          legend: {
            top: 30,
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: data.xAxis || [],
          },
          yAxis: {
            type: 'value',
          },
          series: data.series || [],
        };
        break;

      case 'bar':
        chartOptions = {
          title: {
            text: title,
            left: 'center',
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow',
            },
          },
          legend: {
            top: 30,
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true,
          },
          xAxis: {
            type: 'category',
            data: data.xAxis || [],
          },
          yAxis: {
            type: 'value',
          },
          series: data.series || [],
        };
        break;

      case 'pie':
        chartOptions = {
          title: {
            text: title,
            left: 'center',
          },
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)',
          },
          legend: {
            orient: 'vertical',
            left: 'left',
            top: 30,
          },
          series: [
            {
              name: data.name || '统计',
              type: 'pie',
              radius: '50%',
              data: data.data || [],
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)',
                },
              },
            },
          ],
        };
        break;
    }

    // 合并自定义配置
    const finalOptions = { ...chartOptions, ...options };

    // 设置图表配置
    chart.setOption(finalOptions);

    // 响应式调整
    const handleResize = () => {
      chart.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [type, data, title, options]);

  // 清理图表实例
  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
    };
  }, []);

  return <div ref={chartRef} style={{ width: '100%', height }} />;
};

/**
 * 时段分布饼图
 */
export const TimeDistributionChart: React.FC<{
  data: { morning: number; afternoon: number; evening: number; night: number };
  height?: number;
}> = ({ data, height = 400 }) => {
  const chartData = {
    name: '时段分布',
    data: [
      { value: data.morning, name: '上午(6-12时)' },
      { value: data.afternoon, name: '下午(12-18时)' },
      { value: data.evening, name: '晚上(18-24时)' },
      { value: data.night, name: '夜间(0-6时)' },
    ],
  };

  return <StatisticsChart type="pie" data={chartData} title="时段分布" height={height} />;
};

/**
 * 速度趋势折线图
 */
export const SpeedTrendChart: React.FC<{
  data: Array<{ timestamp: string; speed: number }>;
  height?: number;
}> = ({ data, height = 400 }) => {
  const chartData = {
    xAxis: data.map((item) => new Date(item.timestamp).toLocaleTimeString('zh-CN')),
    series: [
      {
        name: '速度',
        type: 'line',
        data: data.map((item) => item.speed),
        smooth: true,
        areaStyle: {
          opacity: 0.3,
        },
      },
    ],
  };

  return <StatisticsChart type="line" data={chartData} title="速度趋势" height={height} />;
};

/**
 * 车辆里程对比柱状图
 */
export const MileageComparisonChart: React.FC<{
  data: Array<{ vehicleNumber: string; mileage: number }>;
  height?: number;
}> = ({ data, height = 400 }) => {
  const chartData = {
    xAxis: data.map((item) => item.vehicleNumber),
    series: [
      {
        name: '里程',
        type: 'bar',
        data: data.map((item) => item.mileage),
        itemStyle: {
          color: '#5470c6',
        },
      },
    ],
  };

  return (
    <StatisticsChart type="bar" data={chartData} title="车辆里程对比 (km)" height={height} />
  );
};
