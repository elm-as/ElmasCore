import React from 'react';

export type SoftwareLogoId =
  | 'excel'
  | 'powerbi'
  | 'stata'
  | 'eviews'
  | 'r-studio'
  | 'rstudio'
  | 'spss'
  | 'duckdb'
  | 'jupyter'
  | 'pandas'
  | 'pytorch'
  | 'scikitlearn'
  | 'vscode'
  | 'git'
  | 'docker'
  | 'postgres'
  | 'supabase'
  | 'linux'
  | 'postman'
  | 'blender'
  | 'tauri'
  | 'python'
  | 'typescript'
  | 'react'
  | 'sql'
  | 'go'
  | 'rust'
  | 'cpp'
  | 'flutter';

interface SoftwareBrandLogoProps {
  id: SoftwareLogoId;
  className?: string;
}

const LOGO_SRC_MAP: Record<SoftwareLogoId, string> = {
  excel: '/logos/excel.svg',
  powerbi: '/logos/powerbi.svg',
  stata: '/logos/stata.svg',
  eviews: '/logos/eviews.svg',
  'r-studio': '/logos/r.svg',
  rstudio: '/logos/rstudio.svg',
  spss: '/logos/spss.svg',
  duckdb: '/logos/duckdb.svg',
  jupyter: '/logos/jupyter.svg',
  pandas: '/logos/pandas.svg',
  pytorch: '/logos/pytorch.svg',
  scikitlearn: '/logos/scikitlearn.svg',
  vscode: '/logos/vscode.svg',
  git: '/logos/git.svg',
  docker: '/logos/docker.svg',
  postgres: '/logos/postgresql.svg',
  supabase: '/logos/supabase.svg',
  linux: '/logos/linux.svg',
  postman: '/logos/postman.svg',
  blender: '/logos/blender.svg',
  tauri: '/logos/tauri.svg',
  python: '/logos/python.svg',
  typescript: '/logos/typescript.svg',
  react: '/logos/react.svg',
  sql: '/logos/sql.svg',
  go: '/logos/go.svg',
  rust: '/logos/rust.svg',
  cpp: '/logos/cplusplus.svg',
  flutter: '/logos/flutter.svg',
};

/**
 * Renders the authentic downloaded SVG logo from /public/logos/*.svg.
 */
export function SoftwareBrandLogo({ id, className = 'w-6 h-6' }: SoftwareBrandLogoProps) {
  const src = LOGO_SRC_MAP[id] || '/logos/python.svg';
  return (
    <img
      src={src}
      alt={id}
      loading="lazy"
      decoding="async"
      className={`${className} object-contain select-none shrink-0`}
    />
  );
}
