/**
 * Route Type Definitions
 */

import { ComponentType } from 'react';

export interface RouteConfig {
  path: string;
  component: ComponentType<any>;
  exact?: boolean;
  children?: RouteConfig[];
}

export interface RouteGroup {
  name: string;
  basePath: string;
  routes: RouteConfig[];
  requiresAuth?: boolean;
  requiresLayout?: boolean;
}

export type RouteConfigMap = Record<string, RouteConfig[]>;
