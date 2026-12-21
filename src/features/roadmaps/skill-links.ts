/**
 * Maps a skill label (from AI match gaps or job cards) directly to the most relevant
 * Skill Bridge roadmap track URL so students can close missing skills in one click.
 */
export function getRoadmapHrefForSkill(skillName: string): string {
  const s = skillName.toLowerCase();

  // Economics, Finance & Accounting
  if (
    /account|bilan|audit|ifrs|tax|finance|financial|excel|macro|micro|econom|power bi|tableau|cash flow|budget|valuation/.test(
      s
    )
  ) {
    return "/tracks/economics";
  }

  // Management, Marketing, Product & Operations
  if (
    /agile|scrum|pmp|project|product|market|seo|content|brand|hr|human|operation|supply|logistics|quality|lean|sales|crm|negotiation|leadership/.test(
      s
    )
  ) {
    return "/tracks/management";
  }

  // IT & Software Engineering
  if (
    /react|next|node|js|javascript|typescript|python|java|c#|php|laravel|spring|docker|kubernetes|aws|cloud|sql|postgres|mongo|git|linux|cyber|security|ai|llm|ml|data|api|rest|graphql|css|html|tailwind|devops|ci\/cd|testing/.test(
      s
    )
  ) {
    return "/tracks/it";
  }

  return "/roadmaps";
}
