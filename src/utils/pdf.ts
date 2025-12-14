import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { PDFExportParams, PDFTemplate } from '../types/pdf';
import type { GPSData, VehicleStatistics } from '../types/gps';

/**
 * 导出PDF报表
 */
export async function exportPDFReport(params: PDFExportParams): Promise<string> {
  const { template, data, statistics, filePath } = params;

  // 创建PDF文档
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // 添加中文字体支持（需要额外配置）
  // 这里使用默认字体，实际项目中需要添加中文字体

  let yPosition = 20;

  // 渲染标题
  if (template.title) {
    pdf.setFontSize(18);
    pdf.text(template.title, 105, yPosition, { align: 'center' });
    yPosition += 15;
  }

  // 渲染统计信息
  if (template.includeStatistics && statistics) {
    yPosition = renderStatistics(pdf, statistics, yPosition);
  }

  // 渲染数据表格
  if (template.includeDataTable && data && data.length > 0) {
    yPosition = await renderDataTable(pdf, data, yPosition, template.maxDataRows);
  }

  // 渲染地图截图
  if (template.includeMap && params.mapImageData) {
    yPosition = await renderMapImage(pdf, params.mapImageData, yPosition);
  }

  // 渲染图表
  if (template.includeCharts && params.chartImageData) {
    yPosition = await renderChartImages(pdf, params.chartImageData, yPosition);
  }

  // 添加页脚
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(10);
    pdf.text(
      `第 ${i} 页，共 ${pageCount} 页`,
      105,
      287,
      { align: 'center' }
    );
    pdf.text(
      `生成时间: ${new Date().toLocaleString('zh-CN')}`,
      105,
      292,
      { align: 'center' }
    );
  }

  // 保存PDF
  await pdf.save(filePath);

  return filePath;
}

/**
 * 渲染统计信息
 */
function renderStatistics(
  pdf: jsPDF,
  statistics: VehicleStatistics,
  startY: number
): number {
  let y = startY;

  pdf.setFontSize(14);
  pdf.text('统计信息', 20, y);
  y += 10;

  pdf.setFontSize(10);
  const stats = [
    `车牌号: ${statistics.vehicleNumber}`,
    `总里程: ${statistics.totalMileage.toFixed(2)} km`,
    `总时长: ${statistics.totalDuration.toFixed(2)} 小时`,
    `平均速度: ${statistics.averageSpeed.toFixed(2)} km/h`,
    `最高速度: ${statistics.maxSpeed.toFixed(2)} km/h`,
    `停留点数量: ${statistics.stayPoints.length}`,
    `开始时间: ${new Date(statistics.startTime).toLocaleString('zh-CN')}`,
    `结束时间: ${new Date(statistics.endTime).toLocaleString('zh-CN')}`,
  ];

  stats.forEach((stat) => {
    pdf.text(stat, 25, y);
    y += 7;
  });

  y += 5;
  return y;
}

/**
 * 渲染数据表格
 */
async function renderDataTable(
  pdf: jsPDF,
  data: GPSData[],
  startY: number,
  maxRows?: number
): Promise<number> {
  let y = startY;

  pdf.setFontSize(14);
  pdf.text('GPS数据', 20, y);
  y += 10;

  // 限制数据行数
  const displayData = maxRows ? data.slice(0, maxRows) : data;

  // 表头
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'bold');
  const headers = ['车牌号', '经度', '纬度', '时间', '速度', '方向'];
  const colWidths = [30, 25, 25, 40, 20, 20];
  let x = 20;

  headers.forEach((header, i) => {
    pdf.text(header, x, y);
    x += colWidths[i];
  });

  y += 7;
  pdf.setFont(undefined, 'normal');

  // 数据行
  for (const row of displayData) {
    // 检查是否需要新页面
    if (y > 270) {
      pdf.addPage();
      y = 20;
    }

    x = 20;
    const values = [
      row.vehicleNumber,
      Number(row.longitude).toFixed(6),
      Number(row.latitude).toFixed(6),
      new Date(row.timestamp).toLocaleString('zh-CN'),
      row.speed?.toString() || '0',
      row.direction?.toString() || '0',
    ];

    values.forEach((value, i) => {
      pdf.text(value, x, y);
      x += colWidths[i];
    });

    y += 6;
  }

  if (maxRows && data.length > maxRows) {
    y += 5;
    pdf.text(`... 还有 ${data.length - maxRows} 条数据未显示`, 20, y);
    y += 7;
  }

  y += 10;
  return y;
}

/**
 * 渲染地图图片
 */
async function renderMapImage(
  pdf: jsPDF,
  imageData: string,
  startY: number
): Promise<number> {
  let y = startY;

  // 检查是否需要新页面
  if (y > 200) {
    pdf.addPage();
    y = 20;
  }

  pdf.setFontSize(14);
  pdf.text('轨迹地图', 20, y);
  y += 10;

  // 添加图片（保持宽高比）
  const imgWidth = 170;
  const imgHeight = 100;

  pdf.addImage(imageData, 'PNG', 20, y, imgWidth, imgHeight);
  y += imgHeight + 10;

  return y;
}

/**
 * 渲染图表图片
 */
async function renderChartImages(
  pdf: jsPDF,
  chartImages: string[],
  startY: number
): Promise<number> {
  let y = startY;

  for (const imageData of chartImages) {
    // 检查是否需要新页面
    if (y > 200) {
      pdf.addPage();
      y = 20;
    }

    pdf.setFontSize(14);
    pdf.text('统计图表', 20, y);
    y += 10;

    // 添加图片
    const imgWidth = 170;
    const imgHeight = 100;

    pdf.addImage(imageData, 'PNG', 20, y, imgWidth, imgHeight);
    y += imgHeight + 10;
  }

  return y;
}

/**
 * 将HTML元素转换为图片数据
 */
export async function htmlToImageData(element: HTMLElement): Promise<string> {
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
  });

  return canvas.toDataURL('image/png');
}

/**
 * 生成PDF文件名
 */
export function generatePDFFileName(vehicleNumber?: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const vehicle = vehicleNumber ? `_${vehicleNumber}` : '';
  return `GPS报表${vehicle}_${timestamp}.pdf`;
}
