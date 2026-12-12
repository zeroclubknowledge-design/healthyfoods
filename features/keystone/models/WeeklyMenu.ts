import { list } from "@keystone-6/core";
import { text, relationship, select } from "@keystone-6/core/fields";

import { permissions } from "../access";
import { trackingFields } from "./trackingFields";
import { isSaturday } from "../../lib/weekly-menu";

/**
 * One cooking week: the meals the admin will cook on `cookDate` (a Saturday). Customers order and
 * pay Monday–Friday of that week; every paid order is linked here so the kitchen can prep it.
 */
export const WeeklyMenu = list({
  access: {
    operation: {
      query: () => true,
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts,
    },
    filter: {
      // Guests only ever see published weeks; the kitchen sees drafts too.
      query: ({ session }) => (permissions.canManageProducts({ session }) || permissions.canReadOrders({ session }) ? true : { status: { equals: "published" } }),
    },
  },
  ui: {
    labelField: "title",
    listView: { initialColumns: ["title", "cookDate", "status"] },
  },
  hooks: {
    validate: ({ resolvedData, item, addValidationError }: any) => {
      const cookDate = resolvedData.cookDate ?? item?.cookDate;
      if (!isSaturday(String(cookDate || ""))) addValidationError("Cook day must be a Saturday (YYYY-MM-DD)");
    },
  },
  fields: {
    title: text({ validation: { isRequired: true }, ui: { description: "e.g. “Week of 19 December”" } }),
    cookDate: text({
      isIndexed: "unique",
      validation: { isRequired: true },
      ui: { description: "The Saturday these meals are cooked (YYYY-MM-DD). Ordering runs Monday–Friday before it." },
    }),
    status: select({
      type: "string",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
      ],
      defaultValue: "draft",
      validation: { isRequired: true },
    }),
    note: text({ ui: { displayMode: "textarea", description: "Optional message shown above the menu" } }),
    menuItems: relationship({ ref: "MenuItem", many: true, ui: { description: "Meals available this Saturday" } }),
    orders: relationship({ ref: "RestaurantOrder.weeklyMenu", many: true, ui: { createView: { fieldMode: "hidden" }, itemView: { fieldMode: "read" } } }),
    ...trackingFields,
  },
});
