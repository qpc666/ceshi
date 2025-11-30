import { CategoryNode } from './types';

// Helper to generate IDs to ensure uniqueness
const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substr(2, 9)}`;

export const APP_TITLE = "湖北总队组教处文件管理器";

// The structure defined in the requirements
export const DIRECTORY_STRUCTURE: CategoryNode[] = [
  {
    id: 'cat_yfyd',
    name: '优抚优待',
    children: [
      {
        id: 'cat_yfyd_ww',
        name: '慰问',
        children: [
          { id: 'cat_yfyd_ww_cj', name: '春节慰问' },
          { id: 'cat_yfyd_ww_qy', name: '七一慰问' },
          { id: 'cat_yfyd_ww_sy', name: '十一慰问' },
        ]
      },
      { id: 'cat_yfyd_knjj', name: '困难救济' },
      { id: 'cat_yfyd_jgxs', name: '因公牺牲' },
      { id: 'cat_yfyd_ls', name: '烈士' },
    ]
  },
  {
    id: 'cat_dw',
    name: '党委',
    children: [
      { id: 'cat_dw_dwh', name: '党委会' },
      { id: 'cat_dw_zxzz', name: '党委中心组学习' },
      { id: 'cat_dw_dwwj', name: '党委文件' },
    ]
  },
  {
    id: 'cat_jl',
    name: '奖励',
    children: [
      { id: 'cat_jl_nb', name: '内部' },
      { id: 'cat_jl_wb', name: '外部' },
    ]
  },
  { id: 'cat_bz', name: '表彰' },
  {
    id: 'cat_dygl',
    name: '党员管理',
    children: [
      { id: 'cat_dygl_fzdy', name: '发展党员' },
      { id: 'cat_dygl_df', name: '党费' },
      { id: 'cat_dygl_dzzgxzj', name: '党组织关系转接' },
      { id: 'cat_dygl_dntj', name: '党内统计' },
    ]
  },
  { id: 'cat_dxps', name: '典型培树' },
  { id: 'cat_szyd', name: '三重一大' },
  { id: 'cat_whjs', name: '文化建设' },
  { id: 'cat_zzjs', name: '组织建设' },
  { id: 'cat_jcjy', name: '基础教育' },
  { id: 'cat_ztjy', name: '主题教育' },
  { id: 'cat_qtsw', name: '其他收文' },
];

export const YEARS = Array.from({ length: 15 }, (_, i) => new Date().getFullYear() - i + 1).reverse();
