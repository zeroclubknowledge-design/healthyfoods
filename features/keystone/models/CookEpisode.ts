import { list } from "@keystone-6/core";
import { text, relationship, select, integer, timestamp } from "@keystone-6/core/fields";

import { permissions } from "../access";
import { trackingFields } from "./trackingFields";

/**
 * Healthy Foods TV: the admin's weekly cooking videos. Each episode walks through how she prepares
 * a meal, step by step. The video is either uploaded (served from /api/media) or a YouTube/Vimeo link.
 */
export const CookEpisode = list({
  access: {
    operation: {
      query: () => true,
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts,
    },
    filter: {
      query: ({ session }) => (permissions.canManageProducts({ session }) ? true : { status: { equals: "published" } }),
    },
  },
  ui: {
    labelField: "title",
    listView: { initialColumns: ["title", "season", "episodeNumber", "status"] },
  },
  fields: {
    title: text({ validation: { isRequired: true } }),
    season: integer({ defaultValue: 1, validation: { isRequired: true, min: 1 } }),
    episodeNumber: integer({ defaultValue: 1, validation: { isRequired: true, min: 1 } }),
    summary: text({ ui: { displayMode: "textarea" } }),
    steps: text({ ui: { displayMode: "textarea", description: "One step per line" } }),
    ingredients: text({ ui: { displayMode: "textarea", description: "One ingredient per line" } }),
    videoPath: text({ ui: { description: "Uploaded video, served from /api/media" } }),
    videoUrl: text({ ui: { description: "Or a YouTube / Vimeo / MP4 link" } }),
    thumbnailPath: text(),
    durationSeconds: integer(),
    status: select({
      type: "string",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
      ],
      defaultValue: "draft",
      validation: { isRequired: true },
    }),
    publishedAt: timestamp(),
    weeklyMenu: relationship({ ref: "WeeklyMenu" }),
    menuItems: relationship({ ref: "MenuItem", many: true, ui: { description: "Meals cooked in this episode" } }),
    ...trackingFields,
  },
});
