import { describe, expect, it } from "vitest";
import { buildStreamingEmbedUrl } from "../it-roadmaps-data";
import { ALL_ROADMAP_CATALOG } from "@/features/roadmaps/catalog";

describe("ALL_ROADMAP_CATALOG (IT + Management + Economics unique video invariant)", () => {
  it("assigns a globally unique 11-char youtubeId to every clickable roadmap node button across all 3 domains", () => {
    const seenVideoIds = new Map<string, string>();
    const duplicates: Array<{ youtubeId: string; first: string; second: string }> = [];
    const buttonIds: string[] = [];

    for (const entry of ALL_ROADMAP_CATALOG) {
      expect(entry.stages.length).toBeGreaterThan(0);

      for (const stage of entry.stages) {
        buttonIds.push(stage.coreYoutubeId);
        expect(stage.coreYoutubeId).toMatch(/^[A-Za-z0-9_-]{11}$/);

        const existingCore = seenVideoIds.get(stage.coreYoutubeId);
        if (existingCore) {
          duplicates.push({
            youtubeId: stage.coreYoutubeId,
            first: existingCore,
            second: `${entry.slug} -> ${stage.id}`,
          });
        } else {
          seenVideoIds.set(stage.coreYoutubeId, `${entry.slug} -> ${stage.id}`);
        }

        for (const group of stage.branches) {
          for (const topic of group.topics) {
            buttonIds.push(topic.youtubeId);
            expect(topic.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/);

            const existingTopic = seenVideoIds.get(topic.youtubeId);
            if (existingTopic) {
              duplicates.push({
                youtubeId: topic.youtubeId,
                first: existingTopic,
                second: `${entry.slug} -> ${topic.id}`,
              });
            } else {
              seenVideoIds.set(topic.youtubeId, `${entry.slug} -> ${topic.id}`);
            }
          }
        }
      }
    }

    expect(duplicates).toEqual([]);
    expect(buttonIds.length).toBeGreaterThanOrEqual(45);
  });

  it("ensures every relatedSlug resolves cleanly and builds youtube-nocookie streaming URLs", () => {
    const slugs = new Set(ALL_ROADMAP_CATALOG.map((e) => e.slug));
    for (const entry of ALL_ROADMAP_CATALOG) {
      for (const rel of entry.relatedSlugs) {
        expect(slugs.has(rel)).toBe(true);
      }
      expect(buildStreamingEmbedUrl(entry.featuredYoutubeId)).toBe(
        `https://www.youtube-nocookie.com/embed/${entry.featuredYoutubeId}?rel=0&modestbranding=1`
      );
    }
  });
});
