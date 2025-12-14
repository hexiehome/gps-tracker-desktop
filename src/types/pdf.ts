/**
 * PDF模板配置结构
 */
export interface PDFTemplateConfig {
  header: {
    logo?: string;
    title: string;
  };
  vehicleInfo: {
    enabled: boolean;
    fields: string[];
  };
  map: {
    enabled: boolean;
    width: number;
    height: number;
  };
  charts: {
    enabled: boolean;
    chartTypes: Array<'speed' | 'mileage' | 'timeDistribution'>;
  };
  table: {
    enabled: boolean;
    maxRows: number;
  };
  footer: {
    enabled: boolean;
    showPageNumber: boolean;
    showGenerateTime: boolean;
  };
}

/**
 * PDF模板配置
 */
export interface PDFTemplate {
  id?: number;
  name: string;
  templateConfig: PDFTemplateConfig;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * PDF导出参数
 */
export interface PDFExportParams {
  vehicleNumber: string;
  startTime: string;
  endTime: string;
  templateId?: number;
  outputPath?: string;
}
