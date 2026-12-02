import type { Project, ProjectIndustry, ProjectStatus } from '@/data/types';

export type IndustryFilter = ProjectIndustry | 'all';

const STATUS_ORDER: ProjectStatus[] = ['in_progress', 'completed'];

export function formatStatusLabel(status: ProjectStatus): string {
  switch (status) {
    case 'in_progress':
      return 'In Progress';
    case 'completed':
      return 'Completed';
    default:
      return status;
  }
}

function getStatusRank(status: ProjectStatus): number {
  const index = STATUS_ORDER.indexOf(status);
  return index === -1 ? STATUS_ORDER.length : index;
}

function getPeriodEndWeight(project: Project): number {
  return project.period.endYear === 'Present' ? Number.POSITIVE_INFINITY : project.period.endYear;
}

function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const statusDelta = getStatusRank(a.status) - getStatusRank(b.status);
    if (statusDelta !== 0) return statusDelta;

    const endYearDelta = getPeriodEndWeight(b) - getPeriodEndWeight(a);
    if (endYearDelta !== 0) return endYearDelta;

    return a.period.startYear - b.period.startYear;
  });
}

export function filterProjects(projects: Project[], industry: IndustryFilter): Project[] {
  return sortProjects(
    industry === 'all' ? projects : projects.filter((project) => project.industry === industry),
  );
}
