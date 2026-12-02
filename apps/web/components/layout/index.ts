import type { NavItem } from '@/types';

export interface HeaderContract {
  navItems: NavItem[];
  showAnnouncementBar?: boolean;
}

export interface FooterLinkGroup {
  heading: string;
  links: Array<{ label: string; href: string }>;
}
