"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// features/keystone/utils/requestClientIp.ts
function normalizeIp(value) {
  if (typeof value !== "string" || value.includes("%") || !(0, import_node_net.isIP)(value)) return void 0;
  if ((0, import_node_net.isIP)(value) === 4) return value;
  const canonical = new URL(`http://[${value}]/`).hostname.slice(1, -1);
  const mapped = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(canonical);
  if (mapped) {
    const high = parseInt(mapped[1], 16), low = parseInt(mapped[2], 16);
    return [high >>> 8, high & 255, low >>> 8, low & 255].join(".");
  }
  return canonical;
}
function requestClientIp(request) {
  return normalizeIp(request?.socket?.remoteAddress);
}
var import_node_net;
var init_requestClientIp = __esm({
  "features/keystone/utils/requestClientIp.ts"() {
    "use strict";
    import_node_net = require("node:net");
  }
});

// features/keystone/utils/apiKeyPolicy.ts
function scopeAllowsPermission(scopes, permission) {
  return Array.isArray(scopes) && scopes.some((scope) => typeof scope === "string" && API_SCOPE_PERMISSIONS[scope]?.includes(permission));
}
function validApiKeyScopes(scopes, role) {
  return Array.isArray(scopes) && scopes.length > 0 && scopes.every((scope) => {
    const required = typeof scope === "string" && API_SCOPE_PERMISSIONS[scope];
    return required && required.every((permission) => role?.[permission] === true);
  });
}
function apiKeyIsUsable(key, request, now = Date.now()) {
  if (key.status !== "active" || !key.userId) return false;
  if (key.expiresAt && (!Number.isFinite(Date.parse(String(key.expiresAt))) || Date.parse(String(key.expiresAt)) <= now)) return false;
  if (!Array.isArray(key.scopes) || !key.scopes.length || key.scopes.some((s) => typeof s !== "string" || !Object.hasOwn(API_SCOPE_PERMISSIONS, s))) return false;
  const allowed = key.restrictedToIPs;
  if (allowed != null && !Array.isArray(allowed)) return false;
  const actual = requestClientIp(request);
  return !allowed?.length || Boolean(actual && allowed.some((ip) => normalizeIp(ip) === actual));
}
var API_SCOPE_PERMISSIONS;
var init_apiKeyPolicy = __esm({
  "features/keystone/utils/apiKeyPolicy.ts"() {
    "use strict";
    init_requestClientIp();
    init_requestClientIp();
    API_SCOPE_PERMISSIONS = {
      read_orders: ["canReadOrders"],
      write_orders: ["canReadOrders", "canManageOrders"],
      read_menu: ["canReadProducts"],
      write_menu: ["canReadProducts", "canManageProducts"],
      read_reservations: ["canReadTables"],
      write_reservations: ["canReadTables", "canManageTables"],
      read_inventory: ["canReadInventory"],
      write_inventory: ["canReadInventory", "canManageInventory"],
      read_payments: ["canReadPayments"],
      write_payments: ["canReadPayments", "canManagePayments"]
    };
  }
});

// features/keystone/access.ts
function isSignedIn({ session }) {
  return Boolean(session && session.data?.isActive !== false && !session.apiKeyId && !session.apiKeyScopes);
}
function hasPermission(session, permission) {
  if (!session || session.data?.isActive === false) return false;
  const grantedByRole = session.data?.role?.[permission] === true;
  if (session.apiKeyId || session.apiKeyScopes) {
    return grantedByRole && scopeAllowsPermission(session.apiKeyScopes, permission);
  }
  return grantedByRole;
}
var permissions, rules;
var init_access = __esm({
  "features/keystone/access.ts"() {
    "use strict";
    init_apiKeyPolicy();
    permissions = {
      canAccessDashboard: ({ session }) => hasPermission(session, "canAccessDashboard"),
      canReadOrders: ({ session }) => hasPermission(session, "canReadOrders"),
      canManageOrders: ({ session }) => hasPermission(session, "canManageOrders"),
      canReadPayments: ({ session }) => hasPermission(session, "canReadPayments"),
      canManagePayments: ({ session }) => hasPermission(session, "canManagePayments"),
      canReadProducts: ({ session }) => hasPermission(session, "canReadProducts"),
      canManageProducts: ({ session }) => hasPermission(session, "canManageProducts"),
      canReadCart: ({ session }) => hasPermission(session, "canReadCart"),
      canManageCart: ({ session }) => hasPermission(session, "canManageCart"),
      canReadInventory: ({ session }) => hasPermission(session, "canReadInventory"),
      canManageInventory: ({ session }) => hasPermission(session, "canManageInventory"),
      canReadUsers: ({ session }) => hasPermission(session, "canReadUsers"),
      canManageUsers: ({ session }) => hasPermission(session, "canManageUsers"),
      canSeeOtherPeople: ({ session }) => hasPermission(session, "canSeeOtherPeople"),
      canEditOtherPeople: ({ session }) => hasPermission(session, "canEditOtherPeople"),
      canManagePeople: ({ session }) => hasPermission(session, "canManagePeople"),
      canReadRoles: ({ session }) => hasPermission(session, "canReadRoles"),
      canManageRoles: ({ session }) => hasPermission(session, "canManageRoles"),
      canReadKitchen: ({ session }) => hasPermission(session, "canReadKitchen"),
      canManageKitchen: ({ session }) => hasPermission(session, "canManageKitchen"),
      canReadTables: ({ session }) => hasPermission(session, "canReadTables"),
      canManageTables: ({ session }) => hasPermission(session, "canManageTables"),
      canReadStaff: ({ session }) => hasPermission(session, "canReadStaff"),
      canManageStaff: ({ session }) => hasPermission(session, "canManageStaff"),
      canManageSettings: ({ session }) => hasPermission(session, "canManageSettings"),
      canManageOnboarding: ({ session }) => hasPermission(session, "canManageOnboarding"),
      canReadVendors: ({ session }) => hasPermission(session, "canReadVendors"),
      canManageVendors: ({ session }) => hasPermission(session, "canManageVendors"),
      canReadGiftCards: ({ session }) => hasPermission(session, "canReadGiftCards"),
      canManageGiftCards: ({ session }) => hasPermission(session, "canManageGiftCards"),
      canReadDiscounts: ({ session }) => hasPermission(session, "canReadDiscounts"),
      canManageDiscounts: ({ session }) => hasPermission(session, "canManageDiscounts")
    };
    rules = {
      canManageOrders({ session }) {
        if (permissions.canManageOrders({ session })) return true;
        return false;
      },
      canManagePayments({ session }) {
        if (permissions.canManagePayments({ session })) return true;
        return false;
      },
      canReadPeople({ session }) {
        if (!isSignedIn({ session })) return false;
        if (permissions.canSeeOtherPeople({ session })) return true;
        return { id: { equals: session?.itemId } };
      },
      canUpdatePeople({ session }) {
        if (!isSignedIn({ session })) return false;
        if (permissions.canEditOtherPeople({ session })) return true;
        return { id: { equals: session?.itemId } };
      }
    };
  }
});

// features/keystone/utils/audit.ts
async function appendAuditEventWithClient(prisma, actorId, input) {
  const eventKey = input.eventKey || import_node_crypto.default.randomUUID();
  return prisma.auditEvent.upsert({
    where: { eventKey },
    update: {},
    create: {
      eventKey,
      eventType: input.eventType,
      entityType: input.entityType,
      entityId: input.entityId,
      reason: input.reason || "",
      before: input.before ?? void 0,
      after: input.after ?? void 0,
      metadata: input.metadata ?? void 0,
      actorId: actorId || null,
      approverId: input.approverId || null
    }
  });
}
async function appendAuditEvent(context, input) {
  return appendAuditEventWithClient(context.prisma, context.session?.itemId, input);
}
var import_node_crypto;
var init_audit = __esm({
  "features/keystone/utils/audit.ts"() {
    "use strict";
    import_node_crypto = __toESM(require("node:crypto"));
  }
});

// features/keystone/utils/paymentState.ts
function nextPaymentStatus(current, observed) {
  if (["refunded", "partially_refunded"].includes(current)) return current;
  if (current === "succeeded") return current;
  if (observed === "succeeded") return observed;
  if (["failed", "cancelled"].includes(current)) return current;
  if (current === "authorized" && ["pending", "processing"].includes(observed)) return current;
  return observed;
}
function webhookPaymentStatus(type) {
  if (["payment_intent.succeeded", "charge.succeeded", "PAYMENT.CAPTURE.COMPLETED"].includes(type)) return "succeeded";
  if (type === "CHECKOUT.ORDER.APPROVED") return "authorized";
  if (["payment_intent.payment_failed", "PAYMENT.CAPTURE.DENIED", "PAYMENT.CAPTURE.DECLINED"].includes(type)) return "failed";
  if (["payment_intent.canceled", "CHECKOUT.ORDER.VOIDED"].includes(type)) return "cancelled";
  return null;
}
function stripeRefundReference(id) {
  if (id.startsWith("pi_")) return { payment_intent: id };
  if (id.startsWith("ch_")) return { charge: id };
  throw new Error("Stripe refund requires a payment intent or charge reference");
}
function successfulRefundTotal(rows) {
  return rows.filter((row) => row.status === "succeeded").reduce((sum, row) => sum + row.amount, 0);
}
function reservedTenderValue(payment) {
  const amount = Math.max(0, Math.round(Number(payment.amount || 0)));
  return ["succeeded", "partially_refunded", "refunded"].includes(payment.status || "") ? Math.max(0, amount - Math.max(0, Number(payment.refundedAmount || 0))) : amount;
}
function firstSettlementTime(current, effectiveStatus, now = /* @__PURE__ */ new Date()) {
  return effectiveStatus === "succeeded" ? current || now : void 0;
}
function refundedTipValue(payment) {
  const amount = Math.max(0, Number(payment.amount || 0));
  if (!amount) return 0;
  return Number(BigInt(Math.max(0, Number(payment.tipAmount || 0))) * BigInt(Math.min(amount, Math.max(0, Number(payment.refundedAmount || 0)))) / BigInt(amount));
}
function allocateTenderTip(desiredTip, orderTotal, tenderAmount, remainingAfter, reserved) {
  const assigned = reserved.reduce((sum, row) => sum + Math.max(0, Number(row.tipAmount || 0) - refundedTipValue(row)), 0);
  const unassigned = Math.max(0, desiredTip - assigned);
  return remainingAfter === 0 ? unassigned : Math.min(unassigned, orderTotal > 0 ? Number(BigInt(desiredTip) * BigInt(tenderAmount) / BigInt(orderTotal)) : 0);
}
var init_paymentState = __esm({
  "features/keystone/utils/paymentState.ts"() {
    "use strict";
  }
});

// features/keystone/utils/restaurantCampaigns.ts
async function eligibleCampaignRecipient(tx, customerId, expectedEmail) {
  const customer = await tx.user.findUnique({ where: { id: customerId }, select: { id: true, email: true, isActive: true, staffRole: true } });
  if (!customer?.isActive || customer.staffRole || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email || "") || expectedEmail && customer.email.toLowerCase() !== expectedEmail.toLowerCase()) return null;
  const latest = await tx.auditEvent.findFirst({ where: { entityType: "CustomerPrivacy", entityId: customerId, eventType: { in: ["privacy.marketing_opt_in", "privacy.marketing_opt_out", "privacy.request_erasure"] } }, orderBy: [{ occurredAt: "desc" }, { id: "desc" }] });
  if (latest?.eventType !== "privacy.marketing_opt_in" || latest.after?.purpose !== "restaurant_marketing" || latest.after?.channel !== "authenticated_account") return null;
  return { id: customer.id, email: customer.email, consentEventId: latest.id };
}
var init_restaurantCampaigns = __esm({
  "features/keystone/utils/restaurantCampaigns.ts"() {
    "use strict";
  }
});

// features/keystone/utils/restaurantNotifications.ts
var restaurantNotifications_exports = {};
__export(restaurantNotifications_exports, {
  acknowledgeRestaurantNotification: () => acknowledgeRestaurantNotification,
  deliverOrderConfirmationNow: () => deliverOrderConfirmationNow,
  deliverQueuedNotification: () => deliverQueuedNotification,
  deliverSystemNotificationNow: () => deliverSystemNotificationNow,
  enqueueRestaurantNotification: () => enqueueRestaurantNotification,
  notifyOnlinePickupReady: () => notifyOnlinePickupReady,
  restaurantNotifications: () => restaurantNotifications
});
async function enqueueRestaurantNotification(tx, actorId, input) {
  if (!input.to) return null;
  const invalidRecipient = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.to);
  return appendAuditEventWithClient(tx, actorId, { eventKey: input.eventKey, eventType: "notification.queued", entityType: input.entityType, entityId: input.entityId, metadata: { to: input.to, invalidRecipient, subject: input.subject.replace(/[\r\n]/g, " ").slice(0, 200), text: input.text.slice(0, 1e4), ...input.marketing ? { marketing: input.marketing } : {} } });
}
function authorize(context) {
  if (!permissions.canManageOrders({ session: context.session })) throw new Error("Order management is required for customer notifications");
}
async function notificationState(tx, notificationId) {
  const row = await tx.auditEvent.findUnique({ where: { id: notificationId } });
  if (!row || row.eventType !== "notification.queued") throw new Error("Notification not found");
  const events = await tx.auditEvent.findMany({ where: { entityType: "RestaurantNotification", entityId: notificationId }, take: 100 });
  const latest = events.reduce((best, event) => Number(event.metadata?.sequence || 0) > Number(best?.metadata?.sequence || 0) ? event : best, null);
  return { row, status: latest?.metadata?.status || "queued", sequence: Number(latest?.metadata?.sequence || 0), latest };
}
async function recordState(tx, actorId, notificationId, sequence, status, metadata = {}) {
  return appendAuditEventWithClient(tx, actorId, { eventKey: `notification-state:${notificationId}:${sequence}`, eventType: `notification.${status}`, entityType: "RestaurantNotification", entityId: notificationId, metadata: { ...metadata, sequence, status } });
}
async function deliverSystemNotificationNow(context, eventKey, transport2) {
  try {
    if (!SYSTEM_PREFIXES.some((prefix2) => eventKey.startsWith(prefix2))) return { status: "not_system" };
    const row = await context.prisma.auditEvent.findUnique({ where: { eventKey } });
    if (!row || row.eventType !== "notification.queued") return { status: "no_event" };
    return await deliverQueuedNotification(context, row.id, transport2, false, true);
  } catch {
    return { status: "failed" };
  }
}
async function deliverOrderConfirmationNow(context, orderId, transport2) {
  try {
    const row = await context.prisma.auditEvent.findUnique({ where: { eventKey: `${ORDER_CONFIRMATION_PREFIX}${orderId}` } });
    if (!row || row.eventType !== "notification.queued" || row.entityType !== "RestaurantOrder" || row.entityId !== orderId) return { id: "", status: "no_event", error: null };
    return await deliverQueuedNotification(context, row.id, transport2, false, true);
  } catch {
    return { id: "", status: "failed", error: "Order confirmation was not delivered; staff can send it from Notifications" };
  }
}
async function notifyOnlinePickupReady(context, orderId, transport2) {
  try {
    const prisma = context.prisma;
    const order = await prisma.restaurantOrder.findUnique({ where: { id: orderId }, select: { id: true, status: true, orderType: true, orderSource: true, orderNumber: true, customerEmail: true, customer: { select: { email: true } } } });
    if (!order || order.status !== "ready" || order.orderType !== "takeout" || order.orderSource !== "online") return { status: "skipped" };
    const to = order.customerEmail || order.customer?.email || "";
    if (!to) return { status: "no_recipient" };
    const settings = await prisma.storeSettings.findUnique({ where: { id: "1" }, select: { name: true, address: true } });
    const store = settings?.name?.trim() || "the restaurant";
    await prisma.$transaction((tx) => enqueueRestaurantNotification(tx, null, {
      eventKey: `${ORDER_READY_PREFIX}${order.id}`,
      entityType: "RestaurantOrder",
      entityId: order.id,
      to,
      subject: `Order ${order.orderNumber} is ready for pickup`,
      text: `Your order ${order.orderNumber} from ${store} is ready for pickup.${settings?.address ? `

${settings.address}` : ""}

See you soon.`
    }));
    const row = await prisma.auditEvent.findUnique({ where: { eventKey: `${ORDER_READY_PREFIX}${order.id}` } });
    if (!row || row.eventType !== "notification.queued") return { status: "no_event" };
    return await deliverQueuedNotification(context, row.id, transport2, false, true);
  } catch {
    return { status: "failed" };
  }
}
async function deliverQueuedNotification(context, notificationId, transport2, retryUnknown = false, system = false) {
  if (!system) authorize(context);
  const prisma = context.prisma;
  const claim = await prisma.$transaction(async (tx) => {
    const state2 = await notificationState(tx, notificationId);
    if (system && !SYSTEM_PREFIXES.some((prefix2) => String(state2.row.eventKey || "").startsWith(prefix2))) throw new Error("System delivery is limited to order confirmations and ready notices");
    if (state2.row.metadata?.marketing && !system && !permissions.canManageUsers(context)) throw new Error("User management is required to dispatch marketing");
    if (["accepted", "acknowledged", "suppressed"].includes(state2.status)) return { ...state2, replay: true };
    if (state2.row.eventKey?.startsWith("gift-delivery:")) {
      const gift = await tx.giftCard.findUnique({ where: { id: state2.row.entityId } });
      if (!gift || gift.isDisabled || gift.balance !== gift.value) {
        await recordState(tx, context.session?.itemId, notificationId, state2.sequence + 1, "suppressed", { reason: "Gift value changed before delivery; contact the recipient with current balance" });
        return { ...state2, status: "suppressed", replay: true };
      }
    }
    if (state2.row.metadata?.marketing && !await eligibleCampaignRecipient(tx, state2.row.metadata.marketing.customerId, state2.row.metadata.to)) {
      await recordState(tx, context.session?.itemId, notificationId, state2.sequence + 1, "suppressed", { reason: "Customer is no longer eligible or affirmatively opted in" });
      return { ...state2, status: "suppressed", replay: true };
    }
    if (state2.status === "processing" && (!retryUnknown || Date.now() - new Date(state2.latest.createdAt).getTime() < 5 * 60 * 1e3)) throw new Error("Notification already has an in-flight attempt; reconcile it before retrying");
    if (state2.status === "unknown" && !retryUnknown) throw new Error("Previous delivery outcome is unknown. Confirm the possible duplicate before retrying");
    if (state2.sequence >= 40) throw new Error("Notification retry limit reached; contact the customer manually");
    const attemptId = import_node_crypto3.default.randomUUID();
    await recordState(tx, context.session?.itemId, notificationId, state2.sequence + 1, "processing", { attemptId });
    return { ...state2, sequence: state2.sequence + 1, attemptId, replay: false };
  }, { isolationLevel: "Serializable" });
  if (claim.replay) return { id: notificationId, status: claim.status, error: null };
  let status = "unknown", reference = "", providerResponse = "", error = null;
  try {
    if (claim.row.metadata?.marketing && !await eligibleCampaignRecipient(prisma, claim.row.metadata.marketing.customerId, claim.row.metadata.to)) {
      status = "suppressed";
    } else {
      const result2 = claim.row.metadata?.invalidRecipient ? { accepted: false } : await transport2({ ...claim.row.metadata, messageId: `<restaurant-${notificationId}@notifications.local>` });
      status = result2.accepted ? "accepted" : "failed";
      reference = result2.reference || "";
      providerResponse = result2.providerResponse || "";
      if (!result2.accepted) error = "Transport rejected the notification";
    }
  } catch {
    error = "Delivery outcome is unknown; reconcile the original attempt before retrying";
  }
  await prisma.$transaction(async (tx) => {
    const current = await notificationState(tx, notificationId);
    if (current.sequence !== claim.sequence || current.status !== "processing") throw new Error("Notification state changed during delivery; reconcile the original attempt");
    await recordState(tx, context.session?.itemId, notificationId, current.sequence + 1, status, { attemptId: claim.attemptId, reference, ...providerResponse ? { providerResponse } : {}, error });
  }, { isolationLevel: "Serializable" });
  return { id: notificationId, status, error };
}
async function acknowledgeRestaurantNotification(_root, { notificationId, reason }, context) {
  authorize(context);
  if (!reason?.trim()) throw new Error("Manual contact/reconciliation evidence is required");
  return context.prisma.$transaction(async (tx) => {
    const state2 = await notificationState(tx, notificationId);
    if (state2.status === "processing" && Date.now() - new Date(state2.latest.createdAt).getTime() < 5 * 60 * 1e3) throw new Error("Notification is still in flight");
    if (state2.status !== "acknowledged") await recordState(tx, context.session?.itemId, notificationId, state2.sequence + 1, "acknowledged", { reason: reason.trim() });
    return { id: notificationId, status: "acknowledged", error: null };
  }, { isolationLevel: "Serializable" });
}
function matchesNotificationStatus(status, filter) {
  if (filter === "all") return true;
  if (filter === "unresolved") return !["acknowledged", "suppressed"].includes(status);
  return status === filter;
}
async function restaurantNotifications(_root, args, context) {
  authorize(context);
  const filter = args.status || "unresolved";
  const limit = args.limit ?? 50;
  const cursor = args.cursor || null;
  if (!NOTIFICATION_FILTERS.has(filter)) throw new Error("Unsupported notification status filter");
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Notification page size is invalid");
  if (cursor && cursor.length > 200) throw new Error("Notification cursor is invalid");
  const prisma = context.prisma;
  if (cursor) {
    const cursorRow = await prisma.auditEvent.findUnique({ where: { id: cursor }, select: { id: true, eventType: true } });
    if (cursorRow?.eventType !== "notification.queued") throw new Error("Notification cursor is invalid");
  }
  const items = [];
  let scanCursor = cursor;
  let nextCursor = null;
  let hasMore = false;
  while (true) {
    const batch = await prisma.auditEvent.findMany({
      where: { eventType: "notification.queued" },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...scanCursor ? { cursor: { id: scanCursor }, skip: 1 } : {},
      take: NOTIFICATION_SCAN_BATCH
    });
    if (!batch.length) break;
    const ids = batch.map((row) => row.id);
    const states = await prisma.auditEvent.findMany({
      where: { entityType: "RestaurantNotification", entityId: { in: ids } }
    });
    const latestByNotification = /* @__PURE__ */ new Map();
    for (const event of states) {
      const current = latestByNotification.get(event.entityId);
      if (!current || Number(event.metadata?.sequence || 0) > Number(current.metadata?.sequence || 0)) {
        latestByNotification.set(event.entityId, event);
      }
    }
    for (const row of batch) {
      const latest = latestByNotification.get(row.id);
      const status = latest?.metadata?.status || "queued";
      if (matchesNotificationStatus(status, filter)) {
        if (items.length === limit) {
          hasMore = true;
          break;
        }
        items.push({
          id: row.id,
          recipient: row.metadata?.to,
          subject: row.metadata?.subject,
          entityId: row.entityId,
          status,
          error: latest?.metadata?.error || latest?.metadata?.reason || null
        });
      }
      scanCursor = row.id;
    }
    if (hasMore) {
      nextCursor = scanCursor;
      break;
    }
    if (batch.length < NOTIFICATION_SCAN_BATCH) break;
  }
  return { items, status: filter, limit, hasMore, nextCursor: hasMore ? nextCursor : null };
}
var import_node_crypto3, ORDER_CONFIRMATION_PREFIX, ORDER_READY_PREFIX, SYSTEM_PREFIXES, NOTIFICATION_FILTERS, NOTIFICATION_SCAN_BATCH;
var init_restaurantNotifications = __esm({
  "features/keystone/utils/restaurantNotifications.ts"() {
    "use strict";
    import_node_crypto3 = __toESM(require("node:crypto"));
    init_access();
    init_audit();
    init_restaurantCampaigns();
    ORDER_CONFIRMATION_PREFIX = "notification:order-confirmed:";
    ORDER_READY_PREFIX = "notification:order-ready:";
    SYSTEM_PREFIXES = [ORDER_CONFIRMATION_PREFIX, ORDER_READY_PREFIX, "reservation-confirmation:", "gift-delivery:", "gift-receipt:"];
    NOTIFICATION_FILTERS = /* @__PURE__ */ new Set(["all", "unresolved", "queued", "processing", "unknown", "failed", "accepted", "acknowledged", "suppressed"]);
    NOTIFICATION_SCAN_BATCH = 100;
  }
});

// features/integrations/notifications/smtp.ts
var smtp_exports = {};
__export(smtp_exports, {
  smtpNotificationTransport: () => smtpNotificationTransport
});
var import_nodemailer, smtpNotificationTransport;
var init_smtp = __esm({
  "features/integrations/notifications/smtp.ts"() {
    "use strict";
    import_nodemailer = require("nodemailer");
    smtpNotificationTransport = async (message) => {
      if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return { accepted: false };
      const transport2 = (0, import_nodemailer.createTransport)({ host: process.env.SMTP_HOST, port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : void 0, connectionTimeout: 1e4, socketTimeout: 2e4, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : void 0 });
      const result2 = await transport2.sendMail({ ...message, from: process.env.SMTP_FROM });
      const providerResponse = typeof result2.response === "string" ? result2.response.replace(/[\r\n]+/g, " ").trim().slice(0, 300) : "";
      return { accepted: !!result2.accepted?.length, reference: result2.messageId, ...providerResponse ? { providerResponse } : {} };
    };
  }
});

// features/lib/currency-units.ts
function currencyMinorUnitDigits(currencyCode2 = "USD") {
  const code = currencyCode2.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) throw new Error(`Invalid currency code: ${currencyCode2}`);
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency: code }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    throw new Error(`Unsupported currency code: ${currencyCode2}`);
  }
}
function currencyMinorUnitScale(currencyCode2 = "USD") {
  return 10 ** currencyMinorUnitDigits(currencyCode2);
}
function majorToMinorUnits(value, currencyCode2 = "USD") {
  const parsed = typeof value === "string" ? Number.parseFloat(value) : value;
  if (!Number.isFinite(parsed)) return 0;
  return Math.round(parsed * currencyMinorUnitScale(currencyCode2));
}
function minorToMajorUnits(value, currencyCode2 = "USD") {
  const parsed = typeof value === "string" ? Number.parseFloat(value) : value;
  if (!Number.isFinite(parsed)) return 0;
  return parsed / currencyMinorUnitScale(currencyCode2);
}
var init_currency_units = __esm({
  "features/lib/currency-units.ts"() {
    "use strict";
  }
});

// features/integrations/payment/stripe.ts
var stripe_exports = {};
__export(stripe_exports, {
  cancelPaymentFunction: () => cancelPaymentFunction,
  capturePaymentFunction: () => capturePaymentFunction,
  createPaymentFunction: () => createPaymentFunction,
  generatePaymentLinkFunction: () => generatePaymentLinkFunction,
  getPaymentStatusFunction: () => getPaymentStatusFunction,
  handleWebhookFunction: () => handleWebhookFunction,
  refundPaymentFunction: () => refundPaymentFunction
});
async function createPaymentFunction({ order, amount, currency, idempotencyKey }) {
  const stripe = getStripeClient();
  const paymentIntent = await stripe.paymentIntents.create(
    {
      amount,
      currency: currency.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      metadata: {
        orderId: order?.id || "",
        orderNumber: order?.orderNumber || ""
      }
    },
    idempotencyKey ? { idempotencyKey } : void 0
  );
  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id
  };
}
async function capturePaymentFunction({ paymentId, amount, idempotencyKey }) {
  const stripe = getStripeClient();
  const paymentIntent = await stripe.paymentIntents.capture(paymentId, {
    ...amount == null ? {} : { amount_to_capture: amount }
  }, idempotencyKey ? { idempotencyKey } : void 0);
  return {
    status: paymentIntent.status,
    amount: paymentIntent.amount_received,
    currencyCode: paymentIntent.currency.toUpperCase(),
    data: paymentIntent
  };
}
async function refundPaymentFunction({ paymentId, amount, idempotencyKey, refundId }) {
  const stripe = getStripeClient();
  const refund = refundId ? await stripe.refunds.retrieve(refundId) : await stripe.refunds.create(
    { ...stripeRefundReference(paymentId), amount, ...idempotencyKey ? { metadata: { restaurantRefundKey: idempotencyKey } } : {} },
    idempotencyKey ? { idempotencyKey } : void 0
  );
  return {
    id: refund.id,
    refundId: refund.id,
    status: refund.status,
    amount: refund.amount,
    data: refund
  };
}
async function getPaymentStatusFunction({ paymentId }) {
  const stripe = getStripeClient();
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentId);
  const refunds = [];
  let refundsComplete = true;
  for await (const refund of stripe.refunds.list({ payment_intent: paymentId, limit: 100 })) {
    if (refunds.length >= 1e3) {
      refundsComplete = false;
      break;
    }
    refunds.push(refund);
  }
  return {
    status: paymentIntent.status,
    amount: paymentIntent.status === "succeeded" ? paymentIntent.amount_received : paymentIntent.amount,
    currencyCode: paymentIntent.currency.toUpperCase(),
    refunds,
    refundsComplete,
    data: paymentIntent
  };
}
async function generatePaymentLinkFunction({ paymentId }) {
  return `https://dashboard.stripe.com/payments/${paymentId}`;
}
async function handleWebhookFunction({ event, headers, rawBody }) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("Stripe webhook secret is not configured");
  }
  const stripe = getStripeClient();
  try {
    if (!rawBody) throw new Error("Stripe webhook raw body is required");
    const stripeEvent = stripe.webhooks.constructEvent(
      rawBody,
      headers["stripe-signature"],
      webhookSecret
    );
    return {
      isValid: true,
      event: stripeEvent,
      type: stripeEvent.type,
      resource: stripeEvent.data.object
    };
  } catch (err) {
    throw new Error(`Webhook signature verification failed: ${err?.message || "Unknown error"}`);
  }
}
async function cancelPaymentFunction({ paymentId, idempotencyKey }) {
  const stripe = getStripeClient();
  const current = await stripe.paymentIntents.retrieve(paymentId);
  if (current.status === "canceled") return { status: "cancelled" };
  if (current.status === "succeeded") return { status: "succeeded" };
  const cancelled = await stripe.paymentIntents.cancel(paymentId, {}, idempotencyKey ? { idempotencyKey } : void 0);
  return { status: cancelled.status === "canceled" ? "cancelled" : cancelled.status };
}
var import_stripe, getStripeClient;
var init_stripe = __esm({
  "features/integrations/payment/stripe.ts"() {
    "use strict";
    import_stripe = __toESM(require("stripe"));
    init_paymentState();
    getStripeClient = () => {
      const stripeKey = process.env.STRIPE_SECRET_KEY;
      if (!stripeKey) {
        throw new Error("Stripe secret key not configured");
      }
      return new import_stripe.default(stripeKey);
    };
  }
});

// features/integrations/payment/paypal.ts
var paypal_exports = {};
__export(paypal_exports, {
  cancelPaymentFunction: () => cancelPaymentFunction2,
  capturePaymentFunction: () => capturePaymentFunction2,
  createPaymentFunction: () => createPaymentFunction2,
  formatPayPalAmount: () => formatPayPalAmount,
  generatePaymentLinkFunction: () => generatePaymentLinkFunction2,
  getPaymentStatusFunction: () => getPaymentStatusFunction2,
  handleWebhookFunction: () => handleWebhookFunction2,
  normalizePayPalStatus: () => normalizePayPalStatus,
  parsePayPalAmount: () => parsePayPalAmount,
  refundPaymentFunction: () => refundPaymentFunction2
});
async function handleWebhookFunction2({ event, headers }) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    throw new Error("PayPal webhook ID is not configured");
  }
  const accessToken = await getPayPalAccessToken();
  const baseUrl = getPayPalBaseUrl();
  const response = await fetch(
    `${baseUrl}/v1/notifications/verify-webhook-signature`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        auth_algo: headers["paypal-auth-algo"],
        cert_url: headers["paypal-cert-url"],
        transmission_id: headers["paypal-transmission-id"],
        transmission_sig: headers["paypal-transmission-sig"],
        transmission_time: headers["paypal-transmission-time"],
        webhook_id: webhookId,
        webhook_event: event
      })
    }
  );
  const verification = await response.json();
  const isValid = verification.verification_status === "SUCCESS";
  if (!isValid) {
    throw new Error("Invalid webhook signature");
  }
  return {
    isValid: true,
    event,
    type: event.event_type,
    resource: event.resource
  };
}
async function createPaymentFunction2({ order, amount, currency, idempotencyKey }) {
  const accessToken = await getPayPalAccessToken();
  const baseUrl = getPayPalBaseUrl();
  const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...idempotencyKey ? { "PayPal-Request-Id": idempotencyKey } : {}
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: currency.toUpperCase(),
            value: formatPayPalAmount(amount, currency)
          },
          custom_id: order?.id
        }
      ]
    })
  });
  const orderResult = await response.json();
  if (orderResult.error) {
    throw new Error(`PayPal order creation failed: ${orderResult.error.message}`);
  }
  return {
    orderId: orderResult.id,
    status: orderResult.status
  };
}
async function capturePaymentFunction2({ paymentId, idempotencyKey }) {
  const accessToken = await getPayPalAccessToken();
  const baseUrl = getPayPalBaseUrl();
  const response = await fetch(
    `${baseUrl}/v2/checkout/orders/${paymentId}/capture`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        "PayPal-Request-Id": idempotencyKey || `capture:${paymentId}`
      }
    }
  );
  const capture = await response.json();
  if (capture.error) {
    throw new Error(`PayPal capture failed: ${capture.error.message}`);
  }
  const capturedAmount = capture.purchase_units[0].payments.captures[0].amount;
  return {
    status: normalizePayPalStatus(capture.status),
    amount: parsePayPalAmount(capturedAmount.value, capturedAmount.currency_code),
    currencyCode: capturedAmount.currency_code.toUpperCase(),
    data: capture
  };
}
async function refundPaymentFunction2({ paymentId, amount, currency = "USD", idempotencyKey, refundId }) {
  const accessToken = await getPayPalAccessToken();
  const baseUrl = getPayPalBaseUrl();
  const response = await fetch(
    refundId ? `${baseUrl}/v2/payments/refunds/${refundId}` : `${baseUrl}/v2/payments/captures/${paymentId}/refund`,
    {
      method: refundId ? "GET" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...idempotencyKey ? { "PayPal-Request-Id": idempotencyKey } : {}
      },
      body: refundId ? void 0 : JSON.stringify({
        amount: {
          value: formatPayPalAmount(amount, currency),
          currency_code: currency.toUpperCase()
        }
      })
    }
  );
  const refund = await response.json();
  if (refund.error) {
    throw new Error(`PayPal refund failed: ${refund.error.message}`);
  }
  return {
    id: refund.id,
    refundId: refund.id,
    status: refund.status,
    amount: parsePayPalAmount(refund.amount.value, refund.amount.currency_code),
    data: refund
  };
}
async function getPaymentStatusFunction2({ paymentId }) {
  const accessToken = await getPayPalAccessToken();
  const baseUrl = getPayPalBaseUrl();
  const response = await fetch(`${baseUrl}/v2/checkout/orders/${paymentId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`
    }
  });
  const orderResult = await response.json();
  if (orderResult.error) {
    throw new Error(`PayPal status check failed: ${orderResult.error.message}`);
  }
  const purchaseUnits = orderResult.purchase_units || [];
  const orderAmount = purchaseUnits[0]?.amount;
  if (!orderAmount?.currency_code || orderAmount.value == null) throw new Error("PayPal order is missing its quoted amount or currency");
  const captures = purchaseUnits.flatMap((unit) => unit.payments?.captures || []);
  const currencies = [orderAmount.currency_code, ...captures.map((capture) => capture.amount?.currency_code)].filter(Boolean).map((currency) => currency.toUpperCase());
  if (new Set(currencies).size !== 1) throw new Error("PayPal order and capture currencies do not match");
  const status = normalizePayPalStatus(orderResult.status);
  const capturedAmount = captures.reduce((sum, capture) => {
    if (capture.amount?.value == null) throw new Error("PayPal capture is missing its amount");
    return sum + parsePayPalAmount(capture.amount.value, capture.amount.currency_code);
  }, 0);
  const refundsComplete = status === "requires_capture" ? captures.length === 0 : status === "succeeded" && captures.length > 0 && captures.every((capture) => capture.status === "COMPLETED");
  return {
    status,
    amount: status === "succeeded" ? capturedAmount : parsePayPalAmount(orderAmount.value, orderAmount.currency_code),
    currencyCode: currencies[0],
    refunds: [],
    refundsComplete,
    data: orderResult
  };
}
async function generatePaymentLinkFunction2({ paymentId }) {
  return `https://www.paypal.com/activity/payment/${paymentId}`;
}
async function cancelPaymentFunction2({ paymentId }) {
  const current = await getPaymentStatusFunction2({ paymentId });
  if (["CREATED", "PAYER_ACTION_REQUIRED"].includes(current.data?.status)) return { status: "abandoned" };
  return { status: current.status };
}
var getPayPalBaseUrl, formatPayPalAmount, parsePayPalAmount, normalizePayPalStatus, getPayPalAccessToken;
var init_paypal = __esm({
  "features/integrations/payment/paypal.ts"() {
    "use strict";
    init_currency_units();
    getPayPalBaseUrl = () => {
      const isSandbox = process.env.NEXT_PUBLIC_PAYPAL_SANDBOX !== "false";
      return isSandbox ? "https://api-m.sandbox.paypal.com" : "https://api-m.paypal.com";
    };
    formatPayPalAmount = (amount, currency) => {
      const digits = currencyMinorUnitDigits(currency);
      return minorToMajorUnits(amount, currency).toFixed(digits);
    };
    parsePayPalAmount = (value, currency) => {
      const normalized = String(value).trim();
      if (!/^\d+(?:\.\d+)?$/.test(normalized)) throw new Error("PayPal returned an invalid decimal amount");
      const digits = currencyMinorUnitDigits(currency);
      const fraction = normalized.split(".")[1] || "";
      if (fraction.length > digits && /[1-9]/.test(fraction.slice(digits))) {
        throw new Error("PayPal amount precision exceeds the currency minor unit");
      }
      const amount = majorToMinorUnits(normalized, currency);
      if (!Number.isSafeInteger(amount)) throw new Error("PayPal amount exceeds the supported safe range");
      return amount;
    };
    normalizePayPalStatus = (status) => {
      switch ((status || "").toUpperCase()) {
        case "COMPLETED":
          return "succeeded";
        case "APPROVED":
          return "requires_capture";
        case "VOIDED":
          return "canceled";
        default:
          return "pending";
      }
    };
    getPayPalAccessToken = async () => {
      const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
      const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
      if (!clientId || !clientSecret) {
        throw new Error("PayPal credentials not configured");
      }
      const baseUrl = getPayPalBaseUrl();
      const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-Language": "en_US",
          Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`
        },
        body: "grant_type=client_credentials"
      });
      const { access_token } = await response.json();
      if (!access_token) {
        throw new Error("Failed to get PayPal access token");
      }
      return access_token;
    };
  }
});

// features/integrations/payment/manual.ts
var manual_exports = {};
__export(manual_exports, {
  cancelPaymentFunction: () => cancelPaymentFunction3,
  capturePaymentFunction: () => capturePaymentFunction3,
  createPaymentFunction: () => createPaymentFunction3,
  generatePaymentLinkFunction: () => generatePaymentLinkFunction3,
  getPaymentStatusFunction: () => getPaymentStatusFunction3,
  handleWebhookFunction: () => handleWebhookFunction3,
  refundPaymentFunction: () => refundPaymentFunction3
});
async function handleWebhookFunction3({ event, headers }) {
  return {
    isValid: true,
    event,
    type: event.type,
    resource: event.data
  };
}
async function createPaymentFunction3({ order, amount, currency }) {
  return {
    status: "pending",
    data: {
      status: "pending",
      amount,
      currency: currency.toLowerCase(),
      orderId: order?.id
    }
  };
}
async function capturePaymentFunction3({ paymentId, amount }) {
  return {
    status: "captured",
    amount,
    data: {
      status: "captured",
      amount,
      captured_at: (/* @__PURE__ */ new Date()).toISOString()
    }
  };
}
async function refundPaymentFunction3({ paymentId, amount }) {
  return {
    status: "refunded",
    amount,
    data: {
      status: "refunded",
      amount,
      refunded_at: (/* @__PURE__ */ new Date()).toISOString()
    }
  };
}
async function getPaymentStatusFunction3({ paymentId }) {
  return {
    status: "succeeded",
    data: {
      status: "succeeded"
    }
  };
}
async function generatePaymentLinkFunction3({ paymentId }) {
  return null;
}
async function cancelPaymentFunction3() {
  return { status: "cancelled" };
}
var init_manual = __esm({
  "features/integrations/payment/manual.ts"() {
    "use strict";
  }
});

// keystone.ts
var keystone_exports = {};
__export(keystone_exports, {
  default: () => keystone_default2
});
module.exports = __toCommonJS(keystone_exports);

// features/keystone/lib/s3-storage.ts
function s3ForcePathStyle(endpoint2) {
  let hostname = "";
  try {
    hostname = endpoint2 ? new URL(endpoint2).hostname : "";
  } catch {
  }
  return !(hostname === "storageapi.dev" || hostname.endsWith(".storageapi.dev"));
}

// features/keystone/index.ts
var import_node_path2 = __toESM(require("node:path"));

// features/keystone/lib/media-storage.ts
var import_node_path = __toESM(require("node:path"));
function mediaRoot() {
  return import_node_path.default.resolve(process.env.MEDIA_DIR || import_node_path.default.join(process.cwd(), "uploads"));
}
var UPLOAD_KINDS = {
  video: { folder: "videos", exts: [".mp4", ".m4v", ".webm", ".mov"], maxBytes: 4 * 1024 * 1024 * 1024 },
  image: { folder: "thumbnails", exts: [".jpg", ".jpeg", ".png", ".webp"], maxBytes: 15 * 1024 * 1024 }
};
function hasS3() {
  return Boolean(process.env.S3_BUCKET_NAME && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY);
}

// features/keystone/index.ts
var import_auth = require("@keystone-6/auth");
var import_core52 = require("@keystone-6/core");
var import_config = require("dotenv/config");

// features/keystone/models/User.ts
var import_core = require("@keystone-6/core");
var import_access = require("@keystone-6/core/access");
var import_fields2 = require("@keystone-6/core/fields");
init_access();

// features/keystone/models/trackingFields.ts
var import_fields = require("@keystone-6/core/fields");
var trackingFields = {
  createdAt: (0, import_fields.timestamp)({
    access: { read: () => true, create: () => false, update: () => false },
    validation: { isRequired: true },
    defaultValue: { kind: "now" },
    ui: {
      createView: { fieldMode: "hidden" },
      itemView: { fieldMode: "read" }
    }
  }),
  updatedAt: (0, import_fields.timestamp)({
    access: { read: () => true, create: () => false, update: () => false },
    db: { updatedAt: true },
    validation: { isRequired: true },
    defaultValue: { kind: "now" },
    ui: {
      createView: { fieldMode: "hidden" },
      itemView: { fieldMode: "read" }
    }
  })
};

// features/keystone/security/guest-user.ts
var GUEST_FLAG_EPOCH = new Date(process.env.GUEST_FLAG_EPOCH || "2026-11-02T21:59:00.000Z");
function isRetirableGuest(user, epoch = GUEST_FLAG_EPOCH) {
  if (!user || user.hasAccount !== false) return false;
  if (user.roleId || user.staffRole || user.employeeId) return false;
  if (!(user.carts && user.carts.length) && !(user.restaurantOrders && user.restaurantOrders.length)) return false;
  const created = user.createdAt ? new Date(user.createdAt).getTime() : NaN;
  return Number.isFinite(created) && created >= epoch.getTime();
}
function retiredGuestEmail(id) {
  return `retired-guest+${id}@guest.invalid`;
}
async function retireReturningGuest(prisma, email, epoch = GUEST_FLAG_EPOCH) {
  const normalized = String(email || "").trim();
  if (!normalized) return false;
  const existing = await prisma.user.findFirst({
    where: { email: { equals: normalized, mode: "insensitive" } },
    select: {
      id: true,
      hasAccount: true,
      createdAt: true,
      roleId: true,
      staffRole: true,
      employeeId: true,
      carts: { select: { id: true }, take: 1 },
      restaurantOrders: { select: { id: true }, take: 1 }
    }
  });
  if (!isRetirableGuest(existing, epoch)) return false;
  await prisma.user.update({ where: { id: existing.id }, data: { email: retiredGuestEmail(existing.id) } });
  return true;
}
function resolvePublicHasAccount(inputData) {
  return inputData?.hasAccount !== false;
}
function resolveOrderCustomer(cart) {
  const customer = cart.user;
  if (!customer?.id) return { customerId: void 0, isGuest: true };
  const createdAt = customer.createdAt ? new Date(customer.createdAt).getTime() : NaN;
  const cartCreatedAt = cart.createdAt ? new Date(cart.createdAt).getTime() : NaN;
  const isGuest = customer.hasAccount === false && Number.isFinite(createdAt) && Number.isFinite(cartCreatedAt) && createdAt >= cartCreatedAt;
  return { customerId: isGuest ? void 0 : customer.id, isGuest };
}

// features/keystone/models/User.ts
var User = (0, import_core.list)({
  hooks: {
    resolveInput: async ({ operation, inputData, resolvedData, context }) => {
      if (operation === "create" && !permissions.canManagePeople({ session: context.session })) {
        return { ...resolvedData, hasAccount: resolvePublicHasAccount(inputData) };
      }
      return resolvedData;
    },
    // Runs only after resolveInput and all field/list validation passed, right before the DB write,
    // so a create that fails validation never frees a guest's email.
    beforeOperation: async ({ operation, resolvedData, context }) => {
      if (operation === "create" && !permissions.canManagePeople({ session: context.session })) {
        await retireReturningGuest(context.prisma, resolvedData?.email);
      }
    }
  },
  access: {
    operation: {
      query: isSignedIn,
      // Any signed-in user can query (filter limits to self)
      create: () => true,
      update: isSignedIn,
      delete: permissions.canManagePeople
    },
    filter: {
      query: rules.canReadPeople,
      update: rules.canUpdatePeople
    }
  },
  ui: {
    hideCreate: (args) => !permissions.canManagePeople(args),
    hideDelete: (args) => !permissions.canManagePeople(args),
    listView: {
      initialColumns: ["name", "email", "role", "employeeId", "staffRole", "isActive"]
    },
    itemView: {
      defaultFieldMode: ({ session, item }) => {
        if (session?.data.role?.canEditOtherPeople) return "edit";
        if (session?.itemId === item?.id) return "edit";
        return "read";
      }
    }
  },
  fields: {
    name: (0, import_fields2.text)({
      validation: {
        isRequired: true
      }
    }),
    email: (0, import_fields2.text)({
      isFilterable: false,
      isOrderable: false,
      isIndexed: "unique",
      validation: {
        isRequired: true
      }
    }),
    password: (0, import_fields2.password)({
      access: {
        read: import_access.denyAll,
        update: ({ session, item }) => permissions.canManagePeople({ session }) || session?.itemId === item.id
      },
      validation: { isRequired: true }
    }),
    role: (0, import_fields2.relationship)({
      ref: "Role.assignedTo",
      access: {
        create: permissions.canManagePeople,
        update: permissions.canManagePeople
      },
      ui: {
        itemView: {
          fieldMode: (args) => permissions.canManagePeople(args) ? "edit" : "read"
        }
      }
    }),
    apiKeys: (0, import_fields2.relationship)({
      access: { create: () => false, update: () => false },
      ref: "ApiKey.user",
      many: true,
      ui: {
        itemView: { fieldMode: "read" }
      }
    }),
    phone: (0, import_fields2.text)({
      ui: {
        description: "Primary phone number for the user"
      }
    }),
    // True for a customer who registered an account; false for a per-checkout guest user.
    hasAccount: (0, import_fields2.checkbox)({ defaultValue: false }),
    restaurantOrders: (0, import_fields2.relationship)({
      access: { create: () => false, update: () => false },
      ref: "RestaurantOrder.customer",
      many: true,
      ui: {
        itemView: { fieldMode: "read" }
      }
    }),
    addresses: (0, import_fields2.relationship)({
      ref: "Address.user",
      many: true
    }),
    carts: (0, import_fields2.relationship)({
      access: { create: () => false, update: () => false },
      ref: "Cart.user",
      many: true
    }),
    firstName: (0, import_fields2.virtual)({
      field: import_core.graphql.field({
        type: import_core.graphql.String,
        resolve(item) {
          const name = item.name || "";
          if (!name) return "";
          return name.trim().split(/\s+/)[0] || "";
        }
      })
    }),
    lastName: (0, import_fields2.virtual)({
      field: import_core.graphql.field({
        type: import_core.graphql.String,
        resolve(item) {
          const name = item.name || "";
          if (!name) return "";
          const parts = name.trim().split(/\s+/);
          return parts.length > 1 ? parts.slice(1).join(" ") : "";
        }
      })
    }),
    billingAddress: (0, import_fields2.virtual)({
      field: (lists) => import_core.graphql.field({
        type: lists.Address.types.output,
        async resolve(item, args, context) {
          const address = await context.db.Address.findMany({
            where: {
              user: { id: { equals: item.id } },
              isBilling: { equals: true }
            },
            take: 1
          });
          if (!address.length) return null;
          return address[0];
        }
      }),
      ui: {
        query: "{ id name address1 address2 city state postalCode phone isBilling }"
      }
    }),
    // Restaurant Staff Fields
    employeeId: (0, import_fields2.text)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      db: { isNullable: true },
      ui: {
        description: "Unique employee identifier (staff only)"
      }
    }),
    staffRole: (0, import_fields2.select)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      type: "string",
      options: [
        { label: "Server", value: "server" },
        { label: "Bartender", value: "bartender" },
        { label: "Host", value: "host" },
        { label: "Cook", value: "cook" },
        { label: "Manager", value: "manager" },
        { label: "Admin", value: "admin" },
        { label: "Busser", value: "busser" },
        { label: "Chef", value: "chef" }
      ],
      ui: {
        displayMode: "select",
        description: "Staff role in the restaurant"
      }
    }),
    hireDate: (0, import_fields2.timestamp)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      ui: {
        description: "Date employee was hired"
      }
    }),
    hourlyRate: (0, import_fields2.decimal)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      precision: 10,
      scale: 2,
      ui: {
        description: "Hourly wage rate"
      }
    }),
    pin: (0, import_fields2.text)({
      access: {
        read: import_access.denyAll,
        update: ({ session, item }) => permissions.canManagePeople({ session }) || session?.itemId === item.id
      },
      ui: {
        description: "4-digit PIN for quick POS login"
      }
    }),
    staffPermissions: (0, import_fields2.json)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      ui: {
        description: "Additional staff permissions and settings"
      }
    }),
    isActive: (0, import_fields2.checkbox)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      defaultValue: true,
      ui: {
        description: "Whether this employee is currently active"
      }
    }),
    onboardingStatus: (0, import_fields2.select)({
      type: "string",
      options: [
        { label: "Not Started", value: "not_started" },
        { label: "In Progress", value: "in_progress" },
        { label: "Completed", value: "completed" },
        { label: "Dismissed", value: "dismissed" }
      ],
      defaultValue: "not_started",
      ui: {
        description: "Restaurant onboarding progress"
      }
    }),
    photo: (0, import_fields2.image)({
      storage: "my_images"
    }),
    // Emergency Contact Info
    emergencyContactName: (0, import_fields2.text)({
      ui: {
        description: "Emergency contact person name"
      }
    }),
    emergencyContactPhone: (0, import_fields2.text)({
      ui: {
        description: "Emergency contact phone number"
      }
    }),
    // Certifications
    certifications: (0, import_fields2.json)({
      access: { create: permissions.canManageStaff, update: permissions.canManageStaff },
      ui: {
        description: "Food handler, alcohol service, and other certifications (JSON)"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Role.ts
var import_core2 = require("@keystone-6/core");
var import_access3 = require("@keystone-6/core/access");
var import_fields3 = require("@keystone-6/core/fields");
init_access();
var Role = (0, import_core2.list)({
  access: {
    operation: {
      ...(0, import_access3.allOperations)(permissions.canManageRoles),
      // Roles are staff data: never public. Any session (user or scoped API
      // key) may query; the filter limits it to the caller's own role unless
      // it holds canReadRoles/canManageRoles (E-commerce pattern).
      query: ({ session }) => Boolean(session)
    },
    filter: {
      query: ({ session }) => permissions.canReadRoles({ session }) || permissions.canManageRoles({ session }) ? true : { assignedTo: { some: { id: { equals: session?.itemId } } } }
    }
  },
  ui: {
    hideCreate: (args) => !permissions.canManageRoles(args),
    hideDelete: (args) => !permissions.canManageRoles(args),
    listView: {
      initialColumns: ["name", "assignedTo"]
    },
    itemView: {
      defaultFieldMode: (args) => permissions.canManageRoles(args) ? "edit" : "read"
    }
  },
  fields: {
    name: (0, import_fields3.text)({ validation: { isRequired: true } }),
    // Dashboard
    canAccessDashboard: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Orders
    canReadOrders: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageOrders: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Payments
    canReadPayments: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManagePayments: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Products / Menu
    canReadProducts: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageProducts: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Cart
    canReadCart: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageCart: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Inventory
    canReadInventory: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageInventory: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Users
    canReadUsers: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageUsers: (0, import_fields3.checkbox)({ defaultValue: false }),
    canSeeOtherPeople: (0, import_fields3.checkbox)({ defaultValue: false }),
    canEditOtherPeople: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManagePeople: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Roles
    canReadRoles: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageRoles: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Kitchen
    canReadKitchen: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageKitchen: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Tables / Seating / Reservations
    canReadTables: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageTables: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Staff / Scheduling
    canReadStaff: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageStaff: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Settings
    canManageSettings: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Onboarding
    canManageOnboarding: (0, import_fields3.checkbox)({ defaultValue: true }),
    // Vendors
    canReadVendors: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageVendors: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Gift Cards
    canReadGiftCards: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageGiftCards: (0, import_fields3.checkbox)({ defaultValue: false }),
    // Discounts
    canReadDiscounts: (0, import_fields3.checkbox)({ defaultValue: false }),
    canManageDiscounts: (0, import_fields3.checkbox)({ defaultValue: false }),
    assignedTo: (0, import_fields3.relationship)({
      ref: "User.role",
      many: true,
      ui: {
        itemView: { fieldMode: "read" }
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Section.ts
var import_core3 = require("@keystone-6/core");
var import_fields4 = require("@keystone-6/core/fields");
init_access();
var Section = (0, import_core3.list)({
  access: {
    operation: {
      query: permissions.canReadTables,
      create: permissions.canManageTables,
      update: permissions.canManageTables,
      delete: permissions.canManageTables
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "tables"]
    }
  },
  fields: {
    name: (0, import_fields4.text)({
      validation: { isRequired: true },
      isIndexed: "unique"
    }),
    // Relationships
    tables: (0, import_fields4.relationship)({
      ref: "Table.section",
      many: true,
      ui: {
        displayMode: "cards",
        cardFields: ["tableNumber", "capacity", "status"],
        inlineCreate: { fields: ["tableNumber", "capacity", "status"] },
        inlineEdit: { fields: ["tableNumber", "capacity", "status"] }
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Floor.ts
var import_core4 = require("@keystone-6/core");
var import_fields5 = require("@keystone-6/core/fields");
init_access();
var Floor = (0, import_core4.list)({
  access: {
    operation: {
      query: permissions.canReadTables,
      create: permissions.canManageTables,
      update: permissions.canManageTables,
      delete: permissions.canManageTables
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "level", "isActive"]
    }
  },
  fields: {
    name: (0, import_fields5.text)({
      validation: { isRequired: true },
      ui: {
        description: "Floor name (e.g., Main Floor, Second Floor, Patio)"
      }
    }),
    level: (0, import_fields5.integer)({
      validation: { isRequired: true },
      defaultValue: 1,
      ui: {
        description: "Floor level number (1 for ground floor, 2 for second floor, etc.)"
      }
    }),
    isActive: (0, import_fields5.checkbox)({
      defaultValue: true,
      ui: {
        description: "Whether this floor is currently active for seating"
      }
    }),
    // Relationships
    tables: (0, import_fields5.relationship)({
      ref: "Table.floor",
      many: true,
      ui: {
        displayMode: "cards",
        cardFields: ["tableNumber", "capacity", "status"],
        inlineCreate: { fields: ["tableNumber", "capacity", "positionX", "positionY"] },
        inlineEdit: { fields: ["tableNumber", "capacity", "status", "positionX", "positionY"] }
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Table.ts
var import_core5 = require("@keystone-6/core");
var import_fields6 = require("@keystone-6/core/fields");
init_access();
var Table = (0, import_core5.list)({
  access: {
    operation: {
      query: permissions.canReadTables,
      create: permissions.canManageTables,
      update: permissions.canManageTables,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["tableNumber", "capacity", "section", "status"]
    }
  },
  hooks: {
    validateInput: async ({ resolvedData, item, context, addValidationError }) => {
      if (resolvedData.tableNumber === void 0 && resolvedData.floor === void 0) return;
      const tableNumber = String(resolvedData.tableNumber !== void 0 ? resolvedData.tableNumber : item?.tableNumber || "").trim();
      if (!tableNumber) return;
      const floorId = resolvedData.floor !== void 0 ? resolvedData.floor?.connect?.id ?? null : item?.floorId ?? null;
      const clash = await context.prisma.table.findFirst({
        where: {
          tableNumber: { equals: tableNumber, mode: "insensitive" },
          floorId,
          ...item?.id ? { id: { not: item.id } } : {}
        },
        select: { id: true }
      });
      if (clash) addValidationError(`Table ${tableNumber} already exists on this floor. Give this table a different number.`);
    }
  },
  fields: {
    tableNumber: (0, import_fields6.text)({
      validation: { isRequired: true },
      isIndexed: true
    }),
    capacity: (0, import_fields6.integer)({
      access: { update: () => false },
      validation: { isRequired: true, min: 1 },
      defaultValue: 4
    }),
    status: (0, import_fields6.select)({
      access: { create: () => false, update: () => false },
      type: "string",
      options: [
        { label: "Available", value: "available" },
        { label: "Occupied", value: "occupied" },
        { label: "Reserved", value: "reserved" },
        { label: "Cleaning", value: "cleaning" }
      ],
      defaultValue: "available",
      ui: {
        displayMode: "segmented-control"
      }
    }),
    shape: (0, import_fields6.select)({
      type: "string",
      options: [
        { label: "Round", value: "round" },
        { label: "Square", value: "square" },
        { label: "Rectangle", value: "rectangle" }
      ],
      defaultValue: "rectangle",
      ui: {
        description: "Table shape for floor plan rendering"
      }
    }),
    // Floor plan positioning
    positionX: (0, import_fields6.float)({
      defaultValue: 0,
      ui: {
        description: "X coordinate for floor plan rendering"
      }
    }),
    positionY: (0, import_fields6.float)({
      defaultValue: 0,
      ui: {
        description: "Y coordinate for floor plan rendering"
      }
    }),
    metadata: (0, import_fields6.json)({
      ui: {
        description: "Additional table metadata (dimensions, notes, etc.)"
      }
    }),
    // Relationships
    floor: (0, import_fields6.relationship)({
      ref: "Floor.tables",
      ui: {
        displayMode: "select",
        description: "Floor this table belongs to"
      }
    }),
    section: (0, import_fields6.relationship)({
      ref: "Section.tables",
      ui: {
        displayMode: "select"
      }
    }),
    orders: (0, import_fields6.relationship)({
      access: { create: () => false, update: () => false },
      ref: "RestaurantOrder.tables",
      many: true,
      ui: {
        createView: { fieldMode: "hidden" },
        itemView: { fieldMode: "read" }
      }
    }),
    turnoverRate: (0, import_fields6.virtual)({
      field: import_core5.graphql.field({
        type: import_core5.graphql.Float,
        async resolve(item, args, context) {
          const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1e3);
          const ordersCount = await context.sudo().query.RestaurantOrder.count({
            where: {
              tables: { some: { id: { equals: item.id } } },
              createdAt: { gte: dayAgo.toISOString() },
              status: { equals: "completed" }
            }
          });
          return ordersCount;
        }
      }),
      ui: {
        description: "Number of completed orders in the last 24 hours"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/MenuCategory.ts
var import_core6 = require("@keystone-6/core");
var import_fields7 = require("@keystone-6/core/fields");
init_access();
var MenuCategory = (0, import_core6.list)({
  access: {
    operation: {
      query: () => true,
      // Public read for storefront
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "icon", "mealPeriods", "sortOrder"]
    }
  },
  fields: {
    name: (0, import_fields7.text)({
      validation: { isRequired: true }
    }),
    icon: (0, import_fields7.text)({
      ui: {
        description: "Icon name for this category (optional)"
      }
    }),
    description: (0, import_fields7.text)({
      ui: {
        displayMode: "textarea"
      }
    }),
    mealPeriods: (0, import_fields7.multiselect)({
      type: "string",
      options: [
        { label: "Breakfast", value: "breakfast" },
        { label: "Lunch", value: "lunch" },
        { label: "Dinner", value: "dinner" },
        { label: "All Day", value: "all_day" }
      ],
      defaultValue: ["all_day"]
    }),
    sortOrder: (0, import_fields7.integer)({
      defaultValue: 0,
      ui: {
        description: "Order in which categories appear on the menu"
      }
    }),
    // Relationships
    menuItems: (0, import_fields7.relationship)({
      ref: "MenuItem.category",
      many: true,
      ui: {
        displayMode: "cards",
        cardFields: ["name", "price", "available"],
        inlineCreate: { fields: ["name", "price", "available"] },
        inlineEdit: { fields: ["name", "price", "available"] }
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/MenuItem.ts
var import_core7 = require("@keystone-6/core");
var import_fields8 = require("@keystone-6/core/fields");
var import_fields_document = require("@keystone-6/fields-document");
init_access();
var MenuItem = (0, import_core7.list)({
  access: {
    operation: {
      query: () => true,
      // Public read for storefront
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "price", "category", "available", "kitchenStation"]
    }
  },
  fields: {
    name: (0, import_fields8.text)({
      validation: { isRequired: true }
    }),
    thumbnail: (0, import_fields8.virtual)({
      field: import_core7.graphql.field({
        type: import_core7.graphql.String,
        resolve: async (item, args, context) => {
          const menuItem = await context.query.MenuItem.findOne({
            where: { id: String(item.id) },
            query: "menuItemImages(take: 1) { image { url } imagePath }"
          });
          const imageUrl = menuItem?.menuItemImages?.[0]?.image?.url;
          if (imageUrl) {
            return imageUrl;
          }
          const imagePath = menuItem?.menuItemImages?.[0]?.imagePath;
          if (!imagePath) {
            return null;
          }
          if (imagePath.startsWith("http://") || imagePath.startsWith("https://") || imagePath.startsWith("data:") || imagePath.startsWith("blob:") || imagePath.startsWith("/images/")) {
            return imagePath;
          }
          return imagePath.startsWith("/") ? `/images${imagePath}` : `/images/${imagePath}`;
        }
      })
    }),
    menuItemImages: (0, import_fields8.relationship)({
      ref: "MenuItemImage.menuItems",
      many: true,
      ui: {
        displayMode: "cards",
        cardFields: ["image", "altText", "imagePath"],
        inlineCreate: { fields: ["image", "altText", "imagePath"] },
        inlineEdit: { fields: ["image", "altText", "imagePath"] },
        inlineConnect: true,
        removeMode: "disconnect",
        linkToItem: false
      }
    }),
    description: (0, import_fields_document.document)({
      formatting: true,
      links: true
    }),
    price: (0, import_fields8.integer)({
      label: "Price (cents)",
      validation: { isRequired: true, min: 0 },
      ui: {
        description: "Price in cents"
      }
    }),
    available: (0, import_fields8.checkbox)({
      defaultValue: true
    }),
    featured: (0, import_fields8.checkbox)({
      defaultValue: false,
      ui: {
        description: "Highlight this item on the storefront"
      }
    }),
    popular: (0, import_fields8.checkbox)({
      defaultValue: false,
      ui: {
        description: "Mark as popular item (shows 'Popular' badge)"
      }
    }),
    prepTime: (0, import_fields8.integer)({
      defaultValue: 15,
      ui: {
        description: "Preparation time in minutes"
      }
    }),
    calories: (0, import_fields8.integer)({
      ui: {
        description: "Calorie count for this menu item"
      }
    }),
    kitchenStation: (0, import_fields8.select)({
      type: "string",
      options: [
        { label: "Grill", value: "grill" },
        { label: "Fryer", value: "fryer" },
        { label: "Salad", value: "salad" },
        { label: "Dessert", value: "dessert" },
        { label: "Bar", value: "bar" },
        { label: "Expo", value: "expo" }
      ],
      defaultValue: "grill"
    }),
    allergens: (0, import_fields8.multiselect)({
      type: "string",
      options: [
        { label: "Gluten", value: "gluten" },
        { label: "Dairy", value: "dairy" },
        { label: "Eggs", value: "eggs" },
        { label: "Nuts", value: "nuts" },
        { label: "Shellfish", value: "shellfish" },
        { label: "Soy", value: "soy" },
        { label: "Fish", value: "fish" }
      ],
      defaultValue: []
    }),
    dietaryFlags: (0, import_fields8.multiselect)({
      type: "string",
      options: [
        { label: "Vegan", value: "vegan" },
        { label: "Vegetarian", value: "vegetarian" },
        { label: "Gluten-Free", value: "gluten_free" },
        { label: "Dairy-Free", value: "dairy_free" },
        { label: "Keto", value: "keto" }
      ],
      defaultValue: []
    }),
    mealPeriods: (0, import_fields8.multiselect)({
      type: "string",
      options: [
        { label: "Breakfast", value: "breakfast" },
        { label: "Lunch", value: "lunch" },
        { label: "Dinner", value: "dinner" },
        { label: "All Day", value: "all_day" }
      ],
      defaultValue: ["all_day"]
    }),
    // Relationships
    category: (0, import_fields8.relationship)({
      ref: "MenuCategory.menuItems",
      ui: {
        displayMode: "select"
      }
    }),
    modifiers: (0, import_fields8.relationship)({
      ref: "MenuItemModifier.menuItem",
      many: true,
      ui: {
        displayMode: "cards",
        cardFields: ["name", "priceAdjustment", "modifierGroup"],
        inlineCreate: { fields: ["name", "priceAdjustment", "modifierGroup"] },
        inlineEdit: { fields: ["name", "priceAdjustment", "modifierGroup"] }
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/MenuItemImage.ts
var import_core8 = require("@keystone-6/core");
var import_fields9 = require("@keystone-6/core/fields");
init_access();
var MenuItemImage = (0, import_core8.list)({
  access: {
    operation: {
      query: () => true,
      // Public read for storefront
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts
    }
  },
  fields: {
    image: (0, import_fields9.image)({ storage: "my_images" }),
    imagePath: (0, import_fields9.text)(),
    altText: (0, import_fields9.text)(),
    order: (0, import_fields9.integer)({
      defaultValue: 0
    }),
    menuItems: (0, import_fields9.relationship)({ ref: "MenuItem.menuItemImages", many: true }),
    metadata: (0, import_fields9.json)(),
    ...trackingFields
  },
  ui: {
    listView: {
      initialColumns: ["image", "imagePath", "altText", "menuItems"]
    }
  }
});

// features/keystone/models/MenuItemModifier.ts
var import_core9 = require("@keystone-6/core");
var import_fields10 = require("@keystone-6/core/fields");
init_access();
var MenuItemModifier = (0, import_core9.list)({
  access: {
    operation: {
      query: () => true,
      // Public read for storefront
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "modifierGroup", "priceAdjustment", "defaultSelected"]
    }
  },
  fields: {
    name: (0, import_fields10.text)({
      validation: { isRequired: true }
    }),
    modifierGroup: (0, import_fields10.select)({
      type: "string",
      options: [
        { label: "Size", value: "size" },
        { label: "Temperature", value: "temperature" },
        { label: "Add-ons", value: "addons" },
        { label: "Removals", value: "removals" },
        { label: "Sides", value: "sides" },
        { label: "Dressings", value: "dressings" },
        { label: "Cheese", value: "cheese" },
        { label: "Toppings", value: "toppings" },
        { label: "Sauces", value: "sauces" },
        { label: "Patty", value: "patty" },
        { label: "Ice", value: "ice" },
        { label: "Dipping", value: "dipping" }
      ],
      defaultValue: "addons"
    }),
    modifierGroupLabel: (0, import_fields10.text)({
      ui: {
        description: "Display name for this modifier group (e.g. 'Choose Your Patty')"
      }
    }),
    required: (0, import_fields10.checkbox)({
      defaultValue: false,
      ui: {
        description: "Whether a selection from this group is required"
      }
    }),
    minSelections: (0, import_fields10.integer)({
      defaultValue: 0,
      ui: {
        description: "Minimum number of selections required"
      }
    }),
    maxSelections: (0, import_fields10.integer)({
      defaultValue: 1,
      ui: {
        description: "Maximum number of selections allowed"
      }
    }),
    priceAdjustment: (0, import_fields10.integer)({
      label: "Price adjustment (cents)",
      defaultValue: 0,
      ui: {
        description: "Price adjustment in cents (can be negative for removals like no-cheese)"
      }
    }),
    calories: (0, import_fields10.integer)({
      ui: {
        description: "Calorie count for this modifier"
      }
    }),
    defaultSelected: (0, import_fields10.checkbox)({
      defaultValue: false,
      ui: {
        description: "Whether this modifier is selected by default"
      }
    }),
    // Relationships
    menuItem: (0, import_fields10.relationship)({
      ref: "MenuItem.modifiers",
      ui: {
        displayMode: "select"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/utils/physicalParties.ts
var prefix = (orderId) => `physical-party-members:${orderId}:`;
var revisionKey = (base, revision) => `${base}${String(revision).padStart(12, "0")}`;
async function membership(tx, order) {
  const record = await tx.orderAdjustment.findFirst({ where: { orderId: order.id, idempotencyKey: { startsWith: prefix(order.id) } }, orderBy: { idempotencyKey: "desc" } });
  return record ? { parties: record.metadata.parties, revision: Number(record.metadata.revision) } : { parties: order.orderSource === "gift_card" ? [] : [{ id: order.id, guestCount: Math.max(1, Number(order.guestCount || 1)) }], revision: -1 };
}
async function writeMembership(tx, order, parties, revision, actorId) {
  await tx.orderAdjustment.create({ data: { idempotencyKey: revisionKey(prefix(order.id), revision), type: "correction", amount: 0, reason: "Physical party membership recorded independently of financial checks", orderId: order.id, actorId, metadata: { kind: "physical_party_membership", parties, revision } } });
}
async function ensureMembership(tx, order, actorId) {
  const current = await membership(tx, order);
  if (current.revision < 0) {
    await writeMembership(tx, order, current.parties, 0, actorId);
    current.revision = 0;
  }
  return current;
}
async function ownership(tx, partyId) {
  const record = await tx.orderAdjustment.findFirst({ where: { idempotencyKey: { startsWith: `physical-party-owner:${partyId}:` } }, orderBy: { idempotencyKey: "desc" } });
  return record ? { ownerOrderId: record.metadata.ownerOrderId, revision: Number(record.metadata.revision) } : { ownerOrderId: partyId, revision: -1 };
}
async function copyPhysicalParty(tx, source, child, actorId) {
  const current = await ensureMembership(tx, source, actorId);
  await writeMembership(tx, child, current.parties, 0, actorId);
}
async function physicalGuestsForOrder(tx, order) {
  if (order.orderSource === "gift_card" || order.status === "cancelled") return 0;
  const current = await membership(tx, order);
  let total = 0;
  for (const party of current.parties) if ((await ownership(tx, party.id)).ownerOrderId === order.id) total += party.guestCount;
  return total;
}
async function mergePhysicalParties(tx, target, source, actorId) {
  const a = await ensureMembership(tx, target, actorId), b = await ensureMembership(tx, source, actorId);
  const combined = new Map(a.parties.map((party) => [party.id, party]));
  for (const party of b.parties) {
    if (combined.has(party.id) && combined.get(party.id).guestCount !== party.guestCount) throw new Error("Physical party counts disagree; review seating history");
    combined.set(party.id, party);
    const owner = await ownership(tx, party.id);
    if (owner.ownerOrderId === source.id) await tx.orderAdjustment.create({ data: { idempotencyKey: revisionKey(`physical-party-owner:${party.id}:`, owner.revision + 1), type: "correction", amount: 0, reason: "Physical party ownership follows merged check", orderId: target.id, actorId, metadata: { kind: "physical_party_owner", ownerOrderId: target.id, previousOwnerOrderId: source.id, partyId: party.id, revision: owner.revision + 1 } } });
  }
  await writeMembership(tx, target, [...combined.values()], a.revision + 1, actorId);
  return physicalGuestsForOrder(tx, target);
}
async function transferPhysicalPartyOnCancellation(tx, order, actorId) {
  const current = await membership(tx, order);
  const newOwners = /* @__PURE__ */ new Map();
  for (const party of current.parties) {
    const owner = await ownership(tx, party.id);
    if (owner.ownerOrderId !== order.id) continue;
    const records = await tx.orderAdjustment.findMany({ where: { idempotencyKey: { startsWith: "physical-party-members:" }, metadata: { path: ["parties"], array_contains: [{ id: party.id }] } }, select: { orderId: true } });
    const ids = [...new Set(records.map((record) => record.orderId).filter((id) => id && id !== order.id))];
    if (!ids.length) continue;
    const survivors = await tx.restaurantOrder.findMany({ where: { id: { in: ids }, status: { not: "cancelled" } }, orderBy: [{ createdAt: "asc" }, { id: "asc" }], take: 1 });
    if (!survivors.length) continue;
    newOwners.set(survivors[0].id, survivors[0]);
    await tx.orderAdjustment.create({ data: { idempotencyKey: revisionKey(`physical-party-owner:${party.id}:`, owner.revision + 1), type: "correction", amount: 0, reason: "Physical party ownership survives cancellation of one check", orderId: survivors[0].id, actorId, metadata: { kind: "physical_party_owner", ownerOrderId: survivors[0].id, previousOwnerOrderId: order.id, partyId: party.id, revision: owner.revision + 1 } } });
  }
  for (const survivor of newOwners.values()) await tx.restaurantOrder.update({ where: { id: survivor.id }, data: { guestCount: Math.max(1, await physicalGuestsForOrder(tx, survivor)) } });
}

// features/keystone/models/RestaurantOrder.ts
var import_core10 = require("@keystone-6/core");
var import_fields11 = require("@keystone-6/core/fields");
var import_crypto2 = __toESM(require("crypto"));
init_access();

// features/lib/stock-units.ts
var units = { kg: ["mass", 1e3], g: ["mass", 1], lb: ["mass", 453.59237], oz: ["mass", 28.349523125], liter: ["volume", 1e3], l: ["volume", 1e3], ml: ["volume", 1], gallon: ["volume", 3785.411784], each: ["each", 1], case: ["case", 1], box: ["box", 1] };
function stockQuantity(value, from, to) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error("Recipe quantities must be positive and finite");
  const a = units[String(from || to).toLowerCase()], b = units[String(to).toLowerCase()];
  if (!a || !b || a[0] !== b[0]) throw new Error("Recipe units cannot be converted to the ingredient stock unit");
  return n * a[1] / b[1];
}
function combineRecipeIngredients(rows) {
  const combined = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const prior = combined.get(row.ingredientId);
    if (prior && prior.unit !== row.unit) throw new Error("Conflicting stock units");
    if (prior) prior.quantity += row.quantity;
    else combined.set(row.ingredientId, { ...row });
  }
  return [...combined.values()];
}

// features/keystone/utils/inventoryRecipeSnapshot.ts
init_audit();
async function productionRecipe(tx, menuItemId) {
  const recipes = menuItemId ? await tx.recipe.findMany({ where: { menuItemId }, take: 2 }) : [];
  if (recipes.length > 1) throw new Error("A menu item must have one production recipe before dispatch");
  const recipe = recipes[0];
  const recipeYield = Number(recipe?.yield ?? 1);
  if (!Number.isFinite(recipeYield) || recipeYield <= 0) throw new Error("Production recipe yield must be positive");
  const normalized = [];
  if (recipe && !Array.isArray(recipe.recipeIngredients)) throw new Error("Production recipe ingredients must be an array");
  for (const row of recipe?.recipeIngredients || []) {
    const ingredient = await tx.ingredient.findUnique({ where: { id: String(row.ingredientId || "") } });
    if (!ingredient) throw new Error("Production recipe references a missing ingredient");
    normalized.push({ ingredientId: ingredient.id, unit: ingredient.unit, quantity: stockQuantity(row.quantity, row.unit, ingredient.unit) });
  }
  return { recipeId: recipe?.id || null, recipeVersion: recipe?.updatedAt?.toISOString() || null, recipeYield, ingredients: combineRecipeIngredients(normalized) };
}
async function snapshotCheckoutRecipes(context, sessionId, items) {
  return context.prisma.$transaction(async (tx) => {
    for (const [index, item] of items.entries()) {
      const key = `checkout-recipe:${sessionId}:${index}`;
      if (await tx.auditEvent.findUnique({ where: { eventKey: key } })) continue;
      await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, entityType: "PaymentSession", entityId: sessionId, eventType: "inventory.checkout_recipe_snapshot", after: await productionRecipe(tx, item.menuItem?.id) });
    }
  }, { isolationLevel: "Serializable" });
}
async function attachCheckoutRecipeWithClient(tx, sessionId, index, itemId, actorId) {
  const privateQuote = await tx.auditEvent.findUnique({ where: { eventKey: `checkout-recipe:${sessionId}:${index}` } });
  if (!privateQuote) throw new Error("Checkout production snapshot is missing; reconcile this legacy attempt before dispatch");
  return appendAuditEventWithClient(tx, actorId, { eventKey: `recipe-snapshot:${itemId}`, entityType: "OrderItem", entityId: itemId, eventType: "inventory.recipe_snapshot", after: privateQuote.after });
}
async function snapshotOrderRecipes(orderId, context) {
  return context.prisma.$transaction(async (tx) => {
    const order = await tx.restaurantOrder.findUnique({ where: { id: orderId } });
    if (!order || order.onHold || !["sent_to_kitchen", "in_progress", "ready"].includes(order.status)) return;
    const items = await tx.orderItem.findMany({ where: { orderId }, include: { course: true } });
    for (const item of items) {
      if (item.isVoided || item.course?.onHold || item.course && !["fired", "served", "completed"].includes(item.course.status)) continue;
      const key = `recipe-snapshot:${item.id}`;
      if (await tx.auditEvent.findUnique({ where: { eventKey: key } })) continue;
      await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, entityType: "OrderItem", entityId: item.id, eventType: "inventory.recipe_snapshot", after: await productionRecipe(tx, item.menuItemId || item.menuItemIdSnapshot) });
    }
  }, { isolationLevel: "Serializable" });
}
async function reviewLegacyOrderRecipes(orderId, reason, context) {
  if (reason.trim().length < 10) throw new Error("Describe the production records checked and why the current recipe is accurate");
  return context.prisma.$transaction(async (tx) => {
    const order = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { orderItems: true } });
    if (!order || !["completed", "cancelled"].includes(order.status)) throw new Error("Review requires a closed legacy check");
    let created = 0;
    for (const item of order.orderItems) {
      const key = `recipe-snapshot:${item.id}`;
      if (await tx.auditEvent.findUnique({ where: { eventKey: key } })) continue;
      const after = await productionRecipe(tx, item.menuItemId || item.menuItemIdSnapshot);
      await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "inventory.recipe_snapshot", entityType: "OrderItem", entityId: item.id, reason, after: { ...after, reviewedLegacy: true } });
      created++;
    }
    return { created };
  }, { isolationLevel: "Serializable" });
}

// features/keystone/utils/kitchenTicketSync.ts
var import_crypto = __toESM(require("crypto"));

// features/keystone/utils/serviceOrderState.ts
init_paymentState();
var ACTIVE_SERVICE_STATUSES = ["open", "sent_to_kitchen", "in_progress", "ready", "dispatched", "served"];
var RESERVED_TENDER_STATUSES = ["processing", "authorized", "succeeded", "unknown", "partially_refunded"];
function assertMutableServiceOrder(order) {
  if (!order) throw new Error("Order not found");
  if (!ACTIVE_SERVICE_STATUSES.includes(order.status) || ["served", "dispatched"].includes(order.status)) throw new Error("Served or closed checks cannot be edited");
  if ((order.payments || []).some((payment) => RESERVED_TENDER_STATUSES.includes(payment.status))) {
    throw new Error("Resolve reserved or successful tenders before changing check charges");
  }
}
function assertServiceItemCorrectionAllowed(order, type) {
  if (!order) throw new Error("Order not found");
  if (order.status !== "served") {
    assertMutableServiceOrder(order);
    return false;
  }
  if (type !== "comp") throw new Error("Served production cannot be voided; use an approved comp for a payable correction");
  if ((order.payments || []).some((payment) => ["pending", "processing", "authorized", "unknown"].includes(payment.status))) {
    throw new Error("Resolve uncertain tenders before applying a served-check comp");
  }
  return true;
}
function hasKitchenWorkCoverage(order, tickets, allowedTicketStatuses) {
  const requiredIds = (order?.orderItems || []).filter((item) => item?.id && !item.isVoided).map((item) => item.id);
  if (!requiredIds.length) return true;
  const coveredIds = /* @__PURE__ */ new Set();
  for (const ticket of tickets || []) {
    if (!allowedTicketStatuses.includes(ticket.status)) continue;
    const ticketItems = Array.isArray(ticket.orderItems) ? ticket.orderItems : Array.isArray(ticket.items) ? ticket.items : [];
    for (const item of ticketItems) {
      const id = typeof item === "string" ? item : item?.id;
      if (id) coveredIds.add(id);
    }
  }
  return requiredIds.every((id) => coveredIds.has(id));
}
function assertCorrectedBalanceCoversCapturedPayments(order, correctedTotal) {
  const captured = (order.payments || []).reduce((sum, payment) => sum + (["succeeded", "partially_refunded", "refunded"].includes(payment.status) ? reservedTenderValue(payment) : 0), 0);
  if (captured > correctedTotal) throw new Error("Corrected check total is below captured payments; use an approved refund/correction workflow");
}
function assertServiceTransition(order, next, tickets = []) {
  const transitions = {
    open: ["sent_to_kitchen"],
    sent_to_kitchen: ["in_progress"],
    in_progress: ["ready"],
    ready: order.orderType === "delivery" ? ["dispatched"] : ["served"],
    dispatched: order.orderType === "delivery" ? ["served", "ready"] : [],
    served: ["completed"],
    completed: [],
    cancelled: []
  };
  if (order.status === next) return;
  if (!(transitions[order.status] || []).includes(next)) throw new Error(`Order cannot transition from ${order.status} to ${next}`);
  if (["dispatched", "served", "completed"].includes(next)) {
    const allowedKitchenStates = next === "completed" ? ["served", "cancelled"] : ["ready", "served", "cancelled"];
    if (tickets.some((ticket) => !allowedKitchenStates.includes(ticket.status))) throw new Error("Kitchen work must be served before closing service");
    if ((order.courses || []).some((course) => course.onHold || course.status === "pending")) throw new Error("Resolve held courses before closing service");
    const coverageStatuses = next === "completed" ? ["served"] : ["ready", "served"];
    if (!hasKitchenWorkCoverage(order, tickets, coverageStatuses)) throw new Error("Every active order item needs a ready or served kitchen ticket before handoff or closure");
  }
  if (next === "completed") {
    const paid = (order.payments || []).filter((payment) => ["succeeded", "partially_refunded"].includes(payment.status)).reduce((sum, payment) => sum + Math.max(0, Number(payment.amount || 0) - Number(payment.refundedAmount || 0)), 0);
    if (paid < Number(order.total || 0)) throw new Error("Check cannot be closed until payment is complete");
    if ((order.payments || []).some((payment) => ["processing", "authorized", "unknown"].includes(payment.status))) throw new Error("Resolve uncertain tenders before closing the check");
  }
}
async function serviceTransaction(prisma, operation) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(operation, { isolationLevel: "Serializable" });
    } catch (error) {
      if (error?.code !== "P2034" || attempt >= 2) throw error;
    }
  }
}
async function assertTablesAvailable(tx, ids, guestCount = 1, existingOrderId, allowSeated = false) {
  if (!ids.length) return [];
  const tables = await tx.table.findMany({ where: { id: { in: ids } }, include: { orders: { where: { status: { in: ACTIVE_SERVICE_STATUSES } }, select: { id: true } } } });
  if (tables.length !== ids.length) throw new Error("One or more tables were not found");
  for (const table of tables) {
    const own = table.orders.some((order) => order.id === existingOrderId);
    const seated = allowSeated && !table.orders.length && table.status === "occupied" && (await tx.reservation.count({ where: { assignedTableId: table.id, status: "seated" } }) || await tx.waitlistEntry.count({ where: { tableId: table.id, status: "seated" } }));
    if (table.orders.some((order) => order.id !== existingOrderId) || !own && !seated && table.status !== "available") throw new Error(`Table ${table.tableNumber} is unavailable`);
  }
  if (tables.reduce((sum, table) => sum + Number(table.capacity || 0), 0) < guestCount) throw new Error("Table capacity is insufficient");
  return tables;
}

// features/keystone/utils/kitchenTicketEvents.ts
var import_node_crypto2 = __toESM(require("node:crypto"));
async function appendKitchenTicketEventWithClient(prisma, actorId, input) {
  const eventKey = input.eventKey || import_node_crypto2.default.randomUUID();
  return prisma.kitchenTicketEvent.upsert({
    where: { eventKey },
    update: {},
    create: {
      eventKey,
      eventType: input.eventType,
      payload: input.payload,
      ticketId: input.ticketId || null,
      orderId: input.orderId || null,
      orderItemId: input.orderItemId || null,
      actorId: actorId || null
    }
  });
}

// features/keystone/utils/kitchenTicketSync.ts
var ACTIVE_ORDER_STATUSES = ["sent_to_kitchen", "in_progress", "ready"];
var ACTIVE_TICKET_STATUSES = ["new", "in_progress", "ready"];
async function mutateKitchenState(context, expectedOrder, operation) {
  const orderId = expectedOrder.id;
  return serviceTransaction(context.prisma, async (tx) => {
    const currentOrder = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { orderItems: { include: { course: true, menuItem: true } } } });
    if (!currentOrder || ["completed", "dispatched", "served"].includes(currentOrder.status)) return void 0;
    assertKitchenProjectionCurrent(expectedOrder, currentOrder);
    const tickets = tx.kitchenTicket;
    const guardedTickets = Object.create(tickets, {
      update: { value: async (args) => {
        const current = await tickets.findUnique({ where: args.where });
        if (current && ["served", "cancelled"].includes(current.status)) return current;
        if (currentOrder.status === "cancelled" && args.data.status !== "cancelled") return current;
        return tickets.update(args);
      } },
      create: { value: async (args) => {
        if (currentOrder.status === "cancelled") throw new Error("Order was cancelled before kitchen dispatch");
        return tickets.create(args);
      } }
    });
    const guarded2 = new Proxy(tx, { get: (target, prop) => prop === "kitchenTicket" ? guardedTickets : Reflect.get(target, prop) });
    return operation(guarded2, context.session?.itemId || null);
  });
}
function normalizeStationName(name) {
  return name.trim().toLowerCase();
}
function displayStationName(value) {
  return value.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}
function kitchenStartedAt(order) {
  return new Date(order.fireAt || order.createdAt);
}
function isExpediterStation(stationName) {
  const n = (stationName || "").toLowerCase();
  return n.includes("expo") || n.includes("expediter");
}
function isKitchenActiveOrderStatus(status) {
  return ACTIVE_ORDER_STATUSES.includes(status || "");
}
function getTicketStatusForOrderStatus(orderStatus) {
  if (orderStatus === "ready") return "ready";
  if (orderStatus === "in_progress") return "in_progress";
  return "new";
}
function getKitchenProjectionTicketStatus(currentStatus, items) {
  if (currentStatus === "ready" && items.some((item) => ["new", "in_progress"].includes(item.status))) {
    return "in_progress";
  }
  return currentStatus;
}
async function getOrCreateStation(stationKey, context, cachedStations) {
  const normalized = normalizeStationName(stationKey);
  const existing = cachedStations.find((s) => normalizeStationName(s.name) === normalized);
  if (existing) return existing;
  const created = await context.sudo().db.KitchenStation.createOne({
    data: {
      name: displayStationName(stationKey),
      isActive: true,
      displayOrder: cachedStations.length
    }
  });
  const createdStation = {
    id: created.id,
    name: displayStationName(stationKey),
    displayOrder: cachedStations.length
  };
  cachedStations.push(createdStation);
  return createdStation;
}
function normalizeKitchenWork(item) {
  return {
    id: item.id,
    name: item.name,
    quantity: Number(item.quantity || 1),
    notes: item.notes || null,
    station: normalizeStationName(item.station || "expo"),
    modifiersSnapshot: item.modifiersSnapshot ?? null,
    seatNumber: item.seatNumber ?? null,
    courseNumber: item.courseNumber ?? null,
    dispatchVersion: item.dispatchVersion ?? null
  };
}
function createKitchenWorkSignature(item) {
  return import_crypto.default.createHash("sha256").update(JSON.stringify(normalizeKitchenWork(item))).digest("hex");
}
function isSameKitchenWork(historical, desired) {
  if (historical.workSignature && desired.workSignature) {
    return historical.workSignature === desired.workSignature;
  }
  return historical.id === desired.id && historical.name === desired.name && Number(historical.quantity || 1) === Number(desired.quantity || 1) && (historical.notes || null) === (desired.notes || null) && normalizeStationName(historical.station || "expo") === normalizeStationName(desired.station || "expo");
}
function getUncoveredKitchenWorkItems(desiredItems, stationTickets) {
  const handledItems = stationTickets.filter((ticket) => ["served", "completed"].includes(ticket.status || "")).flatMap((ticket) => ticket.items || []);
  const activeItems = stationTickets.filter((ticket) => ACTIVE_TICKET_STATUSES.includes(ticket.status || "")).flatMap((ticket) => ticket.items || []);
  const cancelledItems = stationTickets.filter((ticket) => ticket.status === "cancelled").flatMap((ticket) => ticket.items || []);
  return desiredItems.filter((desired) => {
    if (handledItems.some((historical) => isSameKitchenWork(historical, desired))) return false;
    if (activeItems.some((active) => isSameKitchenWork(active, desired))) return true;
    return !cancelledItems.some((historical) => isSameKitchenWork(historical, desired));
  });
}
function mergeKitchenProjectionItems(desiredItems, tickets) {
  const history = tickets.flatMap((ticket) => ticket.items || []);
  const rank = { cancelled: 0, new: 1, in_progress: 2, fulfilled: 3 };
  const desiredIds = new Set(desiredItems.map((item) => item.id));
  const cancelled = /* @__PURE__ */ new Map();
  for (const item of history) if (!desiredIds.has(item.id)) cancelled.set(item.id, { ...item, status: "cancelled" });
  return [...desiredItems.map((item) => {
    const previous = history.filter((candidate) => candidate.id === item.id && isSameKitchenWork(candidate, item)).sort((a, b) => rank[b.status] - rank[a.status])[0];
    if (!previous || previous.status === "cancelled") return item;
    return { ...item, status: previous.status, fulfilledAt: previous.fulfilledAt || null };
  }), ...cancelled.values()];
}
function mapOrderItemsByStation(order) {
  const grouped = {};
  if (order.onHold) return grouped;
  for (const item of order.orderItems || []) {
    if (!item?.id || item.isVoided || item.course?.onHold || item.course && item.course.status !== "fired") continue;
    const station = item.kitchenStationSnapshot || item.menuItem?.kitchenStation || "expo";
    const name = item.itemNameSnapshot || item.menuItem?.name || "Item";
    const quantity2 = item.quantity || 1;
    const notes = item.specialInstructions || null;
    if (!grouped[station]) grouped[station] = [];
    grouped[station].push({
      id: item.id,
      name,
      quantity: quantity2,
      notes,
      station,
      modifiers: Array.isArray(item.modifiersSnapshot) ? item.modifiersSnapshot : [],
      seatNumber: item.seatNumber ?? null,
      courseNumber: item.courseNumber ?? null,
      status: "new",
      fulfilledAt: null,
      workSignature: createKitchenWorkSignature({
        id: item.id,
        name,
        quantity: quantity2,
        notes,
        station,
        modifiersSnapshot: item.modifiersSnapshot,
        seatNumber: item.seatNumber,
        courseNumber: item.courseNumber,
        dispatchVersion: item.firedAt || null
      })
    });
  }
  return grouped;
}
function assertKitchenProjectionCurrent(expected, current) {
  const fingerprint2 = (order) => JSON.stringify({
    cancelled: order.status === "cancelled",
    onHold: Boolean(order.onHold),
    urgent: Boolean(order.isUrgent),
    work: Object.values(mapOrderItemsByStation(order)).flat().map((item) => [item.id, item.workSignature]).sort((a, b) => String(a[0]).localeCompare(String(b[0])))
  });
  if (fingerprint2(expected) !== fingerprint2(current)) throw new Error("Kitchen work changed during synchronization; refresh and retry");
}
async function reconcileRestaurantOrderStatus(orderId, context) {
  let becameReady = false;
  await serviceTransaction(context.prisma, async (tx) => {
    const order = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { orderItems: { select: { id: true, isVoided: true } }, courses: { where: { orderItems: { some: { isVoided: false } } } } } });
    if (!order || ["completed", "cancelled", "dispatched", "served", "open"].includes(order.status)) return;
    const tickets = await tx.kitchenTicket.findMany({ where: { orderId }, include: { orderItems: { select: { id: true } } } });
    if (!tickets.length) return;
    const active = tickets.filter((ticket) => ticket.status !== "cancelled");
    if (!active.length) return;
    const held = order.onHold || order.courses.some((course) => course.onHold || course.status === "pending");
    const nextStatus = active.some((ticket) => ticket.status === "in_progress") ? "in_progress" : active.some((ticket) => ticket.status === "new") ? "sent_to_kitchen" : active.some((ticket) => ticket.status === "ready") ? "ready" : !held && active.every((ticket) => ticket.status === "served") ? ["delivery", "takeout"].includes(order.orderType) ? "ready" : "served" : "in_progress";
    if (["ready", "served"].includes(nextStatus) && !hasKitchenWorkCoverage(order, tickets, ["ready", "served"])) return;
    if (nextStatus !== order.status) await tx.restaurantOrder.update({ where: { id: orderId }, data: { status: nextStatus } });
    becameReady = nextStatus === "ready" && order.status !== "ready";
  });
  if (becameReady) await sendReadyNotice(orderId, context);
}
async function sendReadyNotice(orderId, context) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return;
  try {
    const [{ notifyOnlinePickupReady: notifyOnlinePickupReady2 }, { smtpNotificationTransport: smtpNotificationTransport2 }] = await Promise.all([
      Promise.resolve().then(() => (init_restaurantNotifications(), restaurantNotifications_exports)),
      Promise.resolve().then(() => (init_smtp(), smtp_exports))
    ]);
    await notifyOnlinePickupReady2(context.sudo(), orderId, smtpNotificationTransport2);
  } catch {
  }
}
async function syncKitchenTicketsForOrder(orderId, context) {
  const sudo = context.sudo();
  const order = await sudo.query.RestaurantOrder.findOne({
    where: { id: orderId },
    query: `
      id
      status
      isUrgent
      onHold
      createdAt
      fireAt
      orderItems {
        id
        quantity
        specialInstructions
        itemNameSnapshot
        kitchenStationSnapshot
        modifiersSnapshot
        seatNumber
        courseNumber
        firedAt
        course { id status onHold }
        isVoided
        menuItem { id name kitchenStation }
      }
    `
  });
  if (!order) {
    return { created: 0, updated: 0, removed: 0 };
  }
  const existingTickets = await sudo.query.KitchenTicket.findMany({
    where: {
      order: { id: { equals: order.id } },
      status: { in: [...ACTIVE_TICKET_STATUSES, "served", "cancelled"] }
    },
    query: "id items status priority ticketType firedAt station { id name }",
    orderBy: { firedAt: "asc" }
  });
  if (order.status === "completed") return { created: 0, updated: 0, removed: 0 };
  if (order.status === "cancelled") {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    let updated2 = 0;
    for (const ticket of existingTickets.filter((t) => ACTIVE_TICKET_STATUSES.includes(t.status))) {
      const nextStatus = "cancelled";
      await mutateKitchenState(context, order, async (tx, actorId) => {
        await tx.kitchenTicket.update({
          where: { id: ticket.id },
          data: {
            status: nextStatus,
            completedAt: order.status === "completed" ? new Date(now) : void 0,
            servedAt: order.status === "completed" ? new Date(now) : void 0
          }
        });
        await appendKitchenTicketEventWithClient(tx, actorId, {
          eventType: order.status === "completed" ? "status" : "cancel",
          ticketId: ticket.id,
          orderId: order.id,
          payload: { from: ticket.status, to: nextStatus, source: "order_terminal_state" },
          eventKey: `ticket-terminal:${ticket.id}:${nextStatus}`
        });
      });
      updated2 += 1;
    }
    return { created: 0, updated: updated2, removed: 0 };
  }
  if (!isKitchenActiveOrderStatus(order.status)) {
    return { created: 0, updated: 0, removed: 0 };
  }
  await snapshotOrderRecipes(order.id, context);
  const stations = await sudo.query.KitchenStation.findMany({
    query: "id name displayOrder",
    where: { isActive: { equals: true } },
    orderBy: { displayOrder: "asc" }
  });
  const stationItemMap = mapOrderItemsByStation(order);
  let created = 0;
  let updated = 0;
  let removed = 0;
  const desiredStationKeys = new Set(Object.keys(stationItemMap).map(normalizeStationName));
  if (desiredStationKeys.size === 0) {
    for (const ticket of existingTickets.filter((t) => ACTIVE_TICKET_STATUSES.includes(t.status))) {
      await mutateKitchenState(context, order, async (tx, actorId) => {
        await tx.kitchenTicket.update({
          where: { id: ticket.id },
          data: {
            status: "cancelled",
            items: (ticket.items || []).map((item) => ({ ...item, status: "cancelled" }))
          }
        });
        await appendKitchenTicketEventWithClient(tx, actorId, {
          eventType: "cancel",
          ticketId: ticket.id,
          orderId: order.id,
          payload: { reason: "No active order items remain", previousItems: ticket.items || [] },
          eventKey: `ticket-cancel-empty:${ticket.id}`
        });
      });
      updated += 1;
    }
    return { created, updated, removed };
  }
  for (const [stationKey, items] of Object.entries(stationItemMap)) {
    const station = await getOrCreateStation(stationKey, context, stations);
    const priority = order.isUrgent ? 100 : order.onHold ? -10 : 0;
    const ticketType = isExpediterStation(station.name) ? "expediter" : "prep";
    const projection = await mutateKitchenState(context, order, async (tx, actorId) => {
      const stationHistory = await tx.kitchenTicket.findMany({
        where: { orderId: order.id, stationId: station.id },
        orderBy: { firedAt: "asc" }
      });
      const workItems = getUncoveredKitchenWorkItems(items, stationHistory);
      const activeTickets = stationHistory.filter((ticket) => ACTIVE_TICKET_STATUSES.includes(ticket.status));
      if (workItems.length === 0) {
        for (const stale of activeTickets) {
          await tx.kitchenTicket.update({
            where: { id: stale.id },
            data: {
              status: "cancelled",
              items: (stale.items || []).map((item) => ({ ...item, status: "cancelled" }))
            }
          });
          await appendKitchenTicketEventWithClient(tx, actorId, {
            eventType: "cancel",
            ticketId: stale.id,
            orderId: order.id,
            payload: { reason: "Terminal ticket already covers unchanged kitchen work" },
            eventKey: `ticket-terminal-covered-cancel:${stale.id}`
          });
        }
        return { created: 0, updated: activeTickets.length };
      }
      if (activeTickets.length > 0) {
        const current = activeTickets[0];
        const mergedItems = mergeKitchenProjectionItems(workItems, stationHistory);
        const nextStatus = getKitchenProjectionTicketStatus(current.status, mergedItems);
        const projectionChanged = JSON.stringify(current.items || []) !== JSON.stringify(mergedItems) || Number(current.priority || 0) !== priority || current.ticketType !== ticketType || !current.firedAt || nextStatus !== current.status;
        if (projectionChanged) {
          const digest = import_crypto.default.createHash("sha256").update(JSON.stringify({ mergedItems, priority, ticketType, nextStatus })).digest("hex");
          const resumed = nextStatus !== current.status;
          await tx.kitchenTicket.update({ where: { id: current.id }, data: {
            items: mergedItems,
            orderItems: { set: mergedItems.map((item) => ({ id: item.id })) },
            priority,
            ticketType,
            status: nextStatus,
            completedAt: resumed ? null : void 0,
            recalledAt: resumed ? /* @__PURE__ */ new Date() : void 0,
            firedAt: current.firedAt || kitchenStartedAt(order)
          } });
          await appendKitchenTicketEventWithClient(tx, actorId, {
            eventType: "delta",
            ticketId: current.id,
            orderId: order.id,
            payload: { before: current.items, after: mergedItems, fromStatus: current.status, toStatus: nextStatus, priority, ticketType },
            eventKey: `ticket-delta:${current.id}:${digest}`
          });
        }
        for (const duplicate of activeTickets.filter((ticket) => ticket.id !== current.id)) {
          await tx.kitchenTicket.update({ where: { id: duplicate.id }, data: { status: "cancelled" } });
          await appendKitchenTicketEventWithClient(tx, actorId, {
            eventType: "cancel",
            ticketId: duplicate.id,
            orderId: order.id,
            payload: { reason: "Duplicate active projection superseded", canonicalTicketId: current.id },
            eventKey: `ticket-duplicate-cancel:${duplicate.id}`
          });
        }
        return { created: 0, updated: Number(projectionChanged || activeTickets.length > 1) };
      }
      const createdTicket = await tx.kitchenTicket.create({
        data: {
          orderId: order.id,
          stationId: station.id,
          items: workItems,
          orderItems: { connect: workItems.map((item) => ({ id: item.id })) },
          priority,
          ticketType,
          status: order.status === "ready" ? "new" : getTicketStatusForOrderStatus(order.status),
          firedAt: kitchenStartedAt(order)
        }
      });
      await appendKitchenTicketEventWithClient(tx, actorId, {
        eventType: "dispatch",
        ticketId: createdTicket.id,
        orderId: order.id,
        payload: { station: station.name, items: workItems, priority, ticketType },
        eventKey: `ticket-dispatch:${createdTicket.id}`
      });
      return { created: 1, updated: 0 };
    });
    created += projection?.created || 0;
    updated += projection?.updated || 0;
  }
  for (const ticket of existingTickets.filter((ticket2) => ACTIVE_TICKET_STATUSES.includes(ticket2.status))) {
    const stationName = normalizeStationName(ticket.station?.name || "");
    if (!desiredStationKeys.has(stationName)) {
      await mutateKitchenState(context, order, async (tx, actorId) => {
        await tx.kitchenTicket.update({
          where: { id: ticket.id },
          data: {
            status: "cancelled",
            items: (ticket.items || []).map((item) => ({ ...item, status: "cancelled" }))
          }
        });
        await appendKitchenTicketEventWithClient(tx, actorId, {
          eventType: "cancel",
          ticketId: ticket.id,
          orderId: order.id,
          payload: { reason: "Station no longer has active items", previousItems: ticket.items || [] },
          eventKey: `ticket-station-cancel:${ticket.id}`
        });
      });
      updated += 1;
    }
  }
  await reconcileRestaurantOrderStatus(order.id, context);
  return { created, updated, removed };
}
async function syncKitchenTicketsForActiveOrders(context) {
  const orders = await context.sudo().query.RestaurantOrder.findMany({
    where: {
      status: { in: [...ACTIVE_ORDER_STATUSES] }
    },
    orderBy: { createdAt: "asc" },
    query: "id"
  });
  let created = 0;
  let updated = 0;
  let removed = 0;
  for (const order of orders) {
    const result2 = await syncKitchenTicketsForOrder(order.id, context);
    created += result2.created;
    updated += result2.updated;
    removed += result2.removed;
  }
  return { created, updated, removed };
}
var SCHEDULED_HOLD_REASON = "Scheduled order";
async function releaseDueScheduledOrders(context, now = /* @__PURE__ */ new Date()) {
  const prisma = context.prisma;
  const due = await prisma.restaurantOrder.findMany({
    where: {
      onHold: true,
      holdReason: SCHEDULED_HOLD_REASON,
      fireAt: { lte: now },
      status: { in: ["open", ...ACTIVE_ORDER_STATUSES] }
    },
    select: { id: true, payments: { select: { status: true } } },
    orderBy: { fireAt: "asc" },
    take: 50
  });
  let released = 0;
  for (const order of due) {
    if (order.payments?.length && order.payments.every((payment) => String(payment.status || "").toLowerCase() === "refunded")) continue;
    const claimed = await prisma.restaurantOrder.updateMany({
      where: { id: order.id, onHold: true, holdReason: SCHEDULED_HOLD_REASON },
      data: { onHold: false, holdReason: "" }
    });
    if (!claimed.count) continue;
    released += 1;
    await syncKitchenTicketsForOrder(order.id, context);
  }
  return { released };
}

// features/keystone/utils/inventoryLots.ts
init_audit();
function stockHundredths(value, allowZero = false) {
  const number = Number(value), scaled = Math.round(number * 100);
  if (!Number.isFinite(number) || !Number.isSafeInteger(scaled) || Math.abs(number * 100 - scaled) > 1e-6 || scaled < (allowZero ? 0 : 1)) throw new Error("Lot quantity must use positive stock units with at most two decimals");
  return scaled;
}
function validateReceiptLot(input) {
  const lotCode = typeof input?.lotCode === "string" ? input.lotCode.trim() : "";
  const expiryDate = typeof input?.expiryDate === "string" ? input.expiryDate : "";
  if (!lotCode && !expiryDate) return null;
  if (!lotCode || lotCode.length > 100 || /[\x00-\x1f]/.test(lotCode)) throw new Error("A bounded supplier lot code is required when tracking expiry");
  if (expiryDate && (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate) || !Number.isFinite(Date.parse(`${expiryDate}T00:00:00Z`)) || (/* @__PURE__ */ new Date(`${expiryDate}T00:00:00Z`)).toISOString().slice(0, 10) !== expiryDate)) throw new Error("Lot expiry must be a valid calendar date");
  return { lotCode, expiryDate: expiryDate || null };
}
async function readStockLots(tx, ingredientId, today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
  const events = await tx.auditEvent.findMany({ where: { entityType: "Ingredient", entityId: ingredientId, eventType: { in: ["inventory.lot_received", "inventory.lot_allocated", "inventory.lot_restored"] } }, take: 10001 });
  if (events.length > 1e4) throw new Error("Lot trace exceeds the supported ledger window; archive-aware reconciliation required");
  const lots = /* @__PURE__ */ new Map();
  for (const event of events) if (event.eventType === "inventory.lot_received") for (const lot of event.after?.lots || []) {
    if (lots.has(lot.lotId)) throw new Error("Duplicate lot receipt evidence");
    lots.set(lot.lotId, { ...lot, remainingHundredths: stockHundredths(lot.quantity), receiptMovementId: event.after.movementId, receivedAt: event.occurredAt || event.createdAt });
  }
  for (const event of events) if (["inventory.lot_allocated", "inventory.lot_restored"].includes(event.eventType)) for (const allocation of event.after?.allocations || []) {
    const lot = lots.get(allocation.lotId);
    if (!lot) throw new Error("Lot allocation refers to missing receipt evidence");
    lot.remainingHundredths += (event.eventType === "inventory.lot_restored" ? 1 : -1) * stockHundredths(allocation.quantity);
  }
  const roots = [...new Set([...lots.values()].map((lot) => lot.rootReceiptId))];
  const holds = roots.length ? await tx.auditEvent.findMany({ where: { entityType: "StockLot", entityId: { in: roots }, eventType: "inventory.lot_hold" }, take: 10001 }) : [];
  if (holds.length > 1e4) throw new Error("Lot hold history requires operator review");
  for (const lot of lots.values()) {
    if (lot.remainingHundredths < 0 || lot.remainingHundredths > stockHundredths(lot.quantity)) throw new Error("Lot balance does not reconcile to received units");
    const hold = holds.filter((event) => event.entityId === lot.rootReceiptId).sort((a, b) => b.after.revision - a.after.revision)[0];
    lot.onHold = Boolean(hold?.after.onHold);
    lot.holdReason = hold?.reason || null;
    lot.remainingQuantity = lot.remainingHundredths / 100;
    lot.expired = Boolean(lot.expiryDate && lot.expiryDate < today);
  }
  return { lots: [...lots.values()], events };
}
async function receiveLots(tx, movement, ingredient, lots, actorId) {
  const total = lots.reduce((sum, lot) => sum + stockHundredths(lot.quantity), 0);
  if (total > stockHundredths(movement.quantity)) throw new Error("Tracked lots exceed actual received movement quantity");
  return appendAuditEventWithClient(tx, actorId, { eventKey: `stock-lots:received:${movement.id}`, entityType: "Ingredient", entityId: ingredient.id, eventType: "inventory.lot_received", after: { movementId: movement.id, lots, untrackedQuantity: (stockHundredths(movement.quantity) - total) / 100 } });
}
async function registerReceiptLots(tx, movement, ingredient, input, actorId) {
  const lot = validateReceiptLot(input);
  if (!lot) return null;
  if (!movement.id || movement.type !== "delivery" || movement.ingredientId !== ingredient.id) throw new Error("Lot registration requires an actual goods receipt movement");
  return receiveLots(tx, movement, ingredient, [{ ...lot, lotId: `${movement.id}:0`, rootReceiptId: movement.id, quantity: stockHundredths(movement.quantity) / 100, unit: ingredient.unit }], actorId);
}
async function allocateStockLots(tx, movement, ingredient, options) {
  if (!movement.id || movement.ingredientId !== ingredient.id || Number(movement.quantity) >= 0) throw new Error("Lot allocation requires a negative stock movement");
  const eventKey = `stock-lots:allocation:${movement.id}`;
  const replay = await tx.auditEvent.findUnique({ where: { eventKey } });
  if (replay) return replay.after;
  const { lots } = await readStockLots(tx, ingredient.id, (options.now || /* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const totalTracked = lots.reduce((sum, lot) => sum + lot.remainingHundredths, 0);
  const stockBefore = Math.round(Number(ingredient.currentStock || 0) * 100);
  if (totalTracked > stockBefore && lots.length) throw new Error("Tracked lot balance exceeds physical stock; reconcile missing lot movements first");
  let remaining = stockHundredths(-Number(movement.quantity));
  const allocations = [];
  for (const lot of lots.sort((a, b) => (a.expiryDate || "9999").localeCompare(b.expiryDate || "9999") || a.lotId.localeCompare(b.lotId))) {
    if (!remaining) break;
    if (lot.unit !== ingredient.unit) throw new Error("Lot stocking unit changed; reconcile before allocation");
    const receivedAfterProduction = options.now && (!lot.receivedAt || new Date(lot.receivedAt) > options.now);
    if (options.purpose === "production" && (lot.expired || lot.onHold || receivedAfterProduction)) continue;
    const used = Math.min(remaining, lot.remainingHundredths);
    if (!used) continue;
    allocations.push({ lotId: lot.lotId, rootReceiptId: lot.rootReceiptId, lotCode: lot.lotCode, expiryDate: lot.expiryDate, quantity: used / 100, unit: lot.unit });
    remaining -= used;
  }
  const unknownAvailable = Math.max(0, stockBefore - totalTracked);
  const unavailable = lots.some((lot) => lot.remainingHundredths && (lot.expired || lot.onHold || options.now && (!lot.receivedAt || new Date(lot.receivedAt) > options.now)));
  if (options.purpose === "production" && remaining > unknownAvailable && unavailable) throw new Error("Expired, held or later-received stock cannot be allocated to this food production; record waste or resolve the hold with evidence");
  const after = { movementId: movement.id, purpose: options.purpose, allocations, untrackedQuantity: remaining / 100, allocationPolicy: "FEFO-recorded-stock", physicalBatchVerified: false };
  await appendAuditEventWithClient(tx, options.actorId, { eventKey, entityType: "Ingredient", entityId: ingredient.id, eventType: "inventory.lot_allocated", after });
  return after;
}
async function transferStockLots(tx, outMovement, inMovement, fromIngredient, toIngredient, actorId) {
  const result2 = await allocateStockLots(tx, outMovement, fromIngredient, { actorId, purpose: "transfer" });
  const lots = result2.allocations.map((allocation, index) => {
    const quantity2 = stockQuantity(allocation.quantity, fromIngredient.unit, toIngredient.unit);
    stockHundredths(quantity2);
    return { lotId: `${inMovement.id}:${index}`, rootReceiptId: allocation.rootReceiptId, lotCode: allocation.lotCode, expiryDate: allocation.expiryDate, quantity: quantity2, unit: toIngredient.unit, sourceLotId: allocation.lotId };
  });
  if (lots.length) await receiveLots(tx, inMovement, toIngredient, lots, actorId);
  return result2;
}
async function reverseStockLotAllocation(tx, originalMovementId, reversalMovement, ingredient, actorId) {
  const original = await tx.auditEvent.findUnique({ where: { eventKey: `stock-lots:allocation:${originalMovementId}` } });
  if (!original) return null;
  if (stockHundredths(reversalMovement.quantity) !== original.after.allocations.reduce((sum, row) => sum + stockHundredths(row.quantity), stockHundredths(original.after.untrackedQuantity || 0, true))) throw new Error("Reversal quantity differs from original lot allocation");
  return appendAuditEventWithClient(tx, actorId, { eventKey: `stock-lots:restored:${originalMovementId}`, entityType: "Ingredient", entityId: ingredient.id, eventType: "inventory.lot_restored", reason: reversalMovement.reason, after: { ...original.after, movementId: reversalMovement.id, originalMovementId } });
}

// features/keystone/utils/inventoryLedger.ts
async function depleteInventoryForCompletedOrder(orderId, context) {
  return context.prisma.$transaction(async (tx) => {
    const order = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { orderItems: true } });
    if (!order) throw new Error("Order not found");
    if (!["completed", "cancelled"].includes(order.status)) throw new Error("Inventory can only be reconciled for a closed order");
    let created = 0, existing = 0;
    for (const item of order.orderItems || []) {
      const prepared = Boolean(item.kitchenStartedAt || item.kitchenReadyAt || item.fulfilledAt);
      const loss = item.isVoided || order.status === "cancelled";
      if (loss && !prepared) continue;
      const historical = await tx.stockMovement.findMany({ where: { referenceType: "OrderItem", referenceId: item.id } });
      const legacy = historical.filter((m) => String(m.eventKey).startsWith("sale:") && String(m.eventKey).split(":").length === 4);
      if (legacy.length) {
        existing += legacy.length;
        continue;
      }
      const snapshot2 = await tx.auditEvent.findUnique({ where: { eventKey: `recipe-snapshot:${item.id}` } });
      if (!snapshot2) throw new Error(`Missing production recipe snapshot for ${item.id}; review legacy production before reconciling inventory`);
      const recipe = snapshot2.after;
      if (!recipe?.recipeId) continue;
      if (!Array.isArray(recipe.ingredients) || !(Number(recipe.recipeYield) > 0)) throw new Error("Invalid frozen production recipe");
      for (const row of recipe.ingredients) {
        const raw = Number(row.quantity) * Number(item.quantity) / Number(recipe.recipeYield);
        if (!row.ingredientId || !Number.isFinite(raw) || raw <= 0) throw new Error("Invalid frozen production recipe");
        const quantity2 = Math.round(raw * 100) / 100;
        if (!quantity2) throw new Error("Consumption is below stock resolution; use grams or milliliters as the stocking unit");
        const eventKey = `sale:${item.id}:${row.ingredientId}`;
        if (await tx.stockMovement.findUnique({ where: { eventKey } })) {
          existing++;
          continue;
        }
        const ingredient = await tx.ingredient.findUnique({ where: { id: row.ingredientId } });
        if (!ingredient || ingredient.unit !== row.unit) throw new Error("Frozen recipe ingredient or stocking unit changed; review before reconciling");
        const movement = await tx.stockMovement.create({ data: {
          eventKey,
          referenceType: "OrderItem",
          referenceId: item.id,
          ingredientId: row.ingredientId,
          orderId,
          type: loss ? "waste" : "sale",
          quantity: (-quantity2).toFixed(2),
          reason: `${loss ? "Prepared loss" : "Theoretical depletion"} for order ${order.orderNumber}`,
          metadata: { orderId, recipeId: recipe.recipeId, recipeVersion: recipe.recipeVersion, recipeYield: recipe.recipeYield, prepared, theoretical: true, reviewedLegacy: Boolean(recipe.reviewedLegacy) }
        } });
        await allocateStockLots(tx, movement, ingredient, { actorId: context.session?.itemId, purpose: loss ? "waste" : "production", now: item.kitchenStartedAt || item.kitchenReadyAt || item.fulfilledAt || void 0 });
        await tx.ingredient.update({ where: { id: ingredient.id }, data: { currentStock: (Number(ingredient.currentStock || 0) - quantity2).toFixed(2) } });
        created++;
      }
    }
    return { created, existing };
  }, { isolationLevel: "Serializable" });
}

// features/keystone/utils/tableOccupancy.ts
async function reconcileClosedOrderTables(orderId, context) {
  return context.prisma.$transaction(async (tx) => {
    const order = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { tables: true } });
    if (!order || !["completed", "cancelled"].includes(order.status)) return;
    for (const table of order.tables) {
      const active = await tx.restaurantOrder.count({ where: {
        tables: { some: { id: table.id } },
        status: { notIn: ["completed", "cancelled"] }
      } });
      const seated = await tx.reservation.count({ where: { assignedTableId: table.id, status: "seated" } });
      const waitingParty = await tx.waitlistEntry.count({ where: { tableId: table.id, status: "seated" } });
      if (active || seated || waitingParty) continue;
      await tx.table.updateMany({ where: { id: table.id, status: "occupied" }, data: { status: "cleaning" } });
    }
  }, { isolationLevel: "Serializable" });
}

// features/keystone/models/RestaurantOrder.ts
var RestaurantOrder = (0, import_core10.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadOrders({ session }) || permissions.canManageOrders({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["orderNumber", "orderType", "status", "tables", "server", "total"]
    }
  },
  hooks: {
    afterOperation: async ({ operation, item, originalItem, context }) => {
      const sudo = context.sudo();
      if (operation === "create" && item && item.orderType === "dine_in") {
        const orderWithTables = await sudo.query.RestaurantOrder.findOne({
          where: { id: item.id },
          query: "tables { id }"
        });
        if (orderWithTables?.tables?.length) {
          await Promise.all(orderWithTables.tables.map(
            (table) => sudo.db.Table.updateOne({ where: { id: table.id }, data: { status: "occupied" } })
          ));
        }
      }
      if (operation === "update" && item && item.orderType === "dine_in") {
        if (item.status === "completed" || item.status === "cancelled") {
          await reconcileClosedOrderTables(String(item.id), context);
        }
      }
      const previousStatus = originalItem?.status;
      const currentStatus = item?.status;
      const orderId = String(item?.id || "");
      const enteredKitchenFlow = operation === "create" ? isKitchenActiveOrderStatus(item?.status) : isKitchenActiveOrderStatus(currentStatus) && !isKitchenActiveOrderStatus(previousStatus);
      const leftKitchenFlow = operation === "update" && isKitchenActiveOrderStatus(previousStatus) && ["completed", "cancelled"].includes(currentStatus || "");
      if (orderId && (enteredKitchenFlow || leftKitchenFlow)) {
        try {
          await syncKitchenTicketsForOrder(orderId, context);
        } catch (err) {
          console.error("Kitchen ticket sync error:", err);
        }
      }
      if (operation === "update" && item?.status === "completed" && originalItem?.status !== "completed") {
        try {
          await depleteInventoryForCompletedOrder(String(item.id), context);
        } catch (err) {
          console.error("Transactional inventory depletion failed; reconciliation is required:", err);
        }
      }
    }
  },
  fields: {
    orderNumber: (0, import_fields11.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    orderType: (0, import_fields11.select)({
      type: "string",
      options: [
        { label: "Dine-in", value: "dine_in" },
        { label: "Takeout", value: "takeout" },
        { label: "Delivery", value: "delivery" }
      ],
      defaultValue: "dine_in"
    }),
    orderSource: (0, import_fields11.select)({
      type: "string",
      options: [
        { label: "Gift value issuance", value: "gift_card" },
        { label: "POS", value: "pos" },
        { label: "Online", value: "online" },
        { label: "Kiosk", value: "kiosk" },
        { label: "Phone", value: "phone" }
      ],
      defaultValue: "pos"
    }),
    status: (0, import_fields11.select)({
      type: "string",
      options: [
        { label: "Open", value: "open" },
        { label: "Sent to Kitchen", value: "sent_to_kitchen" },
        { label: "In Progress", value: "in_progress" },
        { label: "Ready", value: "ready" },
        { label: "Dispatched", value: "dispatched" },
        { label: "Served / Delivered", value: "served" },
        { label: "Completed", value: "completed" },
        { label: "Cancelled", value: "cancelled" }
      ],
      defaultValue: "open"
    }),
    guestCount: (0, import_fields11.integer)({ defaultValue: 1, validation: { min: 1 } }),
    physicalGuestCount: (0, import_fields11.virtual)({
      field: import_core10.graphql.field({ type: import_core10.graphql.Int, resolve: async (item, _args, context) => physicalGuestsForOrder(context.prisma, item) })
    }),
    specialInstructions: (0, import_fields11.text)({ ui: { displayMode: "textarea" } }),
    onHold: (0, import_fields11.checkbox)({ defaultValue: false }),
    holdReason: (0, import_fields11.text)(),
    // Order ahead: the guest's pickup/delivery time, and when the kitchen should start it.
    // A scheduled order stays held (no kitchen ticket) until fireAt.
    scheduledFor: (0, import_fields11.timestamp)({ db: { isNullable: true }, ui: { itemView: { fieldMode: "read" } } }),
    fireAt: (0, import_fields11.timestamp)({ db: { isNullable: true }, ui: { itemView: { fieldMode: "read" } } }),
    isUrgent: (0, import_fields11.checkbox)({ defaultValue: false }),
    subtotal: (0, import_fields11.integer)({ defaultValue: 0 }),
    tax: (0, import_fields11.integer)({ defaultValue: 0 }),
    tip: (0, import_fields11.integer)({ defaultValue: 0 }),
    discount: (0, import_fields11.integer)({ defaultValue: 0 }),
    total: (0, import_fields11.integer)({ defaultValue: 0 }),
    currencyCode: (0, import_fields11.text)({
      defaultValue: "USD",
      ui: { description: "ISO 4217 currency code at time of order" },
      hooks: {
        resolveInput: async ({ operation, inputData, context }) => {
          if (operation === "create" && !inputData.currencyCode) {
            const settings = await context.sudo().query.StoreSettings.findOne({
              where: { id: "1" },
              query: "currencyCode"
            });
            return settings?.currencyCode || "USD";
          }
          return inputData.currencyCode;
        }
      }
    }),
    // Customer Info
    customerName: (0, import_fields11.text)(),
    customerEmail: (0, import_fields11.text)(),
    customerPhone: (0, import_fields11.text)(),
    // Delivery Info
    deliveryAddress: (0, import_fields11.text)({ ui: { displayMode: "textarea" } }),
    deliveryAddress2: (0, import_fields11.text)(),
    deliveryCity: (0, import_fields11.text)(),
    deliveryState: (0, import_fields11.text)(),
    deliveryZip: (0, import_fields11.text)(),
    deliveryCountryCode: (0, import_fields11.text)(),
    secretKey: (0, import_fields11.text)({
      hooks: {
        resolveInput: ({ operation }) => {
          if (operation === "create") {
            return import_crypto2.default.randomBytes(32).toString("hex");
          }
          return void 0;
        }
      }
    }),
    tableSeatedAt: (0, import_fields11.timestamp)({ defaultValue: { kind: "now" } }),
    tableFreedAt: (0, import_fields11.timestamp)(),
    tableDurationMinutes: (0, import_fields11.virtual)({
      field: import_core10.graphql.field({
        type: import_core10.graphql.Int,
        resolve(item) {
          if (!item.tableSeatedAt) return null;
          const end = item.tableFreedAt ? new Date(item.tableFreedAt) : /* @__PURE__ */ new Date();
          const start = new Date(item.tableSeatedAt);
          return Math.floor((end.getTime() - start.getTime()) / 6e4);
        }
      })
    }),
    courseCompletionPercentage: (0, import_fields11.virtual)({
      field: import_core10.graphql.field({
        type: import_core10.graphql.Int,
        async resolve(item, args, context) {
          const courses = await context.sudo().query.OrderCourse.findMany({
            where: { order: { id: { equals: item.id } } },
            query: "status"
          });
          if (courses.length === 0) return 0;
          return Math.round(courses.filter((c) => c.status === "served").length / courses.length * 100);
        }
      })
    }),
    tables: (0, import_fields11.relationship)({ ref: "Table.orders", many: true }),
    customer: (0, import_fields11.relationship)({ ref: "User.restaurantOrders" }),
    server: (0, import_fields11.relationship)({ ref: "User", ui: { labelField: "name" } }),
    createdBy: (0, import_fields11.relationship)({ ref: "User", ui: { labelField: "name" } }),
    courses: (0, import_fields11.relationship)({ ref: "OrderCourse.order", many: true }),
    orderItems: (0, import_fields11.relationship)({ ref: "OrderItem.order", many: true }),
    payments: (0, import_fields11.relationship)({ ref: "Payment.order", many: true }),
    discounts: (0, import_fields11.relationship)({ ref: "Discount.orders", many: true }),
    giftCards: (0, import_fields11.relationship)({ ref: "GiftCard.order", many: true }),
    weeklyMenu: (0, import_fields11.relationship)({ ref: "WeeklyMenu.orders" }),
    ...trackingFields
  }
});

// features/keystone/models/Address.ts
var import_core11 = require("@keystone-6/core");
var import_fields12 = require("@keystone-6/core/fields");
init_access();
var Address = (0, import_core11.list)({
  access: {
    operation: {
      query: isSignedIn,
      create: isSignedIn,
      update: isSignedIn,
      delete: isSignedIn
    },
    filter: {
      query: ({ session }) => {
        if (permissions.canManagePeople({ session })) return true;
        return { user: { id: { equals: session?.itemId } } };
      },
      update: ({ session }) => {
        if (permissions.canManagePeople({ session })) return true;
        return { user: { id: { equals: session?.itemId } } };
      },
      delete: ({ session }) => {
        if (permissions.canManagePeople({ session })) return true;
        return { user: { id: { equals: session?.itemId } } };
      }
    }
  },
  fields: {
    label: (0, import_fields12.virtual)({
      field: import_core11.graphql.field({
        type: import_core11.graphql.String,
        resolve(item) {
          const parts = [];
          if (item.name) parts.push(item.name);
          if (item.address1) parts.push(item.address1);
          if (item.city) parts.push(item.city);
          return parts.join(", ");
        }
      })
    }),
    name: (0, import_fields12.text)({ validation: { isRequired: true } }),
    address1: (0, import_fields12.text)({ validation: { isRequired: true } }),
    address2: (0, import_fields12.text)(),
    city: (0, import_fields12.text)({ validation: { isRequired: true } }),
    state: (0, import_fields12.text)(),
    postalCode: (0, import_fields12.text)({ validation: { isRequired: true } }),
    countryCode: (0, import_fields12.text)({ defaultValue: "US" }),
    country: (0, import_fields12.text)(),
    phone: (0, import_fields12.text)(),
    isDefault: (0, import_fields12.checkbox)({ defaultValue: false }),
    isBilling: (0, import_fields12.checkbox)({ defaultValue: false }),
    metadata: (0, import_fields12.json)(),
    user: (0, import_fields12.relationship)({ ref: "User.addresses" }),
    ...trackingFields
  },
  ui: {
    labelField: "label",
    listView: {
      initialColumns: ["label", "user", "isDefault"]
    }
  }
});

// features/keystone/models/OrderItem.ts
var import_core12 = require("@keystone-6/core");
var import_fields13 = require("@keystone-6/core/fields");
init_access();
var OrderItem = (0, import_core12.list)({
  hooks: {
    afterOperation: async ({ operation, item, originalItem, context }) => {
      const orderId = String(
        item?.orderId || item?.order?.id || originalItem?.orderId || originalItem?.order?.id || ""
      );
      if (!orderId) return;
      const order = await context.sudo().query.RestaurantOrder.findOne({
        where: { id: orderId },
        query: "id status"
      });
      if (!order || !isKitchenActiveOrderStatus(order.status)) return;
      try {
        await syncKitchenTicketsForOrder(order.id, context);
      } catch (err) {
        console.error(`Kitchen ticket sync error after order item ${operation}:`, err);
      }
    }
  },
  access: {
    operation: {
      query: permissions.canReadOrders,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["menuItem", "quantity", "price", "order"]
    }
  },
  fields: {
    quantity: (0, import_fields13.integer)({
      defaultValue: 1,
      validation: { min: 1, isRequired: true }
    }),
    price: (0, import_fields13.integer)({
      validation: { isRequired: true },
      ui: {
        description: "Price at time of order in cents (snapshot)"
      }
    }),
    unitPrice: (0, import_fields13.virtual)({
      field: import_core12.graphql.field({
        type: import_core12.graphql.Int,
        resolve(item) {
          return item.price || 0;
        }
      })
    }),
    totalPrice: (0, import_fields13.virtual)({
      field: import_core12.graphql.field({
        type: import_core12.graphql.Int,
        resolve(item) {
          return (item.price || 0) * (item.quantity || 1);
        }
      })
    }),
    itemNameSnapshot: (0, import_fields13.text)({
      validation: { isRequired: true },
      ui: { description: "Immutable menu item name captured when ordered" }
    }),
    itemThumbnailSnapshot: (0, import_fields13.text)({
      ui: { description: "Immutable menu image URL captured when ordered" }
    }),
    kitchenStationSnapshot: (0, import_fields13.text)({
      ui: { description: "Kitchen routing station captured when ordered" }
    }),
    menuItemIdSnapshot: (0, import_fields13.text)({
      ui: { description: "Historical menu item identifier; not an authority for display" }
    }),
    originalOrderIdSnapshot: (0, import_fields13.text)({
      ui: { description: "Original check identifier retained when an item is split" }
    }),
    modifiersSnapshot: (0, import_fields13.json)({
      ui: { description: "Immutable modifier names, groups, and prices captured when ordered" }
    }),
    thumbnail: (0, import_fields13.virtual)({
      field: import_core12.graphql.field({
        type: import_core12.graphql.String,
        async resolve(item, args, context) {
          if (item.itemThumbnailSnapshot) return item.itemThumbnailSnapshot;
          const orderItem = await context.sudo().query.OrderItem.findOne({
            where: { id: String(item.id) },
            query: "itemThumbnailSnapshot menuItem { thumbnail }"
          });
          return orderItem?.itemThumbnailSnapshot || orderItem?.menuItem?.thumbnail || null;
        }
      })
    }),
    adjustmentTotal: (0, import_fields13.integer)({
      defaultValue: 0,
      validation: { min: 0 },
      ui: { description: "Append-derived comp/correction amount; original price remains unchanged" }
    }),
    isVoided: (0, import_fields13.checkbox)({ defaultValue: false }),
    voidedAt: (0, import_fields13.timestamp)(),
    voidReason: (0, import_fields13.text)({ ui: { displayMode: "textarea" } }),
    voidedBy: (0, import_fields13.relationship)({ ref: "User" }),
    approvedBy: (0, import_fields13.relationship)({ ref: "User" }),
    specialInstructions: (0, import_fields13.text)({
      ui: {
        displayMode: "textarea"
      }
    }),
    courseNumber: (0, import_fields13.integer)({
      defaultValue: 1,
      ui: {
        description: "For fine dining: 1=appetizer, 2=main, 3=dessert"
      }
    }),
    seatNumber: (0, import_fields13.integer)({
      ui: {
        description: "Seat number for split check support"
      }
    }),
    sentToKitchen: (0, import_fields13.timestamp)({
      ui: {
        description: "When this item was sent to kitchen"
      }
    }),
    kitchenStatus: (0, import_fields13.select)({
      type: "string",
      options: [
        { label: "New", value: "new" },
        { label: "In Progress", value: "in_progress" },
        { label: "Ready", value: "ready" },
        { label: "Fulfilled", value: "fulfilled" },
        { label: "Recalled", value: "recalled" },
        { label: "Voided", value: "voided" }
      ],
      defaultValue: "new",
      ui: {
        description: "Kitchen lifecycle state for this item"
      }
    }),
    firedAt: (0, import_fields13.timestamp)({
      ui: {
        description: "When this item was fired to prep station"
      }
    }),
    kitchenStartedAt: (0, import_fields13.timestamp)({
      ui: {
        description: "When prep started"
      }
    }),
    kitchenReadyAt: (0, import_fields13.timestamp)({
      ui: {
        description: "When item was marked ready"
      }
    }),
    fulfilledAt: (0, import_fields13.timestamp)({
      ui: {
        description: "When item was fulfilled/served"
      }
    }),
    recalledAt: (0, import_fields13.timestamp)({
      ui: {
        description: "When item was recalled from ready state"
      }
    }),
    // Relationships
    order: (0, import_fields13.relationship)({
      ref: "RestaurantOrder.orderItems",
      ui: {
        displayMode: "select"
      }
    }),
    course: (0, import_fields13.relationship)({
      ref: "OrderCourse.orderItems",
      ui: {
        displayMode: "select"
      }
    }),
    menuItem: (0, import_fields13.relationship)({
      ref: "MenuItem",
      ui: {
        displayMode: "select"
      }
    }),
    // Applied modifiers for this order item
    appliedModifiers: (0, import_fields13.relationship)({
      ref: "MenuItemModifier",
      many: true,
      ui: {
        displayMode: "select"
      }
    }),
    kitchenTickets: (0, import_fields13.relationship)({
      ref: "KitchenTicket.orderItems",
      many: true,
      ui: {
        displayMode: "select",
        description: "Kitchen tickets this item has appeared on"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/OrderCourse.ts
var import_core13 = require("@keystone-6/core");
var import_fields14 = require("@keystone-6/core/fields");
init_access();
var OrderCourse = (0, import_core13.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadKitchen({ session }) || permissions.canReadOrders({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["order", "courseType", "status", "fireTime"]
    }
  },
  fields: {
    courseType: (0, import_fields14.select)({
      type: "string",
      options: [
        { label: "Appetizers", value: "appetizers" },
        { label: "Mains", value: "mains" },
        { label: "Desserts", value: "desserts" },
        { label: "Drinks", value: "drinks" }
      ],
      defaultValue: "mains",
      validation: { isRequired: true }
    }),
    status: (0, import_fields14.select)({
      type: "string",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Fired", value: "fired" },
        { label: "Ready", value: "ready" },
        { label: "Served", value: "served" }
      ],
      defaultValue: "pending"
    }),
    fireTime: (0, import_fields14.timestamp)({
      ui: {
        description: "When this course was sent to the kitchen"
      }
    }),
    autoFireAt: (0, import_fields14.timestamp)({
      ui: {
        description: "Scheduled time to auto-fire this course"
      }
    }),
    onHold: (0, import_fields14.checkbox)({ defaultValue: false }),
    allItemsReady: (0, import_fields14.checkbox)({
      defaultValue: false
    }),
    courseNumber: (0, import_fields14.integer)({
      defaultValue: 1
    }),
    // Relationships
    order: (0, import_fields14.relationship)({
      ref: "RestaurantOrder.courses",
      ui: {
        displayMode: "select"
      }
    }),
    orderItems: (0, import_fields14.relationship)({
      ref: "OrderItem.course",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/KitchenMessage.ts
var import_core14 = require("@keystone-6/core");
var import_fields15 = require("@keystone-6/core/fields");
init_access();
var KitchenMessage = (0, import_core14.list)({
  access: {
    operation: {
      query: permissions.canReadKitchen,
      create: permissions.canManageKitchen,
      update: permissions.canManageKitchen,
      delete: permissions.canManageKitchen
    }
  },
  fields: {
    content: (0, import_fields15.text)({ validation: { isRequired: true } }),
    type: (0, import_fields15.select)({
      options: [
        { label: "General", value: "general" },
        { label: "Urgent", value: "urgent" },
        { label: "86 Alert", value: "86_alert" }
      ],
      defaultValue: "general"
    }),
    fromStation: (0, import_fields15.select)({
      options: [
        { label: "Kitchen", value: "kitchen" },
        { label: "FOH", value: "foh" }
      ],
      defaultValue: "foh"
    }),
    // Relationships
    order: (0, import_fields15.relationship)({ ref: "RestaurantOrder" }),
    sender: (0, import_fields15.relationship)({ ref: "User" }),
    ...trackingFields
  }
});

// features/keystone/models/Recipe.ts
var import_core15 = require("@keystone-6/core");
var import_fields16 = require("@keystone-6/core/fields");
init_access();
var Recipe = (0, import_core15.list)({
  access: {
    operation: {
      query: (args) => permissions.canReadProducts(args) || permissions.canManageProducts(args) || permissions.canReadInventory(args) || permissions.canManageInventory(args),
      create: (args) => permissions.canManageProducts(args) || permissions.canManageInventory(args),
      update: (args) => permissions.canManageProducts(args) || permissions.canManageInventory(args),
      delete: (args) => permissions.canManageProducts(args) || permissions.canManageInventory(args)
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "menuItem", "yield", "totalCost"]
    },
    labelField: "name"
  },
  fields: {
    name: (0, import_fields16.text)({ validation: { isRequired: true } }),
    menuItem: (0, import_fields16.relationship)({
      ref: "MenuItem",
      many: false
    }),
    recipeIngredients: (0, import_fields16.json)({
      ui: {
        description: "Array of { ingredientId: string, quantity: number, unit: string }"
      }
    }),
    yield: (0, import_fields16.integer)({
      defaultValue: 1,
      ui: { description: "Number of servings this recipe produces" }
    }),
    prepTime: (0, import_fields16.integer)({
      ui: { description: "Preparation time in minutes" }
    }),
    instructions: (0, import_fields16.text)({
      ui: { displayMode: "textarea" }
    }),
    totalCost: (0, import_fields16.virtual)({
      field: import_core15.graphql.field({
        type: import_core15.graphql.Float,
        async resolve(item, args, context) {
          if (!item.recipeIngredients) return 0;
          const ingredients = item.recipeIngredients;
          let total = 0;
          for (const ri of ingredients) {
            if (!ri.ingredientId) continue;
            const ingredient = await context.sudo().query.Ingredient.findOne({
              where: { id: ri.ingredientId },
              query: "costPerUnit unit"
            });
            if (ingredient?.costPerUnit) {
              total += parseFloat(ingredient.costPerUnit) * stockQuantity(ri.quantity, ri.unit, ingredient.unit || ri.unit || "each");
            }
          }
          return total;
        }
      })
    }),
    costPerServing: (0, import_fields16.virtual)({
      field: import_core15.graphql.field({
        type: import_core15.graphql.Float,
        async resolve(item, args, context) {
          if (!item.recipeIngredients) return 0;
          const ingredients = item.recipeIngredients;
          let total = 0;
          for (const ri of ingredients) {
            if (!ri.ingredientId) continue;
            const ingredient = await context.sudo().query.Ingredient.findOne({
              where: { id: ri.ingredientId },
              query: "costPerUnit unit"
            });
            if (ingredient?.costPerUnit) {
              total += parseFloat(ingredient.costPerUnit) * stockQuantity(ri.quantity, ri.unit, ingredient.unit || ri.unit || "each");
            }
          }
          return total / (item.yield || 1);
        }
      })
    }),
    foodCostPercentage: (0, import_fields16.virtual)({
      field: import_core15.graphql.field({
        type: import_core15.graphql.Float,
        async resolve(item, args, context) {
          if (!item.menuItemId) return 0;
          const menuItem = await context.sudo().query.MenuItem.findOne({
            where: { id: item.menuItemId },
            query: "price"
          });
          if (!menuItem?.price || parseFloat(menuItem.price) === 0) return 0;
          if (!item.recipeIngredients) return 0;
          const ingredients = item.recipeIngredients;
          let total = 0;
          for (const ri of ingredients) {
            if (!ri.ingredientId) continue;
            const ingredient = await context.sudo().query.Ingredient.findOne({
              where: { id: ri.ingredientId },
              query: "costPerUnit unit"
            });
            if (ingredient?.costPerUnit) {
              total += parseFloat(ingredient.costPerUnit) * stockQuantity(ri.quantity, ri.unit, ingredient.unit || ri.unit || "each");
            }
          }
          const costPerServing = total / (item.yield || 1);
          const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "currencyCode" });
          const digits = new Intl.NumberFormat("en", { style: "currency", currency: settings?.currencyCode || "USD" }).resolvedOptions().maximumFractionDigits;
          const menuPriceMajor = Number(menuItem.price) / 10 ** (digits ?? 2);
          return costPerServing / menuPriceMajor * 100;
        }
      })
    }),
    ...trackingFields
  }
});

// features/keystone/models/Reservation.ts
var import_core16 = require("@keystone-6/core");
var import_fields17 = require("@keystone-6/core/fields");
init_access();
var Reservation = (0, import_core16.list)({
  access: {
    operation: {
      query: permissions.canReadTables,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["customerName", "reservationDate", "partySize", "status", "assignedTable"]
    }
  },
  fields: {
    customerName: (0, import_fields17.text)({
      validation: { isRequired: true }
    }),
    customerPhone: (0, import_fields17.text)({
      validation: { isRequired: true }
    }),
    customerEmail: (0, import_fields17.text)(),
    reservationDate: (0, import_fields17.timestamp)({
      validation: { isRequired: true }
    }),
    partySize: (0, import_fields17.integer)({
      validation: { isRequired: true, min: 1 },
      defaultValue: 2
    }),
    duration: (0, import_fields17.integer)({
      defaultValue: 90,
      ui: {
        description: "Expected duration in minutes"
      }
    }),
    status: (0, import_fields17.select)({
      type: "string",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Confirmed", value: "confirmed" },
        { label: "Seated", value: "seated" },
        { label: "Completed", value: "completed" },
        { label: "Cancelled", value: "cancelled" },
        { label: "No-show", value: "no_show" }
      ],
      defaultValue: "pending"
    }),
    specialRequests: (0, import_fields17.text)({
      ui: {
        displayMode: "textarea"
      }
    }),
    // Relationships
    assignedTable: (0, import_fields17.relationship)({
      ref: "Table",
      ui: {
        displayMode: "select"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Payment.ts
var import_core17 = require("@keystone-6/core");
var import_fields18 = require("@keystone-6/core/fields");
init_access();
var Payment = (0, import_core17.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadPayments({ session }) || permissions.canManagePayments({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["amount", "status", "paymentMethod", "order", "createdAt"]
    }
  },
  fields: {
    idempotencyKey: (0, import_fields18.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    reservedAt: (0, import_fields18.timestamp)(),
    refundedAmount: (0, import_fields18.integer)({ defaultValue: 0, validation: { min: 0 } }),
    amount: (0, import_fields18.integer)({
      validation: { isRequired: true },
      ui: {
        description: "Payment amount in cents"
      }
    }),
    data: (0, import_fields18.json)({
      ui: {
        description: "Payment provider data (clientSecret, paymentIntentId, orderId, etc.)"
      }
    }),
    currencyCode: (0, import_fields18.text)({
      defaultValue: "USD",
      ui: { description: "ISO 4217 currency code for this payment" },
      hooks: {
        resolveInput: async ({ operation, inputData, context }) => {
          if (operation === "create" && !inputData.currencyCode) {
            const settings = await context.sudo().query.StoreSettings.findOne({
              where: { id: "1" },
              query: "currencyCode"
            });
            return settings?.currencyCode || "USD";
          }
          return inputData.currencyCode;
        }
      }
    }),
    status: (0, import_fields18.select)({
      type: "string",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Processing", value: "processing" },
        { label: "Authorized", value: "authorized" },
        { label: "Unknown", value: "unknown" },
        { label: "Succeeded", value: "succeeded" },
        { label: "Failed", value: "failed" },
        { label: "Cancelled", value: "cancelled" },
        { label: "Refunded", value: "refunded" },
        { label: "Partially Refunded", value: "partially_refunded" }
      ],
      defaultValue: "pending",
      validation: { isRequired: true }
    }),
    paymentMethod: (0, import_fields18.select)({
      type: "string",
      options: [
        { label: "Credit Card", value: "credit_card" },
        { label: "Debit Card", value: "debit_card" },
        { label: "Cash", value: "cash" },
        { label: "Gift Card", value: "gift_card" },
        { label: "PayPal", value: "paypal" },
        { label: "Apple Pay", value: "apple_pay" },
        { label: "Google Pay", value: "google_pay" }
      ],
      defaultValue: "credit_card"
    }),
    paymentProvider: (0, import_fields18.relationship)({
      ref: "PaymentProvider",
      ui: {
        displayMode: "select",
        description: "Optional provider backing this payment"
      }
    }),
    providerPaymentId: (0, import_fields18.text)({
      ui: {
        description: "Provider payment identifier (Stripe/PayPal/etc.)"
      }
    }),
    // Card details (last 4 digits for reference)
    cardLast4: (0, import_fields18.text)({
      ui: {
        description: "Last 4 digits of card"
      }
    }),
    cardBrand: (0, import_fields18.text)({
      ui: {
        description: "Card brand (visa, mastercard, etc.)"
      }
    }),
    // Tip handling
    tipAmount: (0, import_fields18.integer)({
      defaultValue: 0,
      ui: {
        description: "Tip amount included in payment in cents"
      }
    }),
    // Split payment support
    isSplitPayment: (0, import_fields18.checkbox)({
      defaultValue: false,
      ui: {
        description: "Whether this payment is part of a split bill"
      }
    }),
    splitPaymentIndex: (0, import_fields18.integer)({
      ui: {
        description: "Index of this payment in split (1, 2, 3, etc.)"
      }
    }),
    splitTotal: (0, import_fields18.integer)({
      ui: {
        description: "Total number of split payments for this order"
      }
    }),
    processedAt: (0, import_fields18.timestamp)({
      ui: {
        description: "When payment was successfully processed"
      }
    }),
    // Metadata for errors or additional info
    errorMessage: (0, import_fields18.text)({
      ui: {
        description: "Error message if payment failed"
      }
    }),
    notes: (0, import_fields18.text)({
      ui: {
        displayMode: "textarea",
        description: "Internal notes about this payment"
      }
    }),
    // Relationships
    order: (0, import_fields18.relationship)({
      ref: "RestaurantOrder.payments",
      ui: {
        displayMode: "select"
      }
    }),
    paymentCollection: (0, import_fields18.relationship)({
      ref: "PaymentCollection.payments",
      ui: {
        displayMode: "select",
        description: "Payment collection this payment belongs to"
      }
    }),
    processedBy: (0, import_fields18.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        description: "Staff member who processed payment"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/PaymentCollection.ts
var import_core18 = require("@keystone-6/core");
var import_fields19 = require("@keystone-6/core/fields");
init_access();
var PaymentCollection = (0, import_core18.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canManageOrders({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    description: (0, import_fields19.select)({
      type: "enum",
      options: [
        { label: "Default", value: "default" },
        { label: "Refund", value: "refund" }
      ],
      defaultValue: "default"
    }),
    amount: (0, import_fields19.integer)({
      validation: { isRequired: true }
    }),
    authorizedAmount: (0, import_fields19.integer)({
      defaultValue: 0
    }),
    refundedAmount: (0, import_fields19.integer)({
      defaultValue: 0
    }),
    metadata: (0, import_fields19.json)(),
    paymentSessions: (0, import_fields19.relationship)({
      ref: "PaymentSession.paymentCollection",
      many: true
    }),
    payments: (0, import_fields19.relationship)({
      ref: "Payment.paymentCollection",
      many: true
    }),
    cart: (0, import_fields19.relationship)({
      ref: "Cart.paymentCollection"
    }),
    ...trackingFields
  }
});

// features/keystone/models/PaymentSession.ts
var import_core19 = require("@keystone-6/core");
var import_fields20 = require("@keystone-6/core/fields");
init_access();
var PaymentSession = (0, import_core19.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canManageOrders({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    isSelected: (0, import_fields20.checkbox)({
      defaultValue: false
    }),
    isInitiated: (0, import_fields20.checkbox)({
      defaultValue: false
    }),
    amount: (0, import_fields20.integer)({
      validation: { isRequired: true }
    }),
    data: (0, import_fields20.json)({
      defaultValue: {}
    }),
    idempotencyKey: (0, import_fields20.text)({
      validation: { isRequired: true },
      isIndexed: "unique"
    }),
    paymentCollection: (0, import_fields20.relationship)({
      ref: "PaymentCollection.paymentSessions"
    }),
    paymentProvider: (0, import_fields20.relationship)({
      ref: "PaymentProvider.sessions",
      many: false
    }),
    paymentAuthorizedAt: (0, import_fields20.timestamp)(),
    ...trackingFields
  }
});

// features/keystone/models/Cart.ts
var import_core20 = require("@keystone-6/core");
var import_fields21 = require("@keystone-6/core/fields");
init_access();
var Cart = (0, import_core20.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canManageOrders({ session }) || permissions.canReadOrders({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    },
    filter: {
      query: ({ session }) => {
        if (!session) return false;
        if (permissions.canManageOrders({ session })) return true;
        return { user: { id: { equals: session.itemId } } };
      },
      update: ({ session }) => {
        if (!session) return false;
        if (permissions.canManageOrders({ session })) return true;
        return { user: { id: { equals: session.itemId } } };
      }
    }
  },
  fields: {
    user: (0, import_fields21.relationship)({ ref: "User.carts" }),
    items: (0, import_fields21.relationship)({ ref: "CartItem.cart", many: true }),
    orderType: (0, import_fields21.select)({
      options: [
        { label: "Pickup", value: "pickup" },
        { label: "Delivery", value: "delivery" }
      ],
      defaultValue: "pickup"
    }),
    email: (0, import_fields21.text)(),
    customerName: (0, import_fields21.text)(),
    customerPhone: (0, import_fields21.text)(),
    deliveryAddress: (0, import_fields21.text)(),
    deliveryAddress2: (0, import_fields21.text)(),
    deliveryCity: (0, import_fields21.text)(),
    deliveryState: (0, import_fields21.text)(),
    deliveryZip: (0, import_fields21.text)(),
    deliveryCountryCode: (0, import_fields21.text)(),
    paymentCollection: (0, import_fields21.relationship)({
      ref: "PaymentCollection.cart"
    }),
    tipPercent: (0, import_fields21.select)({
      options: [
        { label: "0%", value: "0" },
        { label: "15%", value: "15" },
        { label: "18%", value: "18" },
        { label: "20%", value: "20" },
        { label: "25%", value: "25" }
      ],
      defaultValue: "0"
    }),
    // Order ahead: null means "as soon as possible".
    scheduledFor: (0, import_fields21.timestamp)({ db: { isNullable: true } }),
    order: (0, import_fields21.relationship)({ ref: "RestaurantOrder" }),
    subtotal: (0, import_fields21.virtual)({
      field: import_core20.graphql.field({
        type: import_core20.graphql.Int,
        async resolve(item, args, context) {
          const cart = await context.sudo().query.Cart.findOne({
            where: { id: item.id },
            query: "items { quantity menuItem { price } modifiers { priceAdjustment } }"
          });
          if (!cart?.items) return 0;
          return cart.items.reduce((total, cartItem) => {
            const modifiersTotal = cartItem.modifiers?.reduce((sum, mod) => sum + (mod.priceAdjustment || 0), 0) || 0;
            return total + ((cartItem.menuItem?.price || 0) + modifiersTotal) * cartItem.quantity;
          }, 0);
        }
      })
    }),
    ...trackingFields
  }
});

// features/keystone/models/CartItem.ts
var import_core21 = require("@keystone-6/core");
var import_fields22 = require("@keystone-6/core/fields");
init_access();
var CartItem = (0, import_core21.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canManageCart({ session }) || permissions.canReadCart({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    cart: (0, import_fields22.relationship)({ ref: "Cart.items" }),
    menuItem: (0, import_fields22.relationship)({ ref: "MenuItem" }),
    quantity: (0, import_fields22.integer)({ defaultValue: 1, validation: { min: 1 } }),
    modifiers: (0, import_fields22.relationship)({ ref: "MenuItemModifier", many: true }),
    specialInstructions: (0, import_fields22.text)(),
    thumbnail: (0, import_fields22.virtual)({
      field: import_core21.graphql.field({
        type: import_core21.graphql.String,
        async resolve(item, args, context) {
          const sudoContext = context.sudo();
          const cartItem = await sudoContext.query.CartItem.findOne({
            where: { id: String(item.id) },
            query: `
              menuItem {
                thumbnail
              }
            `
          });
          return cartItem?.menuItem?.thumbnail || null;
        }
      })
    }),
    ...trackingFields
  }
});

// features/keystone/models/PaymentProvider.ts
var import_core22 = require("@keystone-6/core");
var import_fields23 = require("@keystone-6/core/fields");
init_access();
var canConfigureProvider = (args) => isSignedIn(args) && permissions.canManagePayments(args);
var PaymentProvider = (0, import_core22.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadPayments({ session }) || permissions.canManagePayments({ session }),
      create: canConfigureProvider,
      update: canConfigureProvider,
      delete: canConfigureProvider
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "code", "isInstalled"]
    }
  },
  fields: {
    name: (0, import_fields23.text)({
      validation: { isRequired: true }
    }),
    code: (0, import_fields23.text)({
      isIndexed: "unique",
      validation: {
        isRequired: true,
        match: {
          regex: /^pp_[a-zA-Z0-9-_]+$/,
          explanation: 'Payment provider code must start with "pp_" followed by alphanumeric characters, hyphens or underscores'
        }
      }
    }),
    isInstalled: (0, import_fields23.checkbox)({
      defaultValue: true
    }),
    credentials: (0, import_fields23.json)({
      access: { read: () => false, create: canConfigureProvider, update: canConfigureProvider },
      defaultValue: {}
    }),
    metadata: (0, import_fields23.json)({
      defaultValue: {}
    }),
    createPaymentFunction: (0, import_fields23.text)({
      validation: { isRequired: true },
      ui: {
        description: "Name of the adapter function to create payments"
      }
    }),
    capturePaymentFunction: (0, import_fields23.text)({
      validation: { isRequired: true },
      ui: {
        description: "Name of the adapter function to capture payments"
      }
    }),
    refundPaymentFunction: (0, import_fields23.text)({
      validation: { isRequired: true },
      ui: {
        description: "Name of the adapter function to refund payments"
      }
    }),
    getPaymentStatusFunction: (0, import_fields23.text)({
      validation: { isRequired: true },
      ui: {
        description: "Name of the adapter function to check payment status"
      }
    }),
    generatePaymentLinkFunction: (0, import_fields23.text)({
      validation: { isRequired: true },
      ui: {
        description: "Name of the adapter function to generate payment dashboard links"
      }
    }),
    handleWebhookFunction: (0, import_fields23.text)({
      validation: { isRequired: true },
      ui: {
        description: "Name of the adapter function to handle provider webhooks"
      }
    }),
    sessions: (0, import_fields23.relationship)({
      ref: "PaymentSession.paymentProvider",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/ApiKey.ts
var import_fields24 = require("@keystone-6/core/fields");
var import_core23 = require("@keystone-6/core");
init_access();
init_apiKeyPolicy();
var ApiKey = (0, import_core23.list)({
  access: {
    operation: {
      query: isSignedIn,
      create: isSignedIn,
      update: isSignedIn,
      delete: isSignedIn
    },
    filter: {
      query: ({ session }) => ({ user: { id: { equals: session?.itemId } } }),
      update: ({ session }) => ({ user: { id: { equals: session?.itemId } } }),
      delete: ({ session }) => ({ user: { id: { equals: session?.itemId } } })
    }
  },
  hooks: {
    validate: async ({ operation, resolvedData, item, context, addValidationError }) => {
      if (operation === "delete") return;
      const current = item;
      const scopes = resolvedData.scopes ?? current?.scopes;
      if (!validApiKeyScopes(scopes, context.session?.data?.role)) addValidationError("Scopes must be known capabilities currently granted to the key owner");
      if (current?.status === "revoked" && resolvedData.status && resolvedData.status !== "revoked") addValidationError("Revoked keys cannot be reactivated");
      const ips = resolvedData.restrictedToIPs;
      if (ips != null && (!Array.isArray(ips) || ips.some((ip) => !normalizeIp(ip)))) addValidationError("IP restrictions must contain valid IP addresses");
    },
    resolveInput: ({ operation, inputData, resolvedData, context }) => {
      const result2 = { ...resolvedData };
      if (operation === "create") result2.user = context.session?.itemId ? { connect: { id: context.session.itemId } } : void 0;
      if (typeof inputData.tokenSecret === "string") {
        if (!/^of_[A-Za-z0-9_-]{32,128}$/.test(inputData.tokenSecret)) throw new Error("API token must be an of_ token with at least 32 random characters");
        result2.tokenPreview = `${inputData.tokenSecret.slice(0, 12)}...`;
      }
      return result2;
    }
  },
  fields: {
    name: (0, import_fields24.text)({
      validation: { isRequired: true },
      ui: {
        description: "A descriptive name for this API key (e.g. 'POS Integration')"
      }
    }),
    tokenSecret: (0, import_fields24.password)({
      access: { read: () => false },
      validation: { isRequired: true },
      ui: {
        createView: { fieldMode: "hidden" },
        itemView: { fieldMode: "hidden" },
        listView: { fieldMode: "hidden" },
        description: "Secure API key token (hashed and never displayed)"
      }
    }),
    tokenPreview: (0, import_fields24.text)({
      access: { update: () => false },
      ui: {
        createView: { fieldMode: "hidden" },
        itemView: { fieldMode: "read" },
        listView: { fieldMode: "read" },
        description: "Preview of the API key (actual key is hidden)"
      }
    }),
    scopes: (0, import_fields24.json)({
      defaultValue: [],
      ui: {
        description: "Array of scopes for this API key"
      }
    }),
    status: (0, import_fields24.select)({
      type: "enum",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
        { label: "Revoked", value: "revoked" }
      ],
      defaultValue: "active",
      ui: {
        description: "Current status of this API key"
      }
    }),
    expiresAt: (0, import_fields24.timestamp)({
      ui: {
        description: "When this API key expires (optional - leave blank for no expiration)"
      }
    }),
    lastUsedAt: (0, import_fields24.timestamp)({
      access: { create: () => false, update: () => false },
      ui: {
        createView: { fieldMode: "hidden" },
        itemView: { fieldMode: "read" },
        description: "Last time this API key was used"
      }
    }),
    usageCount: (0, import_fields24.json)({
      access: { create: () => false, update: () => false },
      defaultValue: { total: 0, daily: {} },
      ui: {
        createView: { fieldMode: "hidden" },
        itemView: { fieldMode: "read" },
        description: "Usage statistics for this API key"
      }
    }),
    restrictedToIPs: (0, import_fields24.json)({
      defaultValue: [],
      ui: {
        description: "Optional: Restrict this key to specific IP addresses (array of IPs)"
      }
    }),
    ...trackingFields,
    user: (0, import_fields24.relationship)({
      access: { create: () => false, update: () => false },
      ref: "User.apiKeys",
      ui: {
        createView: { fieldMode: "hidden" },
        itemView: { fieldMode: "read" }
      }
    })
  },
  ui: {
    labelField: "name",
    listView: {
      initialColumns: ["name", "tokenPreview", "scopes", "status", "lastUsedAt"]
    },
    description: "Secure API keys for programmatic access"
  }
});

// features/keystone/models/Discount.ts
var import_core24 = require("@keystone-6/core");
var import_fields25 = require("@keystone-6/core/fields");
init_access();
var Discount = (0, import_core24.list)({
  access: {
    operation: {
      query: permissions.canReadDiscounts,
      create: permissions.canManageDiscounts,
      update: permissions.canManageDiscounts,
      delete: permissions.canManageDiscounts
    }
  },
  ui: {
    listView: {
      initialColumns: ["code", "isDisabled", "usageCount", "startsAt"]
    }
  },
  hooks: {
    validateInput: ({ resolvedData, item, addValidationError }) => {
      const pick = (key) => resolvedData[key] !== void 0 ? resolvedData[key] : item?.[key];
      const startsAt = pick("startsAt"), endsAt = pick("endsAt");
      if (startsAt && endsAt && new Date(endsAt).getTime() <= new Date(startsAt).getTime()) {
        addValidationError("A discount has to end after it starts.");
      }
      const usageLimit = pick("usageLimit"), usageCount = pick("usageCount") ?? 0;
      if (usageLimit !== null && usageLimit !== void 0 && usageLimit < 1) addValidationError("A usage limit has to be at least 1. Leave it empty for no limit.");
      if (usageCount < 0) addValidationError("Times used can't be negative.");
      if (usageLimit !== null && usageLimit !== void 0 && usageLimit >= 1 && usageCount > usageLimit) {
        addValidationError(`This code has already been used ${usageCount} times, so its limit can't be lower than that.`);
      }
    }
  },
  fields: {
    code: (0, import_fields25.text)({
      validation: { isRequired: true },
      isIndexed: "unique"
    }),
    isDynamic: (0, import_fields25.checkbox)(),
    isDisabled: (0, import_fields25.checkbox)(),
    stackable: (0, import_fields25.checkbox)({
      defaultValue: false
    }),
    startsAt: (0, import_fields25.timestamp)({
      defaultValue: { kind: "now" },
      validation: { isRequired: true }
    }),
    endsAt: (0, import_fields25.timestamp)(),
    metadata: (0, import_fields25.json)(),
    usageLimit: (0, import_fields25.integer)(),
    usageCount: (0, import_fields25.integer)({
      defaultValue: 0,
      validation: { isRequired: true }
    }),
    validDuration: (0, import_fields25.text)(),
    ...trackingFields,
    discountRule: (0, import_fields25.relationship)({
      ref: "DiscountRule.discounts"
    }),
    orders: (0, import_fields25.relationship)({
      ref: "RestaurantOrder.discounts",
      many: true
    })
  }
});

// features/keystone/models/DiscountRule.ts
var import_core25 = require("@keystone-6/core");
var import_fields26 = require("@keystone-6/core/fields");
init_access();
var DiscountRule = (0, import_core25.list)({
  access: {
    operation: {
      query: permissions.canReadDiscounts,
      create: permissions.canManageDiscounts,
      update: permissions.canManageDiscounts,
      delete: permissions.canManageDiscounts
    }
  },
  ui: {
    listView: {
      initialColumns: ["description", "type", "value"]
    }
  },
  hooks: {
    validateInput: ({ resolvedData, item, addValidationError }) => {
      const type = resolvedData.type !== void 0 ? resolvedData.type : item?.type;
      const value = resolvedData.value !== void 0 ? resolvedData.value : item?.value;
      if (typeof value === "number" && value < 0) addValidationError("A discount can't take off a negative amount.");
      if (type === "percentage" && typeof value === "number" && value > 100) addValidationError("A percentage discount can be at most 100%.");
    }
  },
  fields: {
    description: (0, import_fields26.text)(),
    type: (0, import_fields26.select)({
      type: "enum",
      options: [
        { label: "Fixed", value: "fixed" },
        { label: "Percentage", value: "percentage" },
        { label: "Free Item", value: "free_item" }
      ],
      validation: { isRequired: true }
    }),
    value: (0, import_fields26.integer)({
      validation: { isRequired: true }
    }),
    allocation: (0, import_fields26.select)({
      type: "enum",
      options: [
        { label: "Total", value: "total" },
        { label: "Item", value: "item" }
      ]
    }),
    metadata: (0, import_fields26.json)(),
    discounts: (0, import_fields26.relationship)({
      ref: "Discount.discountRule",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/GiftCard.ts
var import_core26 = require("@keystone-6/core");
var import_fields27 = require("@keystone-6/core/fields");
init_access();
var GiftCard = (0, import_core26.list)({
  access: {
    operation: {
      query: permissions.canReadGiftCards,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["code", "value", "balance", "isDisabled"]
    }
  },
  fields: {
    code: (0, import_fields27.text)({
      validation: { isRequired: true },
      isIndexed: "unique"
    }),
    value: (0, import_fields27.integer)({
      validation: { isRequired: true }
    }),
    balance: (0, import_fields27.integer)({
      validation: { isRequired: true }
    }),
    isDisabled: (0, import_fields27.checkbox)(),
    endsAt: (0, import_fields27.timestamp)(),
    metadata: (0, import_fields27.json)(),
    ...trackingFields,
    order: (0, import_fields27.relationship)({
      ref: "RestaurantOrder.giftCards"
    }),
    giftCardTransactions: (0, import_fields27.relationship)({
      ref: "GiftCardTransaction.giftCard",
      many: true
    })
  }
});

// features/keystone/models/GiftCardTransaction.ts
var import_core27 = require("@keystone-6/core");
var import_fields28 = require("@keystone-6/core/fields");
init_access();
var GiftCardTransaction = (0, import_core27.list)({
  access: {
    operation: {
      query: permissions.canReadGiftCards,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["giftCard", "amount", "createdAt", "order"]
    }
  },
  fields: {
    idempotencyKey: (0, import_fields28.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    type: (0, import_fields28.select)({
      type: "string",
      options: [
        { label: "Issue", value: "issue" },
        { label: "Redeem", value: "redeem" },
        { label: "Refund", value: "refund" },
        { label: "Adjustment", value: "adjustment" }
      ],
      validation: { isRequired: true }
    }),
    balanceAfter: (0, import_fields28.integer)({ validation: { isRequired: true } }),
    amount: (0, import_fields28.integer)({
      validation: { isRequired: true }
    }),
    ...trackingFields,
    giftCard: (0, import_fields28.relationship)({
      ref: "GiftCard.giftCardTransactions"
    }),
    order: (0, import_fields28.relationship)({
      ref: "RestaurantOrder"
    })
  }
});

// features/keystone/models/KitchenStation.ts
var import_core28 = require("@keystone-6/core");
var import_fields29 = require("@keystone-6/core/fields");
init_access();
var KitchenStation = (0, import_core28.list)({
  access: {
    operation: {
      query: permissions.canReadKitchen,
      create: permissions.canManageKitchen,
      update: permissions.canManageKitchen,
      delete: permissions.canManageKitchen
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "displayOrder", "isActive"]
    }
  },
  fields: {
    name: (0, import_fields29.text)({
      validation: { isRequired: true },
      ui: {
        description: "Station name (e.g., Grill, Fryer, Salad, Expo)"
      }
    }),
    displayOrder: (0, import_fields29.integer)({
      defaultValue: 0,
      ui: {
        description: "Order in which stations are displayed (lower numbers first)"
      }
    }),
    isActive: (0, import_fields29.checkbox)({
      defaultValue: true,
      ui: {
        description: "Whether this station is currently active"
      }
    }),
    // Relationships
    assignedStaff: (0, import_fields29.relationship)({
      ref: "User",
      many: true,
      ui: {
        displayMode: "cards",
        cardFields: ["name", "email"],
        inlineConnect: true,
        description: "Staff members assigned to this station"
      }
    }),
    tickets: (0, import_fields29.relationship)({
      ref: "KitchenTicket.station",
      many: true
    }),
    prepStations: (0, import_fields29.relationship)({
      ref: "PrepStation.station",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/PrepStation.ts
var import_core29 = require("@keystone-6/core");
var import_fields30 = require("@keystone-6/core/fields");
init_access();
var PrepStation = (0, import_core29.list)({
  access: {
    operation: {
      query: permissions.canReadKitchen,
      create: permissions.canManageKitchen,
      update: permissions.canManageKitchen,
      delete: permissions.canManageKitchen
    }
  },
  ui: {
    listView: {
      initialColumns: ["menuItem", "station", "preparationTime"]
    },
    labelField: "id"
  },
  fields: {
    menuItem: (0, import_fields30.relationship)({
      ref: "MenuItem",
      ui: {
        displayMode: "select",
        description: "Menu item to be prepared at this station"
      }
    }),
    station: (0, import_fields30.relationship)({
      ref: "KitchenStation.prepStations",
      ui: {
        displayMode: "select",
        description: "Kitchen station for preparation"
      }
    }),
    preparationTime: (0, import_fields30.integer)({
      defaultValue: 15,
      ui: {
        description: "Expected preparation time in minutes"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/KitchenTicket.ts
var import_core30 = require("@keystone-6/core");
var import_fields31 = require("@keystone-6/core/fields");
init_access();
var KitchenTicket = (0, import_core30.list)({
  access: {
    operation: {
      query: permissions.canReadKitchen,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["order", "station", "status", "priority", "firedAt"]
    }
  },
  fields: {
    status: (0, import_fields31.select)({
      type: "string",
      options: [
        { label: "New", value: "new" },
        { label: "In Progress", value: "in_progress" },
        { label: "Ready", value: "ready" },
        { label: "Served", value: "served" },
        { label: "Cancelled", value: "cancelled" }
      ],
      defaultValue: "new",
      validation: { isRequired: true }
    }),
    priority: (0, import_fields31.integer)({
      defaultValue: 0,
      ui: {
        description: "Priority level (higher numbers = higher priority)"
      }
    }),
    ticketType: (0, import_fields31.select)({
      type: "string",
      options: [
        { label: "Prep", value: "prep" },
        { label: "Expediter", value: "expediter" }
      ],
      defaultValue: "prep",
      ui: {
        description: "Whether this ticket is shown in prep or expediter context"
      }
    }),
    items: (0, import_fields31.json)({
      ui: {
        description: "Order items for this ticket (JSON array)"
      }
    }),
    firedAt: (0, import_fields31.timestamp)({
      defaultValue: { kind: "now" },
      ui: {
        description: "When the ticket was sent to the kitchen"
      }
    }),
    startedAt: (0, import_fields31.timestamp)({
      ui: {
        description: "When kitchen staff started working on this ticket"
      }
    }),
    completedAt: (0, import_fields31.timestamp)({
      ui: {
        description: "When all items were completed"
      }
    }),
    servedAt: (0, import_fields31.timestamp)({
      ui: {
        description: "When the items were served to the customer"
      }
    }),
    recalledAt: (0, import_fields31.timestamp)({
      ui: {
        description: "When the ticket was recalled back into preparation"
      }
    }),
    // Relationships
    order: (0, import_fields31.relationship)({
      ref: "RestaurantOrder",
      ui: {
        displayMode: "select",
        description: "Restaurant order this ticket belongs to"
      }
    }),
    station: (0, import_fields31.relationship)({
      ref: "KitchenStation.tickets",
      ui: {
        displayMode: "select",
        description: "Kitchen station assigned to this ticket"
      }
    }),
    orderItems: (0, import_fields31.relationship)({
      ref: "OrderItem.kitchenTickets",
      many: true,
      ui: {
        displayMode: "select",
        description: "Normalized order items included in this ticket"
      }
    }),
    preparedBy: (0, import_fields31.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        description: "Staff member who prepared this ticket"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Vendor.ts
var import_core31 = require("@keystone-6/core");
var import_fields32 = require("@keystone-6/core/fields");
init_access();
var Vendor = (0, import_core31.list)({
  access: {
    operation: {
      query: permissions.canReadVendors,
      create: permissions.canManageVendors,
      update: permissions.canManageVendors,
      delete: permissions.canManageVendors
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "contact", "email", "phone"]
    }
  },
  fields: {
    name: (0, import_fields32.text)({
      validation: { isRequired: true },
      ui: {
        description: "Vendor company name"
      }
    }),
    contact: (0, import_fields32.text)({
      ui: {
        description: "Primary contact person"
      }
    }),
    email: (0, import_fields32.text)({
      validation: {
        match: {
          regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          explanation: "Please enter a valid email address"
        }
      },
      ui: {
        description: "Vendor email address"
      }
    }),
    phone: (0, import_fields32.text)({
      ui: {
        description: "Vendor phone number"
      }
    }),
    paymentTerms: (0, import_fields32.text)({
      ui: {
        description: "Payment terms (e.g., Net 30, COD)"
      }
    }),
    leadTime: (0, import_fields32.integer)({
      ui: {
        description: "Lead time in days for orders"
      }
    }),
    // Relationships
    ingredients: (0, import_fields32.relationship)({
      ref: "Ingredient.vendor",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/InventoryLocation.ts
var import_core32 = require("@keystone-6/core");
var import_fields33 = require("@keystone-6/core/fields");
init_access();
var InventoryLocation = (0, import_core32.list)({
  access: {
    operation: {
      query: permissions.canReadInventory,
      create: permissions.canManageInventory,
      update: permissions.canManageInventory,
      delete: permissions.canManageInventory
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "isActive"]
    }
  },
  fields: {
    name: (0, import_fields33.text)({
      validation: { isRequired: true },
      ui: {
        description: "Storage location name (e.g., Walk-in, Freezer, Dry Storage)"
      }
    }),
    description: (0, import_fields33.text)({
      ui: {
        displayMode: "textarea",
        description: "Description of the storage location"
      }
    }),
    isActive: (0, import_fields33.checkbox)({
      defaultValue: true,
      ui: {
        description: "Whether this location is currently in use"
      }
    }),
    // Relationships
    ingredients: (0, import_fields33.relationship)({
      ref: "Ingredient.location",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/Ingredient.ts
var import_core33 = require("@keystone-6/core");
var import_fields34 = require("@keystone-6/core/fields");
init_access();
var Ingredient = (0, import_core33.list)({
  access: {
    operation: {
      query: permissions.canReadInventory,
      create: permissions.canManageInventory,
      update: permissions.canManageInventory,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["name", "category", "currentStock", "unit", "parLevel"]
    }
  },
  fields: {
    name: (0, import_fields34.text)({
      validation: { isRequired: true },
      ui: {
        description: "Ingredient name"
      }
    }),
    unit: (0, import_fields34.select)({
      access: { update: () => false },
      type: "string",
      options: [
        { label: "Gram", value: "g" },
        { label: "Milliliter", value: "ml" },
        { label: "Kilogram", value: "kg" },
        { label: "Pound", value: "lb" },
        { label: "Ounce", value: "oz" },
        { label: "Liter", value: "liter" },
        { label: "Gallon", value: "gallon" },
        { label: "Each", value: "each" },
        { label: "Case", value: "case" },
        { label: "Box", value: "box" }
      ],
      defaultValue: "lb",
      validation: { isRequired: true },
      ui: {
        description: "Stocking unit is immutable after creation. Create a correctly denominated stock record and use controlled transfers for conversion."
      }
    }),
    category: (0, import_fields34.select)({
      type: "string",
      options: [
        { label: "Produce", value: "produce" },
        { label: "Meat", value: "meat" },
        { label: "Dairy", value: "dairy" },
        { label: "Dry Goods", value: "dry_goods" },
        { label: "Beverages", value: "beverages" },
        { label: "Spices", value: "spices" },
        { label: "Seafood", value: "seafood" },
        { label: "Other", value: "other" }
      ],
      ui: {
        description: "Ingredient category"
      }
    }),
    currentStock: (0, import_fields34.decimal)({
      access: { create: () => false, update: () => false },
      precision: 10,
      scale: 2,
      defaultValue: "0.00",
      validation: { isRequired: true },
      ui: {
        description: "Current stock quantity"
      }
    }),
    parLevel: (0, import_fields34.decimal)({
      precision: 10,
      scale: 2,
      ui: {
        description: "Ideal stock level to maintain"
      }
    }),
    reorderPoint: (0, import_fields34.decimal)({
      precision: 10,
      scale: 2,
      ui: {
        description: "Stock level at which to reorder"
      }
    }),
    reorderQuantity: (0, import_fields34.decimal)({
      precision: 10,
      scale: 2,
      ui: {
        description: "Quantity to order when restocking"
      }
    }),
    costPerUnit: (0, import_fields34.decimal)({
      precision: 10,
      scale: 2,
      ui: {
        description: "Cost per unit in dollars"
      }
    }),
    expirationDate: (0, import_fields34.timestamp)({
      ui: {
        description: "Expiration date for perishable items"
      }
    }),
    sku: (0, import_fields34.text)({
      ui: {
        description: "SKU or product code"
      }
    }),
    // Relationships
    vendor: (0, import_fields34.relationship)({
      ref: "Vendor.ingredients",
      ui: {
        displayMode: "select",
        description: "Primary vendor for this ingredient"
      }
    }),
    location: (0, import_fields34.relationship)({
      ref: "InventoryLocation.ingredients",
      ui: {
        displayMode: "select",
        description: "Storage location"
      }
    }),
    stockMovements: (0, import_fields34.relationship)({
      access: { create: () => false, update: () => false },
      ref: "StockMovement.ingredient",
      many: true
    }),
    ...trackingFields
  }
});

// features/keystone/models/StockMovement.ts
var import_core34 = require("@keystone-6/core");
var import_fields35 = require("@keystone-6/core/fields");
init_access();
var StockMovement = (0, import_core34.list)({
  access: {
    operation: {
      query: permissions.canReadInventory,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["ingredient", "type", "quantity", "createdAt", "createdBy"]
    }
  },
  fields: {
    eventKey: (0, import_fields35.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    referenceType: (0, import_fields35.text)(),
    referenceId: (0, import_fields35.text)({ isIndexed: true }),
    metadata: (0, import_fields35.json)(),
    type: (0, import_fields35.select)({
      type: "string",
      options: [
        { label: "Sale", value: "sale" },
        { label: "Waste", value: "waste" },
        { label: "Spoilage", value: "spoilage" },
        { label: "Theft", value: "theft" },
        { label: "Adjustment", value: "adjustment" },
        { label: "Delivery", value: "delivery" },
        { label: "Return", value: "return" }
      ],
      validation: { isRequired: true },
      ui: {
        description: "Type of stock movement"
      }
    }),
    quantity: (0, import_fields35.decimal)({
      precision: 10,
      scale: 2,
      validation: { isRequired: true },
      ui: {
        description: "Quantity moved (positive for additions, negative for reductions)"
      }
    }),
    reason: (0, import_fields35.text)({
      ui: {
        displayMode: "textarea",
        description: "Reason for the stock movement"
      }
    }),
    // Relationships
    ingredient: (0, import_fields35.relationship)({
      ref: "Ingredient.stockMovements",
      ui: {
        displayMode: "select",
        description: "Ingredient this movement affects"
      }
    }),
    createdBy: (0, import_fields35.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        description: "Staff member who recorded this movement"
      }
    }),
    order: (0, import_fields35.relationship)({
      ref: "RestaurantOrder",
      ui: {
        displayMode: "select",
        description: "Related order (for sale movements)"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/StoreSettings.ts
var import_core35 = require("@keystone-6/core");
var import_fields36 = require("@keystone-6/core/fields");
init_access();

// features/platform/store-settings/lib/icon-registry.ts
var LOGO_ICONS = [
  {
    id: "3portals",
    name: "3Portals",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill-rule="evenodd"><path d="m34.5868 8.40061-9.6868-2.59556c-.6687-.17919-1.2108.23679-1.2108.92911v10.02854c0 .6923.5421 1.3988 1.2108 1.578l9.6868 2.5955c.6687.1792 1.2109-.2368 1.2109-.9291v-10.02848c0-.69232-.5422-1.39882-1.2109-1.57801zm-9.6868-6.35625c-2.6749-.71674-4.8434.94718-4.8434 3.71647v10.02847c0 2.7693 2.1685 5.5953 4.8434 6.312l9.6868 2.5956c2.6749.7168 4.8434-.9472 4.8434-3.7165v-10.0284c0-2.76934-2.1685-5.59533-4.8434-6.31207z" fill="#8098f9"/><path d="m26.9812 16.5707-12.1085-3.2444c-.6687-.1792-1.2109.2368-1.2109.9291v12.5356c0 .6923.5422 1.3988 1.2109 1.578l12.1085 3.2445c.6687.1792 1.2108-.2368 1.2108-.9291v-12.5356c0-.6924-.5421-1.3989-1.2108-1.5781zm-12.1085-7.0051c-2.6749-.71674-4.8434.9472-4.8434 3.7165v12.5356c0 2.7693 2.1685 5.5953 4.8434 6.312l12.1085 3.2445c2.6749.7167 4.8433-.9472 4.8433-3.7165v-12.5356c0-2.7693-2.1684-5.5953-4.8433-6.312z" fill="#6172f3"/><path d="m19.3736 24.7409-14.53021-3.8934c-.66873-.1792-1.21085.2368-1.21085.9291v15.0428c0 .6923.54212 1.3988 1.21085 1.578l14.53021 3.8933c.6687.1792 1.2108-.2368 1.2108-.9291v-15.0427c0-.6923-.5421-1.3988-1.2108-1.578zm-14.53021-7.6541c-2.67493-.7167-4.84339.9472-4.84339 3.7165v15.0427c0 2.7693 2.16846 5.5953 4.84339 6.3121l14.53021 3.8933c2.6749.7168 4.8433-.9472 4.8433-3.7164v-15.0428c0-2.7693-2.1684-5.5953-4.8433-6.312z" fill="#444ce7"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill="#fff" fill-rule="evenodd"><path d="m34.5868 8.40061-9.6868-2.59556c-.6687-.17919-1.2108.23679-1.2108.92911v10.02854c0 .6923.5421 1.3988 1.2108 1.578l9.6868 2.5955c.6687.1792 1.2109-.2368 1.2109-.9291v-10.02848c0-.69232-.5422-1.39882-1.2109-1.57801zm-9.6868-6.35625c-2.6749-.71674-4.8434.94718-4.8434 3.71647v10.02847c0 2.7693 2.1685 5.5953 4.8434 6.312l9.6868 2.5956c2.6749.7168 4.8434-.9472 4.8434-3.7165v-10.0284c0-2.76934-2.1685-5.59533-4.8434-6.31207z" opacity=".5"/><path d="m26.9812 16.5707-12.1085-3.2444c-.6687-.1792-1.2109.2368-1.2109.9291v12.5356c0 .6923.5422 1.3988 1.2109 1.578l12.1085 3.2445c.6687.1792 1.2108-.2368 1.2108-.9291v-12.5356c0-.6924-.5421-1.3989-1.2108-1.5781zm-12.1085-7.0051c-2.6749-.71674-4.8434.9472-4.8434 3.7165v12.5356c0 2.7693 2.1685 5.5953 4.8434 6.312l12.1085 3.2445c2.6749.7167 4.8433-.9472 4.8433-3.7165v-12.5356c0-2.7693-2.1684-5.5953-4.8433-6.312z" opacity=".7"/><path d="m19.3736 24.7409-14.53021-3.8934c-.66873-.1792-1.21085.2368-1.21085.9291v15.0428c0 .6923.54212 1.3988 1.21085 1.578l14.53021 3.8933c.6687.1792 1.2108-.2368 1.2108-.9291v-15.0427c0-.6923-.5421-1.3988-1.2108-1.578zm-14.53021-7.6541c-2.67493-.7167-4.84339.9472-4.84339 3.7165v15.0427c0 2.7693 2.16846 5.5953 4.84339 6.3121l14.53021 3.8933c2.6749.7168 4.8433-.9472 4.8433-3.7164v-15.0428c0-2.7693-2.1684-5.5953-4.8433-6.312z"/></g></svg>`
  },
  {
    id: "45-degrees",
    name: "45 Degrees",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 24 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 15.8981h17.3455l-17.061314 17.0613 2.756374 2.7564 17.06134-17.0613v17.3455h.1104l3.7877-3.7877v-15.9638l-4.2485-4.2485h-15.96596l-3.78553995 3.7855z" fill="#155eef"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 24 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 15.8981h17.3455l-17.061314 17.0613 2.756374 2.7564 17.06134-17.0613v17.3455h.1104l3.7877-3.7877v-15.9638l-4.2485-4.2485h-15.96596l-3.78553995 3.7855z" fill="#155eef"/></svg>`
  },
  {
    id: "acme-corp",
    name: "Acme Corp",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m0 24c15.2548 0 24-8.7452 24-24 0 15.2548 8.7452 24 24 24-15.2548 0-24 8.7452-24 24 0-15.2548-8.7452-24-24-24z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m0 24c15.2548 0 24-8.7452 24-24 0 15.2548 8.7452 24 24 24-15.2548 0-24 8.7452-24 24 0-15.2548-8.7452-24-24-24z" fill="#155eef" fill-rule="evenodd"/></svg>`
  },
  {
    id: "alphawave",
    name: "AlphaWave",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 47 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m24.9706 7.03309c-3.1242-3.1242-8.1896-3.1242-11.3137 0l-11.31375 11.31371c-3.124199 3.1242-3.124199 8.1895 0 11.3137l11.31375 11.3137c3.1241 3.1242 8.1895 3.1242 11.3137 0l5.3982-5.3983c-4.4939-1.7337-7.682-6.0944-7.682-11.1997 0-5.3087 3.4472-9.8123 8.2254-11.3943-.0935-.0982-.1884-.1955-.2848-.292z" fill="#155eef"/><path d="m30.3691 35.5798c1.3398.5168 2.7955.8001 4.3174.8001 6.6274 0 12-5.3726 12-12s-5.3726-12-12-12c-1.3185 0-2.5873.2126-3.774.6055 5.9623 6.2681 5.8675 16.1836-.2846 22.3356z" fill="#155eef" opacity=".7"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 47 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m24.9706 7.03309c-3.1242-3.1242-8.1896-3.1242-11.3137 0l-11.31375 11.31371c-3.124199 3.1242-3.124199 8.1895 0 11.3137l11.31375 11.3137c3.1241 3.1242 8.1895 3.1242 11.3137 0l5.3982-5.3983c-4.4939-1.7337-7.682-6.0944-7.682-11.1997 0-5.3087 3.4472-9.8123 8.2254-11.3943-.0935-.0982-.1884-.1955-.2848-.292z" fill="#155eef"/><path d="m30.3691 35.5798c1.3398.5168 2.7955.8001 4.3174.8001 6.6274 0 12-5.3726 12-12s-5.3726-12-12-12c-1.3185 0-2.5873.2126-3.774.6055 5.9623 6.2681 5.8675 16.1836-.2846 22.3356z" fill="#155eef" opacity=".7"/></svg>`
  },
  {
    id: "alt-shift",
    name: "Alt+Shift",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m23.4538 34.7189c-3.1818-1.1818-6.4544-1.3636-9.4544-.5455-2.0909.5455-4.09082 1.6364-5.90897 3l-1.27273 1.0909-.36362.3636.81816.7273c.09091 0 .09092.0909.18183.1818.18181.1818.36364.2727.63636.4545l.54542.3636.54545-.4545c.09091-.0909.27273-.2727.45454-.3636 1.63636-1.3636 3.45446-2.2727 5.36356-2.7272 2.4545-.6364 5.0908-.5455 7.7271.4545 2.1818.8182 6.6363 1.8181 11.9998-.4545l.1818-.091.2728-.2727c0-.0909.0909-.0909.1818-.1818.4545-.5454.9091-1.0909 1.2727-1.7272l1.8181-2.8182-2.909 1.6363c-4.2727 2.3636-8.1817 2.8182-12.0907 1.3637z"/><path d="m10.9998 24.9011c2.4545-.6363 5.0908-.5454 7.7272.4546 2.909 1.0909 10.3634 2.6363 18.7269-4.909l1.8182-1.8182-.1819-.4545c-.0909-.3636-.2727-.8182-.4545-1.2727l-.4545-1.2727-.9091.909c-.0909.1819-.2727.2728-.4546.4546-3.9999 4.0908-10.1816 8.2726-17.2724 5.7272-3.1817-1.1818-6.4544-1.3637-9.4544-.5455-2.909.8182-5.45442 2.3636-7.81801 4.5454v-.0909l-1.363614 1.4545c0 .0909-.090891.0909-.181798.1818l-.27274.2727.090913.3637c.090908.4545.272717.909.363625 1.3636l.545454 1.4545.90907-1.1818c.09091-.1818.27272-.2727.36363-.4545 1.90905-1.7273 4.54538-4.1818 8.27257-5.1818z"/><path d="m2.1818 23.2646c2.09088-2.1818 4.45445-3.5454 6.99987-4.2727 2.45453-.6363 5.09083-.5454 7.72713.4546 8.1817 2.9999 15.2725-1.9091 18.3633-4.5454l1.1818-1.1818.4546-.3636-.3637-.5455c-.2727-.2727-.4545-.6363-.7272-1l-.5455-.7272-.6363.6363c-.0909.0909-.2727.2727-.3637.3637-3.8181 3.6363-9.7271 7.3635-16.4542 4.8181-3.1818-1.1818-6.4544-1.3637-9.4544-.5455-1.90906.5455-3.72721 1.4545-5.54536 2.6363l-1.909065 1.5455c-.181815.1818-.272722.2727-.454537.4545l-.181799.1818v.2727c-.090907.6364-.090918 1.2727-.1818259 1.8182l-.0909131 2.2727 1.54544-1.6364c.18181-.1818.36364-.4545.63636-.6363z"/><path d="m26.0908 40.9007c-.2727-.0909-.4545-.1819-.7272-.2728-3.1818-1.1818-6.4545-1.3636-9.4545-.5454-.6363.1818-1.2726.3636-1.909.6364l-2.1818.9999-.5454.2728 1.8181.6363c.5455.1818 1.0909.3637 1.6364.5455l.2727.0909.2727-.0909c.2727-.0909.5455-.2728.8182-.2728.1818 0 .3636-.0909.5454-.1818 2.1818-.5454 4.5454-.5454 7.0908.2727.2727.091.4546.1819.7273.2728l.4545.1818.2727-.0909c.6364-.1818 1.3636-.3636 1.9091-.6364l2.5454-.909-2.6363-.6364c-.2727-.0909-.6364-.1818-.9091-.2727z"/><path d="m40 22.0829-1.3636 1.3636c-.1818.1818-.3636.3636-.5454.5454-3.7272 3.5454-9.7271 7.3635-16.4543 4.8181-3.1818-1.1818-6.4544-1.3636-9.4544-.5454-2.81811.8182-5.36354 2.2727-7.63623 4.4545l-1.18179 1.2727-.36362.4545.36362.5454c.27273.3637.45455.6364.63637 1l.54542.8182.63636-.8182c.09091-.0909.27272-.2727.36363-.3636 2.18178-2.3636 4.54534-3.8181 7.27264-4.5454 2.4545-.6364 5.0908-.5454 7.7271.4545 2.2727.8182 4.6363 1.0909 6.9999.8182 4.1817-.4545 8.3635-2.8181 11.4543-5.4544.1819-.1818.3636-.2727.5455-.4546l.2727-.2727v-.2727c0-.5455.0909-1.1818.0909-1.7273z"/><path d="m5.45373 13.7196c.54545-.2728 1.18182-.4546 1.72726-.6364 2.45451-.6364 5.09081-.5455 7.72711.4545 1.7273.6364 3.4545.9091 5.3636.9091 3.8181 0 7.6362-1.3636 11.1816-3.9999l1.8181-1.45455-.8181-.63636c-.2727-.27273-.6364-.54544-1-.72725l-.5455-.36363-.4545.36363c-.1818.09091-.2727.27272-.4545.36362-4.8181 3.63634-9.6362 4.63634-14.1816 2.90904-3.2727-1.18178-6.54535-1.45451-9.81802-.4545-.27272.0909-.54544.1818-.90907.2727l-.1818.0909-.27274.2727c0 .0909-.09089.0909-.1818.1818-.36363.5455-.81818 1-1.18181 1.5455l-1.72724 2.6363 2.81814-1.4545c.45453 0 .81815-.1818 1.09087-.2727z"/><path d="m12.9089 7.53769.2727.09091c1.1818.45454 3 .90907 5.2726.90907 2.3636 0 4.6363-.54545 6.909-1.45452l2.8181-1.36361-1.909-.63634c-.5454-.18182-1.0909-.36363-1.7273-.45454h-.2727l-.2727.09089c-.2727.0909-.5455.27274-.8182.36365-2.7272.99998-5.4544 1.1818-8.0907.45454-.2728-.09091-.5455-.18183-.8182-.27274l-.2727-.09091-.2728.09091c-.5454.18181-1.0908.36364-1.6363.63636l-2.09087.90908 2.18177.63633c.1818-.0909.4546.00001.7273.09092z"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m23.4538 34.7189c-3.1818-1.1818-6.4544-1.3636-9.4544-.5455-2.0909.5455-4.09082 1.6364-5.90897 3l-1.27273 1.0909-.36362.3636.81816.7273c.09091 0 .09092.0909.18183.1818.18181.1818.36364.2727.63636.4545l.54542.3636.54545-.4545c.09091-.0909.27273-.2727.45454-.3636 1.63636-1.3636 3.45446-2.2727 5.36356-2.7272 2.4545-.6364 5.0908-.5455 7.7271.4545 2.1818.8182 6.6363 1.8181 11.9998-.4545l.1818-.091.2728-.2727c0-.0909.0909-.0909.1818-.1818.4545-.5454.9091-1.0909 1.2727-1.7272l1.8181-2.8182-2.909 1.6363c-4.2727 2.3636-8.1817 2.8182-12.0907 1.3637z"/><path d="m10.9998 24.9011c2.4545-.6363 5.0908-.5454 7.7272.4546 2.909 1.0909 10.3634 2.6363 18.7269-4.909l1.8182-1.8182-.1819-.4545c-.0909-.3636-.2727-.8182-.4545-1.2727l-.4545-1.2727-.9091.909c-.0909.1819-.2727.2728-.4546.4546-3.9999 4.0908-10.1816 8.2726-17.2724 5.7272-3.1817-1.1818-6.4544-1.3637-9.4544-.5455-2.909.8182-5.45442 2.3636-7.81801 4.5454v-.0909l-1.363614 1.4545c0 .0909-.090891.0909-.181798.1818l-.27274.2727.090913.3637c.090908.4545.272717.909.363625 1.3636l.545454 1.4545.90907-1.1818c.09091-.1818.27272-.2727.36363-.4545 1.90905-1.7273 4.54538-4.1818 8.27257-5.1818z"/><path d="m2.1818 23.2646c2.09088-2.1818 4.45445-3.5454 6.99987-4.2727 2.45453-.6363 5.09083-.5454 7.72713.4546 8.1817 2.9999 15.2725-1.9091 18.3633-4.5454l1.1818-1.1818.4546-.3636-.3637-.5455c-.2727-.2727-.4545-.6363-.7272-1l-.5455-.7272-.6363.6363c-.0909.0909-.2727.2727-.3637.3637-3.8181 3.6363-9.7271 7.3635-16.4542 4.8181-3.1818-1.1818-6.4544-1.3637-9.4544-.5455-1.90906.5455-3.72721 1.4545-5.54536 2.6363l-1.909065 1.5455c-.181815.1818-.272722.2727-.454537.4545l-.181799.1818v.2727c-.090907.6364-.090918 1.2727-.1818259 1.8182l-.0909131 2.2727 1.54544-1.6364c.18181-.1818.36364-.4545.63636-.6363z"/><path d="m26.0908 40.9007c-.2727-.0909-.4545-.1819-.7272-.2728-3.1818-1.1818-6.4545-1.3636-9.4545-.5454-.6363.1818-1.2726.3636-1.909.6364l-2.1818.9999-.5454.2728 1.8181.6363c.5455.1818 1.0909.3637 1.6364.5455l.2727.0909.2727-.0909c.2727-.0909.5455-.2728.8182-.2728.1818 0 .3636-.0909.5454-.1818 2.1818-.5454 4.5454-.5454 7.0908.2727.2727.091.4546.1819.7273.2728l.4545.1818.2727-.0909c.6364-.1818 1.3636-.3636 1.9091-.6364l2.5454-.909-2.6363-.6364c-.2727-.0909-.6364-.1818-.9091-.2727z"/><path d="m40 22.0829-1.3636 1.3636c-.1818.1818-.3636.3636-.5454.5454-3.7272 3.5454-9.7271 7.3635-16.4543 4.8181-3.1818-1.1818-6.4544-1.3636-9.4544-.5454-2.81811.8182-5.36354 2.2727-7.63623 4.4545l-1.18179 1.2727-.36362.4545.36362.5454c.27273.3637.45455.6364.63637 1l.54542.8182.63636-.8182c.09091-.0909.27272-.2727.36363-.3636 2.18178-2.3636 4.54534-3.8181 7.27264-4.5454 2.4545-.6364 5.0908-.5454 7.7271.4545 2.2727.8182 4.6363 1.0909 6.9999.8182 4.1817-.4545 8.3635-2.8181 11.4543-5.4544.1819-.1818.3636-.2727.5455-.4546l.2727-.2727v-.2727c0-.5455.0909-1.1818.0909-1.7273z"/><path d="m5.45373 13.7196c.54545-.2728 1.18182-.4546 1.72726-.6364 2.45451-.6364 5.09081-.5455 7.72711.4545 1.7273.6364 3.4545.9091 5.3636.9091 3.8181 0 7.6362-1.3636 11.1816-3.9999l1.8181-1.45455-.8181-.63636c-.2728-.27273-.6364-.54544-1-.72725l-.5455-.36363-.4545.36363c-.1818.09091-.2727.27272-.4545.36362-4.8181 3.63634-9.6362 4.63634-14.1816 2.90904-3.2727-1.18178-6.54535-1.45451-9.81802-.4545-.27272.0909-.54544.1818-.90907.2727l-.1818.0909-.27274.2727c0 .0909-.09089.0909-.1818.1818-.36363.5455-.81818 1-1.18181 1.5455l-1.72724 2.6363 2.81814-1.4545c.45453 0 .81815-.1818 1.09087-.2727z"/><path d="m12.9089 7.53769.2727.09091c1.1818.45454 3 .90907 5.2726.90907 2.3636 0 4.6363-.54545 6.909-1.45452l2.8181-1.36361-1.909-.63634c-.5454-.18182-1.0909-.36363-1.7273-.45454h-.2727l-.2727.09089c-.2727.0909-.5455.27274-.8182.36365-2.7272.99998-5.4544 1.1818-8.0907.45454-.2728-.09091-.5455-.18183-.8182-.27274l-.2727-.09091-.2728.09091c-.5454.18181-1.0908.36364-1.6363.63636l-2.09087.90908 2.18177.63633c.1818-.0909.4546.00001.7273.09092z"/></g></svg>`
  },
  {
    id: "biosynthesis",
    name: "Biosynthesis",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill-rule="evenodd"><path d="m4.29111 28.6025c.90712.9019.9071 2.3641-.00003 3.266l-.04646.0462c-.90713.9019-2.37788.9018-3.284994-.0001-.9071177-.9019-.9071038-2.3641.000031-3.266l.046453-.0462c.90714-.9019 2.37788-.9018 3.285.0001z" fill="#a4bcfd"/><path d="m15.2112 29.298c.9055.9035.9028 2.3658-.006 3.266l-6.43424 6.3741c-.90876.9002-2.3795.8976-3.28499-.0059-.90548-.9035-.90282-2.3658.00594-3.266l6.43429-6.3741c.9088-.9002 2.3795-.8976 3.285.0059z" fill="#6172f3"/><path d="m23.9431 40.2706c.7116-1.0613 2.1538-1.348 3.2212-.6405l.1394.0923c1.0674.7075 1.3558 2.1414.6442 3.2026-.7116 1.0613-2.1538 1.3481-3.2212.6406l-.1394-.0924c-1.0674-.7075-1.3558-2.1414-.6442-3.2026z" fill="#a4bcfd"/><path d="m39.2728 28.4638c.9072.9019.9072 2.3641 0 3.266l-3.159 3.1408c-.9072.9019-2.3779.9019-3.285 0s-.9071-2.3641 0-3.266l3.1591-3.1408c.9071-.9019 2.3778-.9019 3.2849 0z" fill="#6172f3"/><g fill="#444ce7"><path d="m39.3197 16.8473c.9071.9019.9071 2.3642 0 3.266l-23.3446 23.2098c-.9071.9019-2.3779.9019-3.285 0s-.9071-2.3641 0-3.266l23.3446-23.2098c.9071-.9019 2.3778-.9019 3.285 0z"/><path d="m34.905 9.71133c.9072.90187.9072 2.36417 0 3.26607l-13.426 13.3485c-.9071.9019-2.3779.9019-3.285 0s-.9071-2.3642 0-3.2661l13.4261-13.34847c.9071-.90189 2.3778-.90189 3.2849 0z"/><path d="m27.8187 5.18362c.9077.90128.9087 2.36353.0022 3.26603l-17.2588 17.18215c-.90647.9025-2.37721.9035-3.28495.0022-.90773-.9013-.90872-2.3635-.00221-3.266l17.25876-17.18218c.9065-.9025 2.3772-.90348 3.285-.0022z"/></g><path d="m10.7276 10.6841c.9056.9035.9031 2.3657-.0056 3.266l-6.75949 6.6974c-.90869.9003-2.37943.8978-3.28499-.0056-.905563-.9035-.903032-2.3657.005654-3.2661l6.759476-6.6973c.90868-.90034 2.37942-.89783 3.28495.0056z" fill="#6172f3"/><path d="m14.8678 4.00024c1.2828 0 2.3228 1.03397 2.3228 2.30944v.23094c0 1.27546-1.04 2.30943-2.3228 2.30943-1.2829 0-2.3229-1.03397-2.3229-2.30943v-.23094c0-1.27547 1.04-2.30944 2.3229-2.30944z" fill="#a4bcfd"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill="#fff" fill-rule="evenodd"><path d="m4.29111 28.6025c.90712.9019.9071 2.3641-.00003 3.266l-.04646.0462c-.90713.9019-2.37788.9018-3.284994-.0001-.9071177-.9019-.9071038-2.3641.000031-3.266l.046453-.0462c.90714-.9019 2.37788-.9018 3.285.0001z" opacity=".5"/><path d="m15.2112 29.298c.9055.9035.9028 2.3658-.006 3.266l-6.43424 6.3741c-.90876.9002-2.3795.8976-3.28499-.0059-.90548-.9035-.90282-2.3658.00594-3.266l6.43429-6.3741c.9088-.9002 2.3795-.8976 3.285.0059z" opacity=".7"/><path d="m23.9431 40.2706c.7116-1.0613 2.1538-1.348 3.2212-.6405l.1394.0923c1.0674.7075 1.3558 2.1414.6442 3.2026-.7116 1.0613-2.1538 1.3481-3.2212.6406l-.1394-.0924c-1.0674-.7075-1.3558-2.1414-.6442-3.2026z" opacity=".5"/><path d="m39.2728 28.4638c.9072.9019.9072 2.3641 0 3.266l-3.159 3.1408c-.9072.9019-2.3779.9019-3.285 0s-.9071-2.3641 0-3.266l3.1591-3.1408c.9071-.9019 2.3778-.9019 3.2849 0z" opacity=".7"/><path d="m39.3197 16.8473c.9071.9019.9071 2.3642 0 3.266l-23.3446 23.2098c-.9071.9019-2.3779.9019-3.285 0s-.9071-2.3641 0-3.266l23.3446-23.2098c.9071-.9019 2.3778-.9019 3.285 0z"/><path d="m34.905 9.71133c.9072.90187.9072 2.36417 0 3.26607l-13.426 13.3485c-.9071.9019-2.3779.9019-3.285 0s-.9071-2.3642 0-3.2661l13.4261-13.34847c.9071-.90189 2.3778-.90189 3.2849 0z"/><path d="m27.8187 5.18362c.9077.90128.9087 2.36353.0022 3.26603l-17.2588 17.18215c-.90647.9025-2.37721.9035-3.28495.0022-.90773-.9013-.90872-2.3635-.00221-3.266l17.25876-17.18218c.9065-.9025 2.3772-.90348 3.285-.0022z"/><path d="m10.7276 10.6841c.9056.9035.9031 2.3657-.0056 3.266l-6.75949 6.6974c-.90869.9003-2.37943.8978-3.28499-.0056-.905563-.9035-.903032-2.3657.005654-3.2661l6.759476-6.6973c.90868-.90034 2.37942-.89783 3.28495.0056z" opacity=".7"/><path d="m14.8678 4.00024c1.2828 0 2.3228 1.03397 2.3228 2.30944v.23094c0 1.27546-1.04 2.30943-2.3228 2.30943-1.2829 0-2.3229-1.03397-2.3229-2.30943v-.23094c0-1.27547 1.04-2.30944 2.3229-2.30944z" opacity=".5"/></g></svg>`
  },
  {
    id: "boltshift",
    name: "Boltshift",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m20 44c11.0457 0 20-8.9543 20-20s-8.9543-20-20-20c-11.04572 0-20 8.9543-20 20s8.95428 20 20 20zm6.2393-30.6832c.3037-1.0787-.7432-1.7167-1.6993-1.0355l-13.3469 9.5083c-1.0369.7387-.8738 2.2104.245 2.2104h3.5146v-.0272h6.8498l-5.5813 1.9693-2.4605 8.7411c-.3037 1.0788.7431 1.7167 1.6993 1.0355l13.3469-9.5082c1.0369-.7387.8737-2.2105-.245-2.2105h-5.3298z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m20 44c11.0457 0 20-8.9543 20-20s-8.9543-20-20-20c-11.04572 0-20 8.9543-20 20s8.95428 20 20 20zm6.2393-30.6832c.3037-1.0787-.7432-1.7167-1.6993-1.0355l-13.3469 9.5083c-1.0369.7387-.8738 2.2104.245 2.2104h3.5146v-.0272h6.8498l-5.5813 1.9693-2.4605 8.7411c-.3037 1.0788.7431 1.7167 1.6993 1.0355l13.3469-9.5082c1.0369-.7387.8737-2.2105-.245-2.2105h-5.3298z" fill="#fff" fill-rule="evenodd"/></svg>`
  },
  {
    id: "buildingblocks",
    name: "BuildingBlocks",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 37 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m12.8841 4.30945-6.8842 3.97574 6.8891 3.97661 6.8862-3.97575zm8.8919 7.44025-6.887 3.9762-.0007 7.9532 6.8877-3.9771zm2 11.4164-6.8879 3.9772 6.8889 3.9765 6.8871-3.9763zm8.8879 7.4416-6.8868 3.9761v7.9522l6.8868-3.9761zm-10.8868 11.9287v-7.9525l-6.8891-3.9766v7.9525zm-10.8888-18.8569-6.8883-3.9775v-7.9526l6.889 3.9765zm-.0003 4.6187-9.38814-5.4209c-.928127-.5359-1.49986-1.5262-1.49986-2.598v-11.99368c0-.71444.381106-1.37463.999789-1.73193l10.383811-5.996798c.9281-.5359626 2.0716-.5361538 2.9998-.000505l10.3922 5.996973c.619.3572 1.0004 1.01758 1.0004 1.73226v11.41638l9.888 5.7096c.6188.3573.9999 1.0175.9999 1.732v11.9937c0 1.0718-.5718 2.0621-1.5 2.598l-10.3868 5.9969c-.6187.3572-1.381.3572-1.9998.0001l-10.3891-5.9969c-.9283-.5358-1.5002-1.5263-1.5002-2.5982z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 37 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m12.8841 4.30945-6.8842 3.97574 6.8891 3.97661 6.8862-3.97575zm8.8919 7.44025-6.887 3.9762-.0007 7.9532 6.8877-3.9771zm2 11.4164-6.8879 3.9772 6.8889 3.9765 6.8871-3.9763zm8.8879 7.4416-6.8868 3.9761v7.9522l6.8868-3.9761zm-10.8868 11.9287v-7.9525l-6.8891-3.9766v7.9525zm-10.8888-18.8569-6.8883-3.9775v-7.9526l6.889 3.9765zm-.0003 4.6187-9.38814-5.4209c-.928127-.5359-1.49986-1.5262-1.49986-2.598v-11.99368c0-.71444.381106-1.37463.999789-1.73193l10.383811-5.996798c.9281-.5359626 2.0716-.5361538 2.9998-.000505l10.3922 5.996973c.619.3572 1.0004 1.01758 1.0004 1.73226v11.41638l9.888 5.7096c.6188.3573.9999 1.0175.9999 1.732v11.9937c0 1.0718-.5718 2.0621-1.5 2.598l-10.3868 5.9969c-.6187.3572-1.381.3572-1.9998.0001l-10.3891-5.9969c-.9283-.5358-1.5002-1.5263-1.5002-2.5982z" fill="#155eef" fill-rule="evenodd"/></svg>`
  },
  {
    id: "calescence",
    name: "Calescence",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 36 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill="#1570ef" fill-rule="evenodd"><path d="m35.3721 14v8.0492h-9.9698v-2.2927z"/><path d="m35.3699 14.0001-9.9698 5.7565-7.3513-4.2436v-11.513z" opacity=".9"/><path d="m18.0512 4v11.513l-7.349 4.2436-9.969778-5.7565z" opacity=".8"/><path d="m10.7002 19.7565v8.4868l-9.969731 5.756v-19.9993z" opacity=".7"/><path d="m18.0492 32.4871v11.5129l-17.318731-10.0006 9.969731-5.756z" opacity=".6"/><path d="m35.3699 33.9994-17.3211 10.0006v-11.5129l7.3513-4.2437z" opacity=".5"/><path d="m35.3721 25.9507v8.0487l-9.9698-5.756v-2.2927z" opacity=".4"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 36 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill="#fff" fill-rule="evenodd"><path d="m35.3721 14v8.0492h-9.9698v-2.2927z"/><path d="m35.3699 14.0001-9.9698 5.7565-7.3513-4.2436v-11.513z" opacity=".9"/><path d="m18.0512 4v11.513l-7.349 4.2436-9.969778-5.7565z" opacity=".8"/><path d="m10.7002 19.7565v8.4868l-9.969731 5.756v-19.9993z" opacity=".7"/><path d="m18.0492 32.4871v11.5129l-17.318731-10.0006 9.969731-5.756z" opacity=".6"/><path d="m35.3699 33.9994-17.3211 10.0006v-11.5129l7.3513-4.2437z" opacity=".5"/><path d="m35.3721 25.9507v8.0487l-9.9698-5.756v-2.2927z" opacity=".4"/></g></svg>`
  },
  {
    id: "capsule",
    name: "Capsule",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><circle cx="14" cy="18" fill="#1570ef" r="14"/><circle cx="26" cy="30" fill="#53b1fd" r="14"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><circle cx="14" cy="18" opacity=".7" r="14"/><circle cx="26" cy="30" opacity=".7" r="14"/></g></svg>`
  },
  {
    id: "constellation",
    name: "Constellation",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m16 8 5.0912 10.9088 10.9088 5.0912-10.9088 5.0912-5.0912 10.9088-5.0912-10.9088-10.9088-5.0912 10.9088-5.0912z"/><path d="m20.0469 31.3286 6.3539-1.0932 3.6 9.7646 3.6-9.7646 10.2565 1.7646-6.6564-8 6.6564-8-10.2565 1.7646-3.6-9.7646-3.6 9.7646-6.3539-1.0932 1.0442 2.2374 10.9088 5.0912-10.9088 5.0912z" opacity=".5"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m16 8 5.0912 10.9088 10.9088 5.0912-10.9088 5.0912-5.0912 10.9088-5.0912-10.9088-10.9088-5.0912 10.9088-5.0912z"/><path d="m20.0469 31.3286 6.3539-1.0932 3.6 9.7646 3.6-9.7646 10.2565 1.7646-6.6564-8 6.6564-8-10.2565 1.7646-3.6-9.7646-3.6 9.7646-6.3539-1.0932 1.0442 2.2374 10.9088 5.0912-10.9088 5.0912z" opacity=".5"/></g></svg>`
  },
  {
    id: "codecraft",
    name: "Codecraft",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 9c0-2.76142 2.23858-5 5-5h10c2.7614 0 5 2.23858 5 5v9.8192c.0002.06.0003.1203.0003.1808 0 2.7575 2.2322 4.9936 4.9881 5h.0116 10c2.7614 0 5 2.2386 5 5v10c0 2.7614-2.2386 5-5 5h-10c-2.7614 0-5-2.2386-5-5v-10c0-.0139.0001-.0277.0002-.0416-.0224-2.7422-2.2523-4.9584-4.9999-4.9584-.0129 0-.0258 0-.0387 0h-9.9616c-2.76142 0-5-2.2386-5-5z" fill="#155eef"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 9c0-2.76142 2.23858-5 5-5h10c2.7614 0 5 2.23858 5 5v9.8192c.0002.06.0003.1203.0003.1808 0 2.7575 2.2322 4.9936 4.9881 5h.0116 10c2.7614 0 5 2.2386 5 5v10c0 2.7614-2.2386 5-5 5h-10c-2.7614 0-5-2.2386-5-5v-10c0-.0139.0001-.0277.0002-.0416-.0224-2.7422-2.2523-4.9584-4.9999-4.9584-.0129 0-.0258 0-.0387 0h-9.9616c-2.76142 0-5-2.2386-5-5z" fill="#155eef"/></svg>`
  },
  {
    id: "command-r",
    name: "Command+R",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 32 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m18.6667 30.6667c7.3638 0 13.3333-5.9696 13.3333-13.3334 0-7.36376-5.9695-13.3333-13.3333-13.3333h-18.6667v26.6667z" fill="#155eef"/><path d="m0 4 32 40h-21.3333l-10.6667-13.3333z" fill="#2e90fa"/><path d="m21.1488 30.436c-.8042.1515-1.6339.2307-2.4821.2307h-18.6667v-26.6667z" fill="#53b1fd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 32 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m18.6667 30.6667c7.3638 0 13.3333-5.9696 13.3333-13.3334 0-7.36376-5.9695-13.3333-13.3333-13.3333h-18.6667v26.6667z" opacity=".7"/><path d="m0 4 32 40h-21.3333l-10.6667-13.3333z" opacity=".7"/><path d="m21.1488 30.436c-.8042.1515-1.6339.2307-2.4821.2307h-18.6667v-26.6667z" opacity=".7"/></g></svg>`
  },
  {
    id: "contrast-ai",
    name: "ContrastAI",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m20 4c11.0457 0 20 8.9543 20 20s-8.9543 20-20 20-20-8.9543-20-20 8.9543-20 20-20zm15 20c0 8.2843-6.7157 15-15 15v-30c8.2843 0 15 6.7157 15 15z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m20 4c11.0457 0 20 8.9543 20 20s-8.9543 20-20 20-20-8.9543-20-20 8.9543-20 20-20zm15 20c0 8.2843-6.7157 15-15 15v-30c8.2843 0 15 6.7157 15 15z" fill="#fff" fill-rule="evenodd"/></svg>`
  },
  {
    id: "convergence",
    name: "Convergence",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 42 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m22.1017 20.8596 9.8995-9.8994-2.1213-2.12137-7.3389 7.33887v-13.1777h-3v13.1777l-7.3388-7.33887-2.1213 2.12137 9.8995 9.8994 1.0606 1.0607zm2.1207 2.1214 9.8995-9.8995 2.1213 2.1213-7.3388 7.3388h13.0956v3h-13.0956l7.3388 7.3389-2.1213 2.1213-9.8995-9.8995-1.0607-1.0607zm-16.26224 12.0208 9.89944-9.8995 1.0607-1.0607-1.0607-1.0606-9.89944-9.8995-2.12133 2.1213 7.33887 7.3388h-13.17574688v3h13.17574688l-7.33887 7.3389zm12.02024-7.7782-9.8995 9.8995 2.1213 2.1213 7.3388-7.3388v13.0944h3v-13.0944l7.3389 7.3388 2.1213-2.1213-9.8995-9.8995-1.0607-1.0607z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 42 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m22.1017 20.8596 9.8995-9.8994-2.1213-2.12137-7.3389 7.33887v-13.1777h-3v13.1777l-7.3388-7.33887-2.1213 2.12137 9.8995 9.8994 1.0606 1.0607zm2.1207 2.1214 9.8995-9.8995 2.1213 2.1213-7.3388 7.3388h13.0956v3h-13.0956l7.3388 7.3389-2.1213 2.1213-9.8995-9.8995-1.0607-1.0607zm-16.26224 12.0208 9.89944-9.8995 1.0607-1.0607-1.0607-1.0606-9.89944-9.8995-2.12133 2.1213 7.33887 7.3388h-13.17574688v3h13.17574688l-7.33887 7.3389zm12.02024-7.7782-9.8995 9.8995 2.1213 2.1213 7.3388-7.3388v13.0944h3v-13.0944l7.3389 7.3388 2.1213-2.1213-9.8995-9.8995-1.0607-1.0607z" fill="#155eef" fill-rule="evenodd"/></svg>`
  },
  {
    id: "core-os",
    name: "CoreOS",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 42 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m15.2286 4.99951c-3.2154 0-6.18655 1.71539-7.79425 4.5l-5.7735 9.99999c-1.6076941 2.7846-1.607697 6.2154 0 9l5.7735 10c1.6077 2.7846 4.57885 4.5 7.79425 4.5h11.547c3.2154 0 6.1865-1.7154 7.7942-4.5l5.7735-10c1.6077-2.7846 1.6077-6.2154 0-9l-5.7735-9.99999c-1.6077-2.78461-4.5788-4.5-7.7942-4.5zm11.547 5.99999h-7.2169c-1.1547 0-1.8762 1.2499-1.298 2.2494 1.784 3.0838 3.5722 6.1653 5.3536 9.2506.5359.9282.5359 2.0718 0 3-1.7814 3.0854-3.5696 6.1668-5.3536 9.2506-.5782.9995.1433 2.2494 1.298 2.2494h7.2169c1.0718 0 2.0622-.5718 2.5981-1.5l5.7735-10c.5359-.9282.5359-2.0718 0-3l-5.7735-10c-.5359-.9282-1.5263-1.5-2.5981-1.5z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 42 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m15.2286 4.99951c-3.2154 0-6.18655 1.71539-7.79425 4.5l-5.7735 9.99999c-1.6076941 2.7846-1.607697 6.2154 0 9l5.7735 10c1.6077 2.7846 4.57885 4.5 7.79425 4.5h11.547c3.2154 0 6.1865-1.7154 7.7942-4.5l5.7735-10c1.6077-2.7846 1.6077-6.2154 0-9l-5.7735-9.99999c-1.6077-2.78461-4.5788-4.5-7.7942-4.5zm11.547 5.99999h-7.2169c-1.1547 0-1.8762 1.2499-1.298 2.2494 1.784 3.0838 3.5722 6.1653 5.3536 9.2506.5359.9282.5359 2.0718 0 3-1.7814 3.0854-3.5696 6.1668-5.3536 9.2506-.5782.9995.1433 2.2494 1.298 2.2494h7.2169c1.0718 0 2.0622-.5718 2.5981-1.5l5.7735-10c.5359-.9282.5359-2.0718 0-3l-5.7735-10c-.5359-.9282-1.5263-1.5-2.5981-1.5z" fill="#155eef" fill-rule="evenodd"/></svg>`
  },
  {
    id: "cubekit",
    name: "Cubekit",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 14.5264v18.9473l17.8947-12.2437v-18.94741z" fill="#155eef" opacity=".5"/><path d="m0 33.4737v-18.9474l17.8947 12.2438v18.9474z" fill="#1570ef" opacity=".5"/><path d="m40 14.5263v18.9474l-17.8947-12.2438v-18.94737z" fill="#155eef" opacity=".5"/><path d="m40 33.4737v-18.9474l-17.8947 12.2438v18.9474z" fill="#1570ef" opacity=".5"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m0 14.5264v18.9473l17.8947-12.2437v-18.94741z" opacity=".5"/><path d="m0 33.4737v-18.9474l17.8947 12.2438v18.9474z" opacity=".5"/><path d="m40 14.5263v18.9474l-17.8947-12.2438v-18.94737z" opacity=".5"/><path d="m40 33.4737v-18.9474l-17.8947 12.2438v18.9474z" opacity=".5"/></g></svg>`
  },
  {
    id: "europa",
    name: "Europa",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m28.6446 39.168c-.6032 1.3404-1.353 2.6531-2.2519 3.7888 7.4581-2.5137 12.9483-9.3054 13.5527-17.4568h-2.6549c-3.2399 0-5.8424 2.5861-6.369 5.7829-.4855 2.9468-1.2621 5.6301-2.2769 7.8851z"/><path d="m22.7724 25.5c3.3921 0 6.167 2.8299 5.5439 6.1643-1.3533 7.2424-4.5667 12.3357-8.3155 12.3357-4.7435 0-8.6299-8.1549-8.975-18.5z"/><path d="m30.9904 17.1502c.4961 3.2267 3.1106 5.8498 6.3752 5.8498h2.6107c-.4123-8.3729-5.9735-15.39183-13.5836-17.95683.8989 1.13575 1.6487 2.44843 2.2519 3.78878 1.0643 2.36505 1.8666 5.20115 2.3458 8.31825z"/><path d="m28.4165 16.8957c.5674 3.3176-2.1954 6.1043-5.5612 6.1043h-11.8434c.2344-10.5811 4.1693-19 8.9889-19 3.8447 0 7.1263 5.35721 8.4157 12.8957z"/><path d="m8.51131 23c.11359-5.4083 1.14536-10.3894 2.84579-14.16805.6031-1.34035 1.3529-2.65303 2.2519-3.78878-7.61011 2.565-13.171316 9.58393-13.5836094 17.95683z"/><path d="m.0562286 25.5c.6043994 8.1514 6.0946514 14.9431 13.5527714 17.4568-.899-1.1357-1.6488-2.4484-2.2519-3.7888-1.6479-3.6619-2.66781-8.4531-2.83264-13.668z"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m28.6446 39.168c-.6032 1.3404-1.353 2.6531-2.2519 3.7888 7.4581-2.5137 12.9483-9.3054 13.5527-17.4568h-2.6549c-3.2399 0-5.8424 2.5861-6.369 5.7829-.4855 2.9468-1.2621 5.6301-2.2769 7.8851z"/><path d="m22.7724 25.5c3.3921 0 6.167 2.8299 5.5439 6.1643-1.3533 7.2424-4.5667 12.3357-8.3155 12.3357-4.7435 0-8.6299-8.1549-8.975-18.5z"/><path d="m30.9904 17.1502c.4961 3.2267 3.1106 5.8498 6.3752 5.8498h2.6107c-.4123-8.3729-5.9735-15.39183-13.5836-17.95683.8989 1.13575 1.6487 2.44843 2.2519 3.78878 1.0643 2.36505 1.8666 5.20115 2.3458 8.31825z"/><path d="m28.4165 16.8957c.5674 3.3176-2.1954 6.1043-5.5612 6.1043h-11.8434c.2344-10.5811 4.1693-19 8.9889-19 3.8447 0 7.1263 5.35721 8.4157 12.8957z"/><path d="m8.51131 23c.11359-5.4083 1.14536-10.3894 2.84579-14.16805.6031-1.34035 1.3529-2.65303 2.2519-3.78878-7.61011 2.565-13.171316 9.58393-13.5836094 17.95683z"/><path d="m.0562286 25.5c.6043994 8.1514 6.0946514 14.9431 13.5527714 17.4568-.899-1.1357-1.6488-2.4484-2.2519-3.7888-1.6479-3.6619-2.66781-8.4531-2.83264-13.668z"/></g></svg>`
  },
  {
    id: "feather-dev",
    name: "FeatherDev",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m36.3068 11.4224c-.4322-.4323-.8644-.8645-1.2967-1.2967-1.2966-1.38311-2.6797-2.76621-4.4086-3.63065-1.9882-1.03733-4.1493-.778-6.3104-.778-3.2849 0-11.4971 0-16.33798 0l3.28488 4.40865h19.6228c1.8153 0 3.3713.3458 4.8409 1.2967.2593.0864.5186.0864.6051 0z" fill="#53b1fd"/><path d="m39.9368 18.511c-.4322-.4322-.8645-.8645-1.2967-1.2967-1.2967-1.3831-2.6797-2.7662-4.4086-3.6306-1.9882-1.0374-4.1494-.778-6.3105-.778-2.8526 0-9.6817 0-14.5226 0l3.2849 4.4086h17.8939c1.8154 0 3.3714.3458 4.8409 1.2967.1729.0864.3458.0864.5187 0z" fill="#2e90fa"/><path d="m44 25.4263c-.4322-.4323-.8645-.8645-1.2967-1.2967-1.2966-1.3831-2.6797-2.7662-4.4086-3.6307-1.9882-1.0373-4.1493-.7779-6.3104-.7779-2.6798 0-8.558 0-13.3124 0l3.2848 4.4086h16.5973c1.8153 0 3.3713.3458 4.8409 1.2967.2593.0864.4322.1729.6051 0z" fill="#1570ef"/><path d="m7.60742 37.0961c.43222.4322.86444.8644 1.29666 1.2966 1.29662 1.3831 2.67972 2.7662 4.40862 3.6307 1.9882 1.0373 4.1493.778 6.3104.778h16.338l-3.2849-4.4087c-5.9646 0-15.3006 0-19.6228 0-1.8153 0-3.37132-.3457-4.84087-1.2966-.25933-.0865-.43222-.0865-.60511 0z" fill="#53b1fd"/><path d="m3.97656 30.0079c.43222.4323.86444.8645 1.29666 1.2967 1.29667 1.3831 2.67976 2.7662 4.40864 3.6307 1.98824 1.0373 4.14934.778 6.31044.778h14.5226l-3.2849-4.4087c-5.8782 0-13.9175 0-17.89391 0-1.81532 0-3.37132-.3458-4.84087-1.2967-.17289-.0864-.34577-.0864-.51866 0z" fill="#2e90fa"/><path d="m0 23.0058c.43222.4322.864441.8644 1.29666 1.2966 1.29666 1.3831 2.67977 2.7662 4.40866 3.6307 1.98821 1.0373 4.1493.778 6.31038.778h13.3124l-3.2849-4.4087c-5.7053 0-12.96657 0-16.59722 0-1.81533 0-3.37132-.3458-4.840874-1.2966-.259332-.0865-.432218-.0865-.605106 0z" fill="#1570ef"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m36.3068 11.4224c-.4322-.4323-.8644-.8645-1.2967-1.2967-1.2966-1.38311-2.6797-2.76621-4.4086-3.63065-1.9882-1.03733-4.1493-.778-6.3104-.778-3.2849 0-11.4971 0-16.33798 0l3.28488 4.40865h19.6228c1.8153 0 3.3713.3458 4.8409 1.2967.2593.0864.5186.0864.6051 0z" opacity=".5"/><path d="m39.9368 18.511c-.4322-.4322-.8645-.8645-1.2967-1.2967-1.2967-1.3831-2.6797-2.7662-4.4086-3.6306-1.9882-1.0374-4.1494-.778-6.3105-.778-2.8526 0-9.6817 0-14.5226 0l3.2849 4.4086h17.8939c1.8154 0 3.3714.3458 4.8409 1.2967.1729.0864.3458.0864.5187 0z" opacity=".7"/><path d="m44 25.4263c-.4322-.4323-.8645-.8645-1.2967-1.2967-1.2966-1.3831-2.6797-2.7662-4.4086-3.6307-1.9882-1.0373-4.1493-.7779-6.3104-.7779-2.6798 0-8.558 0-13.3124 0l3.2848 4.4086h16.5973c1.8153 0 3.3713.3458 4.8409 1.2967.2593.0864.4322.1729.6051 0z"/><path d="m7.60742 37.0961c.43222.4322.86444.8644 1.29666 1.2966 1.29662 1.3832 2.67972 2.7662 4.40862 3.6307 1.9882 1.0373 4.1493.778 6.3104.778h16.338l-3.2849-4.4087c-5.9646 0-15.3006 0-19.6228 0-1.8153 0-3.37132-.3457-4.84087-1.2966-.25933-.0865-.43222-.0865-.60511 0z" opacity=".5"/><path d="m3.97656 30.0079c.43222.4323.86444.8645 1.29666 1.2967 1.29667 1.3831 2.67976 2.7662 4.40864 3.6307 1.98824 1.0373 4.14934.778 6.31044.778h14.5226l-3.2849-4.4087c-5.8782 0-13.9175 0-17.89391 0-1.81532 0-3.37132-.3458-4.84087-1.2967-.17289-.0864-.34577-.0864-.51866 0z" opacity=".7"/><path d="m0 23.0058c.43222.4322.864441.8644 1.29666 1.2966 1.29666 1.3831 2.67977 2.7662 4.40866 3.6307 1.98821 1.0373 4.1493.778 6.31038.778h13.3124l-3.2849-4.4087c-5.7053 0-12.96657 0-16.59722 0-1.81533 0-3.37132-.3458-4.840874-1.2966-.259332-.0865-.432218-.0865-.605106 0z"/></g></svg>`
  },
  {
    id: "flora-fauna",
    name: "Flora&Fauna",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m13.7146 4c-2.2564 0-4.4203.89634-6.01579 2.49183l-7.69881 7.69877v3.524c0 2.4897 1.06944 4.7296 2.77401 6.2854-1.70457 1.5558-2.77401 3.7957-2.77401 6.2854v3.524l7.69881 7.6988c1.59549 1.5955 3.75939 2.4918 6.01579 2.4918 2.4897 0 4.7296-1.0694 6.2854-2.774 1.5558 1.7046 3.7957 2.774 6.2854 2.774 2.2564 0 4.4203-.8963 6.0158-2.4918l7.6988-7.6988v-3.524c0-2.4897-1.0694-4.7296-2.774-6.2854 1.7046-1.5558 2.774-3.7957 2.774-6.2854v-3.524l-7.6988-7.69877c-1.5955-1.59549-3.7594-2.49183-6.0158-2.49183-2.4897 0-4.7296 1.06944-6.2854 2.77401-1.5558-1.70457-3.7957-2.77401-6.2854-2.77401zm12.0442 20c-.0959-.0875-.19-.1774-.2822-.2696l-5.4766-5.4766-5.4766 5.4766c-.0922.0922-.1863.1821-.2822.2696.0959.0875.19.1774.2822.2696l5.4766 5.4766 5.4766-5.4766c.0922-.0922.1863-.1821.2822-.2696zm-3.5366 9.8094v1.683c0 2.244 1.8192 4.0632 4.0632 4.0632 1.0776 0 2.1111-.4281 2.8731-1.1901l6.3971-6.3971v-1.683c0-2.244-1.8192-4.0632-4.0632-4.0632-1.0776 0-2.1111.4281-2.8731 1.1901zm-4.4444 0-6.3971-6.3971c-.762-.762-1.79546-1.1901-2.87308-1.1901-2.24403 0-4.06318 1.8192-4.06318 4.0632v1.683l6.39706 6.3971c.762.762 1.7955 1.1901 2.8731 1.1901 2.244 0 4.0632-1.8192 4.0632-4.0632zm0-21.3018v1.683l-6.3971 6.3971c-.762.762-1.79546 1.1901-2.87308 1.1901-2.24403 0-4.06318-1.8192-4.06318-4.0632v-1.683l6.39706-6.39708c.762-.76199 1.7955-1.19007 2.8731-1.19007 2.244 0 4.0632 1.81915 4.0632 4.06315zm10.8415 8.0801-6.3971-6.3971v-1.683c0-2.244 1.8192-4.06315 4.0632-4.06315 1.0776 0 2.1111.42808 2.8731 1.19007l6.3971 6.39708v1.683c0 2.244-1.8192 4.0632-4.0632 4.0632-1.0776 0-2.1111-.4281-2.8731-1.1901z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m13.7146 4c-2.2564 0-4.4203.89634-6.01579 2.49183l-7.69881 7.69877v3.524c0 2.4897 1.06944 4.7296 2.77401 6.2854-1.70457 1.5558-2.77401 3.7957-2.77401 6.2854v3.524l7.69881 7.6988c1.59549 1.5955 3.75939 2.4918 6.01579 2.4918 2.4897 0 4.7296-1.0694 6.2854-2.774 1.5558 1.7046 3.7957 2.774 6.2854 2.774 2.2564 0 4.4203-.8963 6.0158-2.4918l7.6988-7.6988v-3.524c0-2.4897-1.0694-4.7296-2.774-6.2854 1.7046-1.5558 2.774-3.7957 2.774-6.2854v-3.524l-7.6988-7.69877c-1.5955-1.59549-3.7594-2.49183-6.0158-2.49183-2.4897 0-4.7296 1.06944-6.2854 2.77401-1.5558-1.70457-3.7957-2.77401-6.2854-2.77401zm12.0442 20c-.0959-.0875-.19-.1774-.2822-.2696l-5.4766-5.4766-5.4766 5.4766c-.0922.0922-.1863.1821-.2822.2696.0959.0875.19.1774.2822.2696l5.4766 5.4766 5.4766-5.4766c.0922-.0922.1863-.1821.2822-.2696zm-3.5366 9.8094v1.683c0 2.244 1.8192 4.0632 4.0632 4.0632 1.0776 0 2.1111-.4281 2.8731-1.1901l6.3971-6.3971v-1.683c0-2.244-1.8192-4.0632-4.0632-4.0632-1.0776 0-2.1111.4281-2.8731 1.1901zm-4.4444 0-6.3971-6.3971c-.762-.762-1.79546-1.1901-2.87308-1.1901-2.24403 0-4.06318 1.8192-4.06318 4.0632v1.683l6.39706 6.3971c.762.762 1.7955 1.1901 2.8731 1.1901 2.244 0 4.0632-1.8192 4.0632-4.0632zm0-21.3018v1.683l-6.3971 6.3971c-.762.762-1.79546 1.1901-2.87308 1.1901-2.24403 0-4.06318-1.8192-4.06318-4.0632v-1.683l6.39706-6.39708c.762-.76199 1.7955-1.19007 2.8731-1.19007 2.244 0 4.0632 1.81915 4.0632 4.06315zm10.8415 8.0801-6.3971-6.3971v-1.683c0-2.244 1.8192-4.06315 4.0632-4.06315 1.0776 0 2.1111.42808 2.8731 1.19007l6.3971 6.39708v1.683c0 2.244-1.8192 4.0632-4.0632 4.0632-1.0776 0-2.1111-.4281-2.8731-1.1901z" fill="#fff" fill-rule="evenodd"/></svg>`
  },
  {
    id: "focal-point",
    name: "FocalPoint",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m10.7788 6.1817 4.6901 17.5036v-19.24382c.3719-.08679.7478-.16322 1.1273-.22897v19.47459l5.2752-19.6871c.3801.03442.7572.07945 1.1309.13479l-5.3176 19.84571 10.5701-18.30794c.3443.15492.6835.31927 1.0172.49274l-10.6095 18.3763 15.1464-15.1465c.2731.25824.5389.52407.7971.7972l-15.1486 15.1487 18.3784-10.6108c.1734.3337.3377.6729.4926 1.0173l-18.3034 10.5675 19.8403-5.3162c.0553.3737.1003.7508.1347 1.1309l-19.6869 5.2751h19.4741c-.0658.3796-.1422.7554-.229 1.1273h-19.2481l17.507 4.691c-.1798.3443-.3693.6827-.5681 1.0149l-17.2257-4.6156 14.3874 8.3066c-.2723.2801-.5528.5522-.8411.8161l-14.1087-8.1457 10.6759 10.6758c-.3377.1973-.6817.385-1.0316.5628l-10.4426-10.4426 6.8421 11.8508c-.3746.1059-.7537.2012-1.1368.2855l-6.6825-11.5744 3.2219 12.0243c-.2872.0122-.5759.0184-.8661.0184-.0991 0-.198-.0007-.2967-.0022l-3.1483-11.7497v11.4569c-.3795-.0657-.7554-.1421-1.1273-.2289v-11.2261l-2.7759 10.36c-.3541-.1396-.7033-.289-1.0471-.4478l2.7337-10.2024-5.13175 8.8884c-.3177-.2034-.62928-.4156-.9344-.6361l5.09135-8.8186-7.1301 7.1302c-.2731-.2583-.53893-.5241-.79717-.7971l7.12787-7.1279-8.81599 5.0899c-.22059-.3051-.4328-.6167-.6363-.9344l8.89259-5.1341-10.20737 2.735c-.15888-.3438-.3083-.693-.44793-1.047l10.3599-2.776h-11.226124c-.086806-.3719-.163256-.7477-.22903-1.1273h11.452154l-11.74511583-3.1471c-.00145443-.0995-.00218417-.1991-.00218417-.2989 0-.2894.00613487-.5774.0182816-.8639l12.0258184 3.2224-11.57621-6.6836c.084291-.3832.179549-.7623.285427-1.1369l11.855683 6.8449-10.44698-10.447c.17774-.3499.36544-.6939.56273-1.0315l10.68025 10.6802-8.14896-14.1144c.26387-.2882.53605-.56863.81617-.84096l8.30809 14.38996-4.61634-17.22828c.33214-.1988.67064-.38826 1.01484-.56802z" fill="#155eef"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m10.7788 6.1817 4.6901 17.5036v-19.24382c.3719-.08679.7478-.16322 1.1273-.22897v19.47459l5.2752-19.6871c.3801.03442.7572.07945 1.1309.13479l-5.3176 19.84571 10.5701-18.30794c.3443.15492.6835.31927 1.0172.49274l-10.6095 18.3763 15.1464-15.1465c.2731.25824.5389.52407.7971.7972l-15.1486 15.1487 18.3784-10.6108c.1734.3337.3377.6729.4926 1.0173l-18.3034 10.5675 19.8403-5.3162c.0553.3737.1003.7508.1347 1.1309l-19.6869 5.2751h19.4741c-.0658.3796-.1422.7554-.229 1.1273h-19.2481l17.507 4.691c-.1798.3443-.3693.6827-.5681 1.0149l-17.2257-4.6156 14.3874 8.3066c-.2723.2801-.5528.5522-.8411.8161l-14.1087-8.1457 10.6759 10.6758c-.3377.1973-.6817.385-1.0316.5628l-10.4426-10.4426 6.8421 11.8508c-.3746.1059-.7537.2012-1.1368.2855l-6.6825-11.5744 3.2219 12.0243c-.2872.0122-.5759.0184-.8661.0184-.0991 0-.198-.0007-.2967-.0022l-3.1483-11.7497v11.4569c-.3795-.0657-.7554-.1421-1.1273-.2289v-11.2261l-2.7759 10.36c-.3541-.1396-.7033-.289-1.0471-.4478l2.7337-10.2024-5.13174 8.8884c-.31771-.2034-.62929-.4156-.93441-.6361l5.09135-8.8186-7.1301 7.1302c-.2731-.2583-.53893-.5241-.79717-.7971l7.12787-7.1279-8.81599 5.0899c-.22059-.3051-.4328-.6167-.6363-.9344l8.89259-5.1341-10.20737 2.735c-.15888-.3438-.3083-.693-.44793-1.047l10.3599-2.776h-11.226124c-.086806-.3719-.163256-.7477-.22903-1.1273h11.452154l-11.74511583-3.1471c-.00145443-.0995-.00218417-.1991-.00218417-.2989 0-.2894.00613486-.5774.0182816-.8639l12.0258184 3.2224-11.57621-6.6836c.084291-.3832.179549-.7623.285427-1.1369l11.855683 6.8449-10.44698-10.447c.17774-.3499.36544-.6939.56273-1.0315l10.68025 10.6802-8.14896-14.1144c.26387-.2882.53605-.56863.81617-.84096l8.30809 14.38996-4.61634-17.22828c.33214-.1988.67064-.38826 1.01484-.56802z" fill="#fff"/></svg>`
  },
  {
    id: "foresight",
    name: "Foresight",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 31 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#444ce7"><path d="m-.00195312 17.8433 30.90545312-17.8433-.8189 12.6994-26.32058 15.1961z"/><path d="m3.76367 27.8951 21.73573-12.5492-.8189 12.6994-17.15086 9.902z" opacity=".5"/><path d="m7.52734 37.9477 12.56596-7.255-.8189 12.6994-7.9811 4.6079z" opacity=".25"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 31 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m-.00195312 17.8433 30.90545312-17.8433-.8189 12.6994-26.32058 15.1961z"/><path d="m3.76367 27.8951 21.73573-12.5492-.8189 12.6994-17.15086 9.902z" opacity=".5"/><path d="m7.52734 37.9477 12.56596-7.255-.8189 12.6994-7.9811 4.6079z" opacity=".25"/></g></svg>`
  },
  {
    id: "galileo",
    name: "Galileo",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m29.5411 6.41772c2.6913 5.27688 4.209 11.25228 4.209 17.58218s-1.5177 12.3054-4.2091 17.5823c6.2304-3.3881 10.4593-9.9914 10.4593-17.5823s-4.2289-14.19404-10.4592-17.58218z" fill="#6172f3"/><path d="m20.5481 5.99826c-.9047-1.28153-2.4457-1.9717-3.9913-1.70349-9.40496 1.63214-16.5568 9.83343-16.5568 19.70503 0 9.8717 7.1518 18.0729 16.5567 19.7051 1.5456.2682 3.0867-.4219 3.9913-1.7035 3.5923-5.0889 5.7025-11.2988 5.7025-18.0016 0-6.7027-2.1101-12.9126-5.7024-18.00154z" fill="#444ce7"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m29.5411 6.41772c2.6913 5.27688 4.209 11.25228 4.209 17.58218s-1.5177 12.3054-4.2091 17.5823c6.2304-3.3881 10.4593-9.9914 10.4593-17.5823s-4.2289-14.19404-10.4592-17.58218z" opacity=".7"/><path d="m20.5481 5.99826c-.9047-1.28153-2.4457-1.9717-3.9913-1.70349-9.40496 1.63214-16.5568 9.83343-16.5568 19.70503 0 9.8717 7.1518 18.0729 16.5567 19.7051 1.5456.2682 3.0867-.4219 3.9913-1.7035 3.5923-5.0889 5.7025-11.2988 5.7025-18.0016 0-6.7027-2.1101-12.9126-5.7024-18.00154z"/></g></svg>`
  },
  {
    id: "global-bank",
    name: "GlobalBank",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m27.6627 4h-15.3253l-12.3374 12.3373v15.3253l12.3374 12.3374h15.3253l12.3373-12.3374v-15.3253zm-13.2049 27.8554-7.90357-7.9036 7.90357-7.9036c2.988-2.988 7.9037-2.988 10.8916 0l7.9036 7.9036-7.9036 7.9036c-2.9879 2.988-7.8072 2.988-10.8916 0z" fill="#444ce7"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m27.6627 4h-15.3253l-12.3374 12.3373v15.3253l12.3374 12.3374h15.3253l12.3373-12.3374v-15.3253zm-13.2049 27.8554-7.90357-7.9036 7.90357-7.9036c2.988-2.988 7.9037-2.988 10.8916 0l7.9036 7.9036-7.9036 7.9036c-2.9879 2.988-7.8072 2.988-10.8916 0z" fill="#fff"/></svg>`
  },
  {
    id: "hexsmith",
    name: "Hexsmith",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m9.72461 41.7983h18.49589c1.2717 0 2.4469-.6785 3.0827-1.7798l4.1102-7.1191h-20.5481z" opacity=".7"/><path d="m25.1445 15.1015h-20.55661l4.11021-7.11909c.63585-1.10133 1.811-1.77977 3.0827-1.77977h18.4959z" opacity=".4"/><path d="m39.5272 25.7801c.6358-1.1014.6358-2.4582 0-3.5596l-4.1102-7.1191-5.1378 8.8989h-20.55068l5.13718 8.8989h20.5481l.0016-.0027.0016.0027z" opacity=".4"/><path d="m14.8634 32.8992-5.13775-8.8988-5.13776 8.8988 5.13776 8.8989z"/><path d="m25.1445 15.1014h-20.55593l-4.108166 7.1192c-.635516 1.1013-.635318 2.458.000521 3.5591l4.111125 7.1195 5.13775-8.8989h20.55l.0013-.0021z" opacity=".7"/><path d="m35.4181 15.1015-5.1378-8.89886-5.1377 8.89886 5.1377 8.8989z"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m9.72461 41.7983h18.49589c1.2717 0 2.4469-.6785 3.0827-1.7798l4.1102-7.1191h-20.5481z" opacity=".7"/><path d="m25.1445 15.1015h-20.55661l4.11021-7.11909c.63585-1.10133 1.811-1.77977 3.0827-1.77977h18.4959z" opacity=".4"/><path d="m39.5272 25.7801c.6358-1.1013.6358-2.4582 0-3.5596l-4.1102-7.1191-5.1378 8.8989h-20.55068l5.13718 8.8989h20.5481l.0016-.0027.0016.0027z" opacity=".4"/><path d="m14.8634 32.8992-5.13775-8.8988-5.13776 8.8988 5.13776 8.8989z"/><path d="m25.1445 15.1014h-20.55593l-4.108166 7.1192c-.635516 1.1013-.635318 2.458.000521 3.5591l4.111125 7.1195 5.13775-8.8989h20.55l.0013-.0022z" opacity=".7"/><path d="m35.4181 15.1015-5.1378-8.89886-5.1377 8.89886 5.1377 8.8989z"/></g></svg>`
  },
  {
    id: "hourglass",
    name: "Hourglass",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 30 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 41.2222c0 1.5341 1.24365 2.7778 2.77778 2.7778h24.44442c1.5341 0 2.7778-1.2437 2.7778-2.7778v-7.2222c0-8.2843-6.7157-15-15-15-8.28427 0-15 6.7157-15 15z" fill="#1570ef"/><path d="m0 6.77778c0-1.53413 1.24365-2.77778 2.77778-2.77778h24.44442c1.5341 0 2.7778 1.24365 2.7778 2.77778v7.22222c0 8.2843-6.7157 15-15 15-8.28427 0-15-6.7157-15-15z" fill="#53b1fd" opacity=".5"/></svg>`,
    darkSvg: `<svg width="100%" height="100%" viewBox="0 0 30 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path opacity="0.7" d="M0 41.2222C0 42.7563 1.24365 44 2.77778 44H27.2222C28.7563 44 30 42.7563 30 41.2222V34C30 25.7157 23.2843 19 15 19C6.71573 19 0 25.7157 0 34V41.2222Z" fill="white"/><path opacity="0.7" d="M0 6.77778C0 5.24365 1.24365 4 2.77778 4H27.2222C28.7563 4 30 5.24365 30 6.77778V14C30 22.2843 23.2843 29 15 29C6.71573 29 0 22.2843 0 14V6.77778Z" fill="white"/></svg>`
  },
  {
    id: "kintsugi",
    name: "Kintsugi",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m20 4 4.2861 9.6525 9.856-3.79464-3.7946 9.85604 9.6525 4.2861-9.6525 4.2861 3.7946 9.856-9.856-3.7946-4.2861 9.6525-4.2861-9.6525-9.85604 3.7946 3.79469-9.856-9.65255-4.2861 9.65255-4.2861-3.79469-9.85604 9.85604 3.79464z" fill="#155eef"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m20 4 4.2861 9.6525 9.856-3.79464-3.7946 9.85604 9.6525 4.2861-9.6525 4.2861 3.7946 9.856-9.856-3.7946-4.2861 9.6525-4.2861-9.6525-9.85604 3.7946 3.79469-9.856-9.65255-4.2861 9.65255-4.2861-3.79469-9.85604 9.85604 3.79464z" fill="#155eef"/></svg>`
  },
  {
    id: "layers",
    name: "Layers",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m5.03741 15.4637c.7506-2.8008 3.62961-5.67985 6.43049-6.43044l17.4617-4.67957c2.8009-.7506 4.4629.91146 3.7123 3.71231l-4.6795 17.4617c-.7506 2.8009-3.6297 5.6799-6.4305 6.4305l-17.46175 4.6796c-2.80085.7505-4.462904-.9115-3.712306-3.7124z" opacity=".7"/><path d="m12.0355 22.4642c.7506-2.8008 3.6296-5.6799 6.4304-6.4305l17.4617-4.6795c2.8009-.7506 4.4629.9114 3.7123 3.7123l-4.6795 17.4617c-.7506 2.8009-3.6296 5.6799-6.4305 6.4305l-17.4617 4.6795c-2.80085.7506-4.46291-.9114-3.71231-3.7123z" opacity=".7"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m5.03741 15.4637c.7506-2.8008 3.62961-5.67985 6.43049-6.43044l17.4617-4.67957c2.8009-.7506 4.4629.91146 3.7123 3.71231l-4.6795 17.4617c-.7506 2.8009-3.6297 5.6799-6.4305 6.4305l-17.46175 4.6795c-2.80085.7506-4.462904-.9114-3.712306-3.7123z" opacity=".7"/><path d="m12.0355 22.4642c.7506-2.8008 3.6296-5.6799 6.4304-6.4305l17.4617-4.6795c2.8009-.7506 4.4629.9114 3.7123 3.7123l-4.6795 17.4617c-.7506 2.8009-3.6296 5.6799-6.4305 6.4305l-17.4617 4.6795c-2.80085.7506-4.46291-.9114-3.71231-3.7123z" opacity=".7"/></g></svg>`
  },
  {
    id: "lightspeed",
    name: "Lightspeed",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 24c0 6.6274 5.37258 12 12 12v-12c0 6.6274 5.3726 12 12 12v-12c0 6.6274 5.3726 12 12 12s12-5.3726 12-12-5.3726-12-12-12-12 5.3726-12 12v-12c-6.6274 0-12 5.3726-12 12v-12c-6.62742 0-12 5.3726-12 12z" fill="#155eef"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m0 24c0 6.6274 5.37258 12 12 12v-12c0 6.6274 5.3726 12 12 12v-12c0 6.6274 5.3726 12 12 12s12-5.3726 12-12-5.3726-12-12-12-12 5.3726-12 12v-12c-6.6274 0-12 5.3726-12 12v-12c-6.62742 0-12 5.3726-12 12z" fill="#155eef"/></svg>`
  },
  {
    id: "luminescence",
    name: "Luminescence",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m32.3008 36h-.1015c-.0261.0402-.0523.0804-.0787.1204-2.7604 1.8201-6.0668 2.8794-9.6206 2.8794-9.665 0-17.5-7.835-17.5-17.5 0-3.5538 1.05931-6.8602 2.87939-9.6206.04009-.0264.08029-.0527.12061-.0788v-.1017c-.04056.0599-.08077.1201-.12061.1805-4.7469 3.1299-7.87939 8.5094-7.87939 14.6206 0 9.665 7.83502 17.5 17.5 17.5 6.1112 0 11.4907-3.1325 14.6206-7.8794.0603-.0398.1204-.0799.1802-.1204z"/><g opacity=".5"><path d="m40.0003 21.5c0 6.1112-3.1325 11.4907-7.8794 14.6206 1.8201-2.7604 2.8794-6.0668 2.8794-9.6206 0-9.665-7.835-17.5-17.5-17.5-3.5538 0-6.8602 1.0593-9.6206 2.8794 3.1299-4.74691 8.5094-7.8794 14.6206-7.8794 9.665 0 17.5 7.835 17.5 17.5z"/><path d="m32.0003 36.1994c.0403-.0261.0805-.0524.1206-.0788-.0398.0604-.08.1206-.1206.1805z"/><path d="m7.80088 12c.02611-.0403.05238-.0805.07882-.1206-.06043.0398-.12059.08-.18048.1206z"/></g></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m32.3008 36h-.1015c-.0261.0402-.0523.0804-.0787.1204-2.7604 1.8201-6.0668 2.8794-9.6206 2.8794-9.665 0-17.5-7.835-17.5-17.5 0-3.5538 1.05931-6.8602 2.87939-9.6206.04009-.0264.08029-.0527.12061-.0788v-.1017c-.04056.0599-.08077.1201-.12061.1805-4.7469 3.1299-7.87939 8.5094-7.87939 14.6206 0 9.665 7.83502 17.5 17.5 17.5 6.1112 0 11.4907-3.1325 14.6206-7.8794.0603-.0398.1204-.0799.1802-.1204z"/><g opacity=".5"><path d="m40.0003 21.5c0 6.1112-3.1325 11.4907-7.8794 14.6206 1.8201-2.7604 2.8794-6.0668 2.8794-9.6206 0-9.665-7.835-17.5-17.5-17.5-3.5538 0-6.8602 1.0593-9.6206 2.8794 3.1299-4.74691 8.5094-7.8794 14.6206-7.8794 9.665 0 17.5 7.835 17.5 17.5z"/><path d="m32.0003 36.1994c.0403-.0261.0805-.0524.1206-.0788-.0398.0604-.08.1206-.1206.1805z"/><path d="m7.80088 12c.02611-.0403.05238-.0805.07882-.1206-.06043.0398-.12059.08-.18048.1206z"/></g></g></svg>`
  },
  {
    id: "luminous",
    name: "Luminous",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 42 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m14.1061 19.6565c5.499-2.6299 9.8025-7.0929 12.2731-12.67168-1.5939-1.67362-3.666-2.86907-5.8975-3.58634l-1.1954-.39848c-.0797.15939-.1594.39849-.1594.55788-1.9127 5.41936-5.8178 9.80262-11.07766 12.27322-3.66599 1.7533-6.37564 4.9412-7.650763 8.7666l-.398477 1.1955c.159391.0797.39848.1593.557871.1593 1.514209.5579 3.028419 1.2752 4.462939 2.1519 1.99238-3.5864 5.18019-6.6148 9.08529-8.4479z"/><path d="m37.2173 19.9753c-2.9487 4.463-7.0132 8.0494-12.034 10.4403-4.0645 1.9127-7.1726 5.499-8.6071 9.8026l-.3985 1.3549c1.5142 1.3548 3.3472 2.3909 5.3396 3.0284l1.1955.3985c.0796-.1594.1593-.3985.1593-.5579 1.9127-5.4193 5.8178-9.8026 11.0777-12.2732 3.666-1.7533 6.4553-4.9412 7.6507-8.7666l.3985-1.1954c-1.6736-.4782-3.2675-1.2752-4.7817-2.2316z" opacity=".6"/><path d="m12.9903 37.4284c1.9924-4.7818 5.6584-8.6869 10.3604-10.9184 4.3035-2.0721 7.8898-5.26 10.3604-9.1651-1.833-1.7533-3.3472-3.7458-4.463-6.1366-2.9487 5.4193-7.571 9.8026-13.2294 12.5123-3.2675 1.5142-5.8974 4.1442-7.49136 7.3321 1.75326 1.6736 3.18786 3.7457 4.30356 6.0569 0 0 .0797.1594.1594.3188z" opacity=".8"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 42 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m14.1061 19.6565c5.499-2.6299 9.8025-7.0929 12.2731-12.67168-1.5939-1.67362-3.666-2.86907-5.8975-3.58634l-1.1954-.39848c-.0797.15939-.1594.39849-.1594.55788-1.9127 5.41936-5.8178 9.80262-11.07766 12.27322-3.66599 1.7533-6.37564 4.9412-7.650763 8.7666l-.398477 1.1955c.159391.0797.39848.1593.557871.1593 1.514209.5579 3.028419 1.2752 4.462939 2.1519 1.99238-3.5864 5.18019-6.6148 9.08529-8.4479z"/><path d="m37.2173 19.9753c-2.9487 4.463-7.0132 8.0494-12.034 10.4403-4.0645 1.9127-7.1726 5.499-8.6071 9.8026l-.3985 1.3549c1.5142 1.3548 3.3472 2.3909 5.3396 3.0284l1.1955.3985c.0796-.1594.1593-.3985.1593-.5579 1.9127-5.4193 5.8178-9.8026 11.0777-12.2732 3.666-1.7533 6.4553-4.9412 7.6507-8.7666l.3985-1.1954c-1.6736-.4782-3.2675-1.2752-4.7817-2.2316z" opacity=".5"/><path d="m12.9903 37.4284c1.9924-4.7818 5.6584-8.6869 10.3604-10.9184 4.3035-2.0721 7.8898-5.26 10.3604-9.1651-1.833-1.7533-3.3472-3.7458-4.463-6.1366-2.9487 5.4193-7.571 9.8026-13.2294 12.5123-3.2675 1.5142-5.8974 4.1442-7.49136 7.3321 1.75326 1.6736 3.18786 3.7457 4.30356 6.0569 0 0 .0797.1594.1594.3188z" opacity=".7"/></g></svg>`
  },
  {
    id: "pollinate",
    name: "Pollinate",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 38 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m25.0008 24c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6 2.6863-6 6-6 6 2.6863 6 6z"/><path d="m25.0008 10c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6c0-3.31371 2.6863-6 6-6s6 2.68629 6 6z"/><path d="m37.125 31c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6 2.6863-6 6-6 6 2.6863 6 6z"/><path d="m37.127 17.0002c0 3.3137-2.6863 6-6 6-3.3138 0-6-2.6863-6-6s2.6862-6 6-6c3.3137 0 6 2.6863 6 6z"/><path d="m25.0008 38c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6 2.6863-6 6-6 6 2.6863 6 6z"/><path d="m12.877 17c0 3.3137-2.6863 6-6.00005 6-3.31371 0-5.999997-2.6863-5.999997-6s2.686287-6 5.999997-6c3.31375 0 6.00005 2.6863 6.00005 6z"/><path d="m12.875 30.9997c0 3.3137-2.6863 6-6 6-3.31371 0-6-2.6863-6-6s2.68629-6 6-6c3.3137 0 6 2.6863 6 6z"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 38 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m25.0008 24c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6 2.6863-6 6-6 6 2.6863 6 6z"/><path d="m25.0008 10c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6c0-3.31371 2.6863-6 6-6s6 2.68629 6 6z"/><path d="m37.125 31c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6 2.6863-6 6-6 6 2.6863 6 6z"/><path d="m37.127 17.0002c0 3.3137-2.6863 6-6 6-3.3138 0-6-2.6863-6-6s2.6862-6 6-6c3.3137 0 6 2.6863 6 6z"/><path d="m25.0008 38c0 3.3137-2.6863 6-6 6s-6-2.6863-6-6 2.6863-6 6-6 6 2.6863 6 6z"/><path d="m12.877 17c0 3.3137-2.6863 6-6.00005 6-3.31371 0-5.999997-2.6863-5.999997-6s2.686287-6 5.999997-6c3.31375 0 6.00005 2.6863 6.00005 6z"/><path d="m12.875 30.9997c0 3.3137-2.6863 6-6 6-3.31371 0-6-2.6863-6-6s2.68629-6 6-6c3.3137 0 6 2.6863 6 6z"/></g></svg>`
  },
  {
    id: "polymath",
    name: "Polymath",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 38 48" width="100%" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="24" r="16" stroke="#155eef" stroke-width="6"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 38 48" width="100%" xmlns="http://www.w3.org/2000/svg"><circle cx="19" cy="24" r="16" stroke="#fff" stroke-width="6"/></svg>`
  },
  {
    id: "prometheus",
    name: "Prometheus",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m10.4993 16.5h-7.29875c-1.76731 0-3.20055 1.4327-3.20055 3.2v2.8h11c2.7614 0 5-2.2386 5-5s2.2386-5 5-5h19c2.2091 0 4-1.7909 4-4v-3h-22.5c-3.0376 0-5.5 2.46243-5.5 5.5 0 3.0376-2.4631 5.5-5.5007 5.5z"/><path d="m10.4993 26.5h-7.29875c-1.76731 0-3.20055 1.4327-3.20055 3.2v2.8h11c2.7614 0 5-2.2386 5-5s2.2386-5 5-5h13c2.2091 0 4-1.7909 4-4v-3h-16.5c-3.0376 0-5.5 2.4624-5.5 5.5s-2.4631 5.5-5.5007 5.5z" opacity=".7"/><path d="m10.4993 36.5h-7.29875c-1.76731 0-3.20055 1.4327-3.20055 3.2v2.8h11c2.7614 0 5-2.2386 5-5s2.2386-5 5-5h7.8c1.7673 0 3.2-1.4327 3.2-3.2v-3.8h-10.5c-3.0376 0-5.5 2.4624-5.5 5.5s-2.4631 5.5-5.5007 5.5z" opacity=".5"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m10.4993 16.5h-7.29875c-1.76731 0-3.20055 1.4327-3.20055 3.2v2.8h11c2.7614 0 5-2.2386 5-5s2.2386-5 5-5h19c2.2091 0 4-1.7909 4-4v-3h-22.5c-3.0376 0-5.5 2.46243-5.5 5.5 0 3.0376-2.4631 5.5-5.5007 5.5z"/><path d="m10.4993 26.5h-7.29875c-1.76731 0-3.20055 1.4327-3.20055 3.2v2.8h11c2.7614 0 5-2.2386 5-5s2.2386-5 5-5h13c2.2091 0 4-1.7909 4-4v-3h-16.5c-3.0376 0-5.5 2.4624-5.5 5.5s-2.4631 5.5-5.5007 5.5z" opacity=".75"/><path d="m10.4993 36.5h-7.29875c-1.76731 0-3.20055 1.4327-3.20055 3.2v2.8h11c2.7614 0 5-2.2386 5-5s2.2386-5 5-5h7.8c1.7673 0 3.2-1.4327 3.2-3.2v-3.8h-10.5c-3.0376 0-5.5 2.4624-5.5 5.5s-2.4631 5.5-5.5007 5.5z" opacity=".5"/></g></svg>`
  },
  {
    id: "quantum",
    name: "Quantum",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 39 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m9 23c0-5.5228 4.4772-10 10-10 5.5229 0 10 4.4772 10 10h9c0-10.4934-8.5066-19-19-19-10.49341 0-18.99999908 8.5066-19 19s8.50659 19 19 19v-9c-5.5228 0-10-4.4771-10-10z"/><path d="m29 23c0 5.5228 4.4772 10 10 10v9c-10.4934 0-19-8.5066-19-19z" opacity=".5"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 39 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m9 23c0-5.5228 4.4772-10 10-10 5.5229 0 10 4.4772 10 10h9c0-10.4934-8.5066-19-19-19-10.49341 0-18.99999908 8.5066-19 19s8.50659 19 19 19v-9c-5.5228 0-10-4.4771-10-10z"/><path d="m29 23c0 5.5228 4.4772 10 10 10v9c-10.4934 0-19-8.5066-19-19z" opacity=".5"/></g></svg>`
  },
  {
    id: "quartz-ai",
    name: "QuartzAI",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m17.6264 6.5h14.8017l11.4661 18.6661-15.7786 15.9489-22.68835-4.0459-5.157719-19.2098zm.5273 4.9692-6.816 15.105 6.4504 5.3411 8.8246-3.7975zm12.3276 15.3 9.2139-2.7073-7.1983-11.7184zm-.6163-17.2692h-9.3468l7.3309 14.4284zm6.9795 18.5263-6.779 1.9919-.5448 5.4109zm-10.5005 9.008.5824-5.7856-6.0573 2.6067zm-6.8394-.5022-10.91261-1.9459 1.64741-5.0264 6.438 5.3308zm-11.69782-9.1824-2.7037-3.0571 1.66868 6.215zm-3.53432-8.5248 4.81433 5.4437 5.50351-12.1963z" fill="#155eef" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 44 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m17.6264 6.5h14.8017l11.4661 18.6661-15.7786 15.9489-22.68835-4.0459-5.157719-19.2098zm.5273 4.9692-6.816 15.105 6.4504 5.3411 8.8246-3.7975zm12.3276 15.3 9.2139-2.7073-7.1983-11.7184zm-.6163-17.2692h-9.3468l7.3309 14.4284zm6.9795 18.5263-6.779 1.9919-.5448 5.4109zm-10.5005 9.008.5824-5.7856-6.0573 2.6067zm-6.8394-.5022-10.91261-1.9459 1.64741-5.0264 6.438 5.3308zm-11.69782-9.1824-2.7037-3.0571 1.66868 6.215zm-3.53432-8.5248 4.81433 5.4437 5.50351-12.1963z" fill="#fff" fill-rule="evenodd"/></svg>`
  },
  {
    id: "radius",
    name: "Radius",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill="#155eef" fill-rule="evenodd"><path d="m18.5 19v-15h3v15z"/><path d="m18.5 44v-15h3v15z"/><path d="m22.4754 19.404 10.6066-10.60664 2.1214 2.12134-8.4853 8.4853z"/><path d="m4.79776 37.0816 10.60664-10.6066 2.1213 2.1214-10.60662 10.6066z"/><path d="m26.7178 28.5963 8.4853 8.4852-2.1213 2.1214-10.6066-10.6066z"/><path d="m6.91885 8.79727 10.60665 10.60663-2.1214 2.1213-10.60657-10.6066z"/><path d="m18.5 22.5h21.5v3h-21.5z"/><path d="m.00000026 22.5h14.99999974v3h-15z"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 40 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g clip-rule="evenodd" fill="#155eef" fill-rule="evenodd"><path d="m18.5 19v-15h3v15z"/><path d="m18.5 44v-15h3v15z"/><path d="m22.4754 19.404 10.6066-10.60664 2.1214 2.12134-8.4853 8.4853z"/><path d="m4.79776 37.0816 10.60664-10.6066 2.1213 2.1214-10.60662 10.6066z"/><path d="m26.7178 28.5963 8.4853 8.4852-2.1213 2.1214-10.6066-10.6066z"/><path d="m6.91885 8.79727 10.60665 10.60663-2.1214 2.1213-10.60657-10.6066z"/><path d="m18.5 22.5h21.5v3h-21.5z"/><path d="m.00000026 22.5h14.99999974v3h-15z"/></g></svg>`
  },
  {
    id: "railspeed",
    name: "Railspeed",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 36 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m0 7.5h28.8c2.5202 0 3.7804 0 4.743.49047.8467.43143 1.5351 1.11984 1.9665 1.96657.4905.96256.4905 2.22276.4905 4.74296v1.8h-28.8c-2.52024 0-3.78035 0-4.74296-.4905-.84673-.4314-1.535139-1.1198-1.966569-1.9665-.490471-.9626-.490471-2.2228-.490471-4.743z"/><path d="m0 28.5h28.8c2.5202 0 3.7804 0 4.743-.4905.8467-.4314 1.5351-1.1198 1.9665-1.9665.4905-.9626.4905-2.2228.4905-4.743v-1.8h-28.8c-2.52024 0-3.78035 0-4.74296.4905-.84673.4314-1.535139 1.1198-1.966569 1.9665-.490471.9626-.490471 2.2228-.490471 4.743z"/><path d="m14 31.5h14.8c2.5202 0 3.7804 0 4.743.4905.8467.4314 1.5351 1.1198 1.9665 1.9665.4905.9626.4905 2.2228.4905 4.743v1.8h-14.8c-2.5202 0-3.7804 0-4.743-.4905-.8467-.4314-1.5351-1.1198-1.9665-1.9665-.4905-.9626-.4905-2.2228-.4905-4.743z"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 36 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m0 7.5h28.8c2.5202 0 3.7804 0 4.743.49047.8467.43143 1.5351 1.11984 1.9665 1.96657.4905.96256.4905 2.22276.4905 4.74296v1.8h-28.8c-2.52024 0-3.78035 0-4.74296-.4905-.84673-.4314-1.535139-1.1198-1.966569-1.9665-.490471-.9626-.490471-2.2228-.490471-4.743z"/><path d="m0 28.5h28.8c2.5202 0 3.7804 0 4.743-.4905.8467-.4314 1.5351-1.1198 1.9665-1.9665.4905-.9626.4905-2.2228.4905-4.743v-1.8h-28.8c-2.52024 0-3.78035 0-4.74296.4905-.84673.4314-1.535139 1.1198-1.966569 1.9665-.490471.9626-.490471 2.2228-.490471 4.743z"/><path d="m14 31.5h14.8c2.5202 0 3.7804 0 4.743.4905.8467.4314 1.5351 1.1198 1.9665 1.9665.4905.9626.4905 2.2228.4905 4.743v1.8h-14.8c-2.5202 0-3.7804 0-4.743-.4905-.8467-.4314-1.5351-1.1198-1.9665-1.9665-.4905-.9626-.4905-2.2228-.4905-4.743z"/></g></svg>`
  },
  {
    id: "refractional",
    name: "Refractional",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#444ce7"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#155eef"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#8098f9"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z"/></g></svg>`
  },
  {
    id: "renaissance",
    name: "Renaissance",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 35 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m12.7018 5c1.841 0 3.4172 1.31967 3.7408 3.13199l.4648 2.60271c.3236 1.8123 1.8998 3.132 3.7408 3.132h3.1518c4.8969 0 8.8667 3.9697 8.8667 8.8666 0 2.9333-1.4244 5.5339-3.6191 7.1479.92.3126 1.6466.809 2.1799 1.461.549.7191.9411 1.7411 1.1764 3.028.0392.3406.0883.6718.1373 1.003s.098.6624.1372 1.003c.0408.3538.0709.6566.096.9083.0232.233.042.4223.0609.5679.0784 1.0598.1961 1.9303.3529 2.5738.1655.9048.4994 1.7867.9727 2.5738h-6.6982c-.3137-.6056-.5098-1.3248-.6666-2.1196-.1349-.6836-.2408-1.5352-.3676-2.5548-.0207-.1659-.0418-.3362-.0638-.5111l-.2353-1.7411c-.1961-1.3247-.4314-2.271-.6667-2.8766-.2745-.5677-.7058-.9841-1.2941-1.2112-.6274-.2271-1.5686-.3856-2.9019-.3856h-.3018c-1.841 0-3.4172-1.3197-3.7408-3.132l-.4648-2.6027c-.3236-1.8123-1.8998-3.132-3.7408-3.132h-5.68517v10.1334h-6.33333v-27.8667zm13.6315 17.7333c0 1.3992-1.1342 2.5334-2.5333 2.5334h-3.1518c-1.841 0-3.4172-1.3197-3.7408-3.132l-.4648-2.6027c-.3236-1.8123-1.8998-3.132-3.7408-3.132h-5.36847v-5.0667h5.68517c1.841 0 3.4172 1.3197 3.7408 3.132l.4647 2.6027c.3237 1.8123 1.8999 3.132 3.7409 3.132h2.8351c1.3991 0 2.5333 1.1342 2.5333 2.5333z" fill="#1849a9" fill-rule="evenodd"/></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 35 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="m12.7018 5c1.841 0 3.4172 1.31967 3.7408 3.13199l.4648 2.60271c.3236 1.8123 1.8998 3.132 3.7408 3.132h3.1518c4.8969 0 8.8667 3.9697 8.8667 8.8666 0 2.9333-1.4244 5.5339-3.6191 7.1479.92.3126 1.6466.809 2.1799 1.461.549.7191.9411 1.7411 1.1764 3.028.0392.3406.0883.6718.1373 1.003s.098.6624.1372 1.003c.0408.3538.0709.6566.096.9083.0232.233.042.4223.0609.5679.0784 1.0598.1961 1.9303.3529 2.5738.1655.9048.4994 1.7867.9727 2.5738h-6.6982c-.3137-.6056-.5098-1.3247-.6666-2.1196-.1349-.6836-.2408-1.5352-.3676-2.5548-.0207-.1659-.0418-.3362-.0638-.5111l-.2353-1.7411c-.1961-1.3247-.4314-2.271-.6667-2.8766-.2745-.5677-.7058-.9841-1.2941-1.2112-.6274-.2271-1.5686-.3856-2.9019-.3856h-.3018c-1.841 0-3.4172-1.3197-3.7408-3.132l-.4648-2.6027c-.3236-1.8123-1.8998-3.132-3.7408-3.132h-5.68517v10.1334h-6.33333v-27.8667zm13.6315 17.7333c0 1.3992-1.1342 2.5334-2.5333 2.5334h-3.1518c-1.841 0-3.4172-1.3197-3.7408-3.132l-.4648-2.6027c-.3236-1.8123-1.8998-3.132-3.7408-3.132h-5.36847v-5.0667h5.68517c1.841 0 3.4172 1.3197 3.7408 3.132l.4647 2.6027c.3237 1.8123 1.8999 3.132 3.7409 3.132h2.8351c1.3991 0 2.5333 1.1342 2.5333 2.5333z" fill="#fff" fill-rule="evenodd"/></svg>`
  },
  {
    id: "sisyphus",
    name: "Sisyphus",
    lightSvg: `<svg fill="none" height="100%" viewBox="0 0 32 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m.599609 19.2002h9.59998v9.59999h-9.59998z"/><path d="m31.4004 28.7998h9.6v9.59999h-9.6z" transform="matrix(-1 0 -0 -1 62.8008 57.5996)"/><path d="m10.1992 19.2001 11.6-9.6v9.6l-11.6 9.6z" opacity=".2"/><path d="m21.7988 28.7999-11.6 9.6v-9.6l11.6-9.6z" opacity=".5"/><path d="m.599609 19.2 21.199991-19.2v9.59999l-11.6 9.60001z" opacity=".6"/><path d="m31.4004 28.8-21.2 19.2v-9.6l11.6-9.6z" opacity=".7"/></g></svg>`,
    darkSvg: `<svg fill="none" height="100%" viewBox="0 0 32 48" width="100%" xmlns="http://www.w3.org/2000/svg"><g fill="#155eef"><path d="m.599609 19.2002h9.59998v9.59999h-9.59998z"/><path d="m31.4004 28.7998h9.6v9.59999h-9.6z" transform="matrix(-1 0 -0 -1 62.8008 57.5996)"/><path d="m10.1992 19.2001 11.6-9.6v9.6l-11.6 9.6z" opacity=".2"/><path d="m21.7988 28.7999-11.6 9.6v-9.6l11.6-9.6z" opacity=".5"/><path d="m.599609 19.2 21.199991-19.2v9.59999l-11.6 9.60001z" opacity=".6"/><path d="m31.4004 28.8-21.2 19.2v-9.6l11.6-9.6z" opacity=".7"/></g></svg>`
  },
  {
    id: "solaris-energy",
    name: "Solaris Energy",
    lightSvg: `<svg width="100%" height="100%" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 4V16.3604C20 19.087 16.6569 20.3998 14.8016 18.4017L7 10M40 24H27.6396C24.913 24 23.6002 20.6569 25.5983 18.8016L34 11M20 44V31.6396C20 28.913 23.3431 27.6002 25.1984 29.5983L33 38M0 24L12.3604 24C15.087 24 16.3998 27.3431 14.4017 29.1984L6 37" stroke="#175CD3" stroke-width="4"/></svg>`,
    darkSvg: `<svg width="100%" height="100%" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 4V16.3604C20 19.087 16.6569 20.3998 14.8016 18.4017L7 10M40 24H27.6396C24.913 24 23.6002 20.6569 25.5983 18.8016L34 11M20 44V31.6396C20 28.913 23.3431 27.6002 25.1984 29.5983L33 38M0 24L12.3604 24C15.087 24 16.3998 27.3431 14.4017 29.1984L6 37" stroke="white" stroke-width="4"/></svg>`
  }
];

// features/lib/store-logo.ts
var DEFAULT_STORE_LOGO_ICON = LOGO_ICONS.find((icon) => icon.id === "refractional").lightSvg;
var DEFAULT_STORE_LOGO_COLOR = "240";
function normalizeStoreLogoColor(value) {
  const numeric = Number.parseFloat(String(value ?? DEFAULT_STORE_LOGO_COLOR));
  if (!Number.isFinite(numeric)) return DEFAULT_STORE_LOGO_COLOR;
  return String((numeric % 360 + 360) % 360);
}

// features/keystone/utils/storeLogo.ts
var ALLOWED_ELEMENTS = /* @__PURE__ */ new Set([
  "svg",
  "g",
  "path",
  "defs",
  "lineargradient",
  "radialgradient",
  "stop",
  "clippath",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "title",
  "desc"
]);
var ALLOWED_ATTRIBUTES = /* @__PURE__ */ new Set([
  "xmlns",
  "fill",
  "fill-rule",
  "clip-rule",
  "height",
  "width",
  "viewbox",
  "d",
  "clip-path",
  "id",
  "x1",
  "x2",
  "y1",
  "y2",
  "gradientunits",
  "gradienttransform",
  "offset",
  "stop-color",
  "stop-opacity",
  "opacity",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "transform",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "points",
  "role",
  "aria-hidden",
  "aria-label",
  "preserveaspectratio"
]);
var ATTRIBUTE_PATTERN = /\s+([A-Za-z_:][\w:.-]*)\s*=\s*("[^"]*"|'[^']*')/g;
var TAG_PATTERN = /<\/?\s*([A-Za-z][\w:-]*)([^<>]*)>/g;
function sanitizeStoreLogoSvg(svg) {
  const source = svg.trim();
  if (!source.startsWith("<svg") || !source.endsWith("</svg>") || source.length > 1e5) {
    return "";
  }
  if (/<!|<\?|\b(?:javascript|data|vbscript):|\bon[a-z]+\s*=|\b(?:href|src|style)\s*=/i.test(source)) {
    return "";
  }
  let tagCount = 0;
  let match;
  TAG_PATTERN.lastIndex = 0;
  while (match = TAG_PATTERN.exec(source)) {
    tagCount += 1;
    const element = match[1].toLowerCase();
    if (!ALLOWED_ELEMENTS.has(element)) return "";
    if (match[0].startsWith("</")) continue;
    const attributes = match[2];
    let consumed = "";
    ATTRIBUTE_PATTERN.lastIndex = 0;
    let attributeMatch;
    while (attributeMatch = ATTRIBUTE_PATTERN.exec(attributes)) {
      consumed += attributeMatch[0];
      const attribute = attributeMatch[1].toLowerCase();
      const value = attributeMatch[2].slice(1, -1);
      if (!ALLOWED_ATTRIBUTES.has(attribute)) return "";
      if (attribute === "id" && !/^[A-Za-z_][\w:.-]*$/.test(value)) return "";
      if (/url\(/i.test(value) && !/^url\(#[A-Za-z_][\w:.-]*\)$/.test(value)) return "";
    }
    const remainder = attributes.replace(consumed, "").replace(/\//g, "").trim();
    if (remainder) return "";
  }
  TAG_PATTERN.lastIndex = 0;
  if (tagCount === 0 || source.replace(TAG_PATTERN, "").trim()) return "";
  return source;
}

// features/keystone/utils/paymentProviderConfig.ts
function isPaymentProviderConfigured(code) {
  if (code.startsWith("pp_stripe")) {
    return Boolean(
      (process.env.NEXT_PUBLIC_STRIPE_KEY || process.env.STRIPE_PUBLISHABLE_KEY) && process.env.STRIPE_SECRET_KEY
    );
  }
  if (code.startsWith("pp_paypal")) {
    return Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
  }
  return code === "pp_system_default" || code.startsWith("pp_manual");
}
function getPublicPaymentProviderConfig(code) {
  if (!isPaymentProviderConfigured(code)) return null;
  if (code.startsWith("pp_stripe")) {
    return {
      provider: "stripe",
      publishableKey: process.env.NEXT_PUBLIC_STRIPE_KEY || process.env.STRIPE_PUBLISHABLE_KEY || ""
    };
  }
  if (code.startsWith("pp_paypal")) {
    return {
      provider: "paypal",
      publishableKey: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || ""
    };
  }
  return null;
}

// features/lib/delivery-zones.ts
function normalizeCountryCode(value) {
  return (value || "").trim().toUpperCase();
}
function normalizePostalCode(value) {
  return (value || "").trim().toUpperCase().replace(/[\s-]+/g, "");
}
function parseDeliveryPostalCodes(value) {
  if (Array.isArray(value)) {
    return value.map((entry) => normalizePostalCode(typeof entry === "string" ? entry : "")).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map((entry) => normalizePostalCode(entry)).filter(Boolean);
  }
  return [];
}
function getUniqueDeliveryPostalCodes(value) {
  return Array.from(new Set(parseDeliveryPostalCodes(value)));
}
function normalizeDeliveryPostalCodeList(value) {
  return Array.isArray(value) || typeof value === "string" ? getUniqueDeliveryPostalCodes(value) : value;
}
function getDeliveryConfigurationError(settings) {
  if (!settings?.deliveryEnabled) return null;
  if (!/^[A-Z]{2}$/.test(normalizeCountryCode(settings.countryCode))) {
    return "Choose a valid two-letter country code before enabling delivery";
  }
  const raw = settings.deliveryPostalCodes;
  const entries = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  if (entries.length === 0) return "Add at least one explicit delivery postal code before enabling delivery";
  if (entries.length > 1e3 || entries.some((entry) => typeof entry !== "string" || !normalizePostalCode(entry) || !/^[A-Z0-9]+$/.test(normalizePostalCode(entry)) || normalizePostalCode(entry).length > 16)) {
    return "Delivery postal codes must be explicit alphanumeric codes of at most 16 characters (up to 1,000 codes)";
  }
  return null;
}
function getDeliveryEligibility(params) {
  const deliveryEnabled = Boolean(params.deliveryEnabled);
  const storeCountryCode = normalizeCountryCode(params.storeCountryCode);
  const addressCountryCode = normalizeCountryCode(params.addressCountryCode);
  const addressPostalCode = normalizePostalCode(params.addressPostalCode);
  const allowedPostalCodes = getUniqueDeliveryPostalCodes(params.deliveryPostalCodes);
  if (!deliveryEnabled) {
    return {
      eligible: false,
      reason: "delivery_disabled",
      allowedPostalCodes,
      normalizedPostalCode: addressPostalCode
    };
  }
  if (getDeliveryConfigurationError({ deliveryEnabled, countryCode: storeCountryCode, deliveryPostalCodes: params.deliveryPostalCodes })) {
    return {
      eligible: false,
      reason: "missing_delivery_zones",
      allowedPostalCodes,
      normalizedPostalCode: addressPostalCode
    };
  }
  if (!addressCountryCode || !addressPostalCode) {
    return {
      eligible: false,
      reason: "missing_address",
      allowedPostalCodes,
      normalizedPostalCode: addressPostalCode
    };
  }
  if (storeCountryCode && addressCountryCode !== storeCountryCode) {
    return {
      eligible: false,
      reason: "country_mismatch",
      allowedPostalCodes,
      normalizedPostalCode: addressPostalCode
    };
  }
  if (allowedPostalCodes.length === 0) {
    return {
      eligible: false,
      reason: "missing_delivery_zones",
      allowedPostalCodes,
      normalizedPostalCode: addressPostalCode
    };
  }
  if (!allowedPostalCodes.includes(addressPostalCode)) {
    return {
      eligible: false,
      reason: "postal_code_outside_zone",
      allowedPostalCodes,
      normalizedPostalCode: addressPostalCode
    };
  }
  return {
    eligible: true,
    reason: "eligible",
    allowedPostalCodes,
    normalizedPostalCode: addressPostalCode
  };
}

// features/keystone/models/StoreSettings.ts
function effectiveDeliverySettings(input, existing = {}) {
  return {
    deliveryEnabled: input.deliveryEnabled === void 0 ? existing.deliveryEnabled ?? true : input.deliveryEnabled,
    countryCode: input.countryCode === void 0 ? existing.countryCode ?? "US" : input.countryCode,
    deliveryPostalCodes: input.deliveryPostalCodes === void 0 ? existing.deliveryPostalCodes : input.deliveryPostalCodes
  };
}
function changesDeliveryConfig(inputData, item = {}) {
  if (inputData?.deliveryEnabled !== void 0 && Boolean(inputData.deliveryEnabled) !== Boolean(item?.deliveryEnabled)) return true;
  if (inputData?.countryCode !== void 0 && normalizeCountryCode(inputData.countryCode) !== normalizeCountryCode(item?.countryCode)) return true;
  if (inputData?.deliveryPostalCodes !== void 0) {
    const next = getUniqueDeliveryPostalCodes(inputData.deliveryPostalCodes).sort().join(",");
    const current = getUniqueDeliveryPostalCodes(item?.deliveryPostalCodes).sort().join(",");
    if (next !== current) return true;
  }
  return false;
}
function deliveryValidationError(settings) {
  return getDeliveryConfigurationError(settings);
}
var StoreSettings = (0, import_core35.list)({
  access: {
    operation: {
      query: () => true,
      // Public read for storefront
      create: permissions.canManageSettings,
      update: permissions.canManageSettings,
      delete: permissions.canManageSettings
    }
  },
  hooks: {
    resolveInput: {
      create: ({ inputData, resolvedData }) => ({
        ...resolvedData,
        deliveryEnabled: inputData?.deliveryEnabled === void 0 ? false : resolvedData.deliveryEnabled,
        deliveryPostalCodes: inputData?.deliveryPostalCodes === void 0 ? [] : normalizeDeliveryPostalCodeList(resolvedData.deliveryPostalCodes)
      }),
      update: ({ resolvedData }) => resolvedData.deliveryPostalCodes === void 0 ? resolvedData : { ...resolvedData, deliveryPostalCodes: normalizeDeliveryPostalCodeList(resolvedData.deliveryPostalCodes) }
    },
    validate: {
      create: ({ inputData, resolvedData, addValidationError }) => {
        const settings = effectiveDeliverySettings(resolvedData);
        if (inputData?.deliveryPostalCodes !== void 0) settings.deliveryPostalCodes = inputData.deliveryPostalCodes;
        const issue = deliveryValidationError(settings);
        if (issue) addValidationError(issue);
        if (settings.deliveryEnabled && (inputData?.countryCode === void 0 || inputData?.deliveryPostalCodes === void 0)) {
          addValidationError("Enabling delivery requires an explicitly submitted country and postal allowlist");
        }
      },
      update: ({ inputData, item, resolvedData, addValidationError }) => {
        if (!changesDeliveryConfig(inputData, item)) return;
        const settings = effectiveDeliverySettings(resolvedData, item);
        if (inputData?.deliveryPostalCodes !== void 0) settings.deliveryPostalCodes = inputData.deliveryPostalCodes;
        const issue = deliveryValidationError(settings);
        if (issue) addValidationError(issue);
      }
    }
  },
  isSingleton: true,
  graphql: {
    plural: "storeSettingsItems"
  },
  ui: {
    listView: {
      initialColumns: ["name", "tagline", "phone"]
    }
  },
  fields: {
    // Basic Info
    name: (0, import_fields36.text)({
      validation: { isRequired: true },
      ui: { description: "Restaurant name" }
    }),
    tagline: (0, import_fields36.text)({
      ui: { description: "Short tagline (e.g., 'Artisan Burgers & Craft Sides')" }
    }),
    logoIcon: (0, import_fields36.text)({
      defaultValue: DEFAULT_STORE_LOGO_ICON,
      ui: { description: "Sanitized SVG used by the storefront and marketplace" },
      hooks: {
        resolveInput: ({ resolvedData, fieldKey }) => {
          const value = resolvedData[fieldKey];
          if (value === void 0 || value === null || value === "") return value;
          return typeof value === "string" ? sanitizeStoreLogoSvg(value) : "";
        },
        validate: ({ inputData, resolvedData, fieldKey, addValidationError }) => {
          const submitted = inputData?.[fieldKey];
          if (typeof submitted === "string" && submitted.trim() && !resolvedData?.[fieldKey]) {
            addValidationError("Logo must be a valid, safe SVG document");
          }
        }
      }
    }),
    logoColor: (0, import_fields36.text)({
      defaultValue: DEFAULT_STORE_LOGO_COLOR,
      ui: { description: "CSS hue rotation in degrees" },
      hooks: {
        resolveInput: ({ resolvedData, fieldKey }) => {
          const value = resolvedData[fieldKey];
          return value === void 0 ? value : normalizeStoreLogoColor(value);
        }
      }
    }),
    paymentProviders: (0, import_fields36.virtual)({
      field: import_core35.graphql.field({
        type: import_core35.graphql.list(
          import_core35.graphql.object()({
            name: "RestaurantPaymentProviderConfig",
            fields: {
              provider: import_core35.graphql.field({ type: import_core35.graphql.String }),
              publishableKey: import_core35.graphql.field({ type: import_core35.graphql.String })
            }
          })
        ),
        resolve: async (_item, _args, context) => {
          const installedProviders = await context.sudo().query.PaymentProvider.findMany({
            where: { isInstalled: { equals: true } },
            query: "code"
          });
          return installedProviders.map((provider) => getPublicPaymentProviderConfig(provider.code || "")).filter((provider) => Boolean(provider));
        }
      }),
      ui: { query: "{ provider publishableKey }" }
    }),
    // Contact
    address: (0, import_fields36.text)({
      ui: { description: "Full street address" }
    }),
    phone: (0, import_fields36.text)({
      ui: { description: "Phone number" }
    }),
    email: (0, import_fields36.text)({
      ui: { description: "Contact email" }
    }),
    // Localization
    currencyCode: (0, import_fields36.text)({
      defaultValue: "USD",
      ui: { description: "ISO 4217 currency code (e.g. USD, EUR, JPY)" }
    }),
    locale: (0, import_fields36.text)({
      defaultValue: "en-US",
      ui: { description: "Locale used for formatting numbers/dates (e.g. en-US)" }
    }),
    timezone: (0, import_fields36.text)({
      defaultValue: "America/New_York",
      ui: { description: "IANA timezone (e.g. America/New_York)" }
    }),
    countryCode: (0, import_fields36.text)({
      defaultValue: "US",
      ui: { description: "Primary storefront country code (ISO 3166-1 alpha-2)" }
    }),
    // Hours (stored as JSON for flexibility)
    hours: (0, import_fields36.json)({
      defaultValue: {
        monday: "11:00 AM - 10:00 PM",
        tuesday: "11:00 AM - 10:00 PM",
        wednesday: "11:00 AM - 10:00 PM",
        thursday: "11:00 AM - 10:00 PM",
        friday: "11:00 AM - 11:00 PM",
        saturday: "10:00 AM - 11:00 PM",
        sunday: "10:00 AM - 9:00 PM"
      },
      ui: { description: "Operating hours by day of week" }
    }),
    // Tax
    taxRate: (0, import_fields36.decimal)({
      precision: 5,
      scale: 2,
      defaultValue: "8.75",
      ui: { description: "Tax rate percentage (e.g. 8.75 for 8.75%)" }
    }),
    // Delivery/Pickup Settings
    deliveryEnabled: (0, import_fields36.checkbox)({
      defaultValue: true,
      ui: { description: "Allow customers to choose delivery at checkout" }
    }),
    deliveryPostalCodes: (0, import_fields36.json)({
      defaultValue: ["11201"],
      ui: { description: "Allowed delivery ZIP/postal codes" }
    }),
    deliveryFee: (0, import_fields36.decimal)({
      precision: 10,
      scale: 2,
      defaultValue: "4.99",
      ui: { description: "Delivery fee amount" }
    }),
    deliveryMinimum: (0, import_fields36.decimal)({
      precision: 10,
      scale: 2,
      defaultValue: "15.00",
      ui: { description: "Minimum order for delivery" }
    }),
    pickupDiscount: (0, import_fields36.integer)({
      defaultValue: 10,
      ui: { description: "Pickup discount percentage" }
    }),
    estimatedDelivery: (0, import_fields36.text)({
      defaultValue: "30-45 min",
      ui: { description: "Estimated delivery time" }
    }),
    estimatedPickup: (0, import_fields36.text)({
      defaultValue: "15-20 min",
      ui: { description: "Estimated pickup time" }
    }),
    // Hero/Branding
    heroHeadline: (0, import_fields36.text)({
      defaultValue: "Fresh meals for pickup and delivery.",
      ui: { description: "Main hero headline" }
    }),
    heroSubheadline: (0, import_fields36.text)({
      defaultValue: "A modern ordering storefront with house favorites, quick pickup, and a menu built to customize.",
      ui: { description: "Hero subheadline/description" }
    }),
    heroTagline: (0, import_fields36.text)({
      defaultValue: "Made fresh daily \xB7 Ready when you are",
      ui: { description: "Small tagline above headline" }
    }),
    // Promo Banner
    promoBanner: (0, import_fields36.text)({
      defaultValue: "Free pickup discount \xB7 10% off all pickup orders",
      ui: { description: "Promotional banner text at top of page" }
    }),
    // Social/Reviews (optional display data)
    rating: (0, import_fields36.decimal)({
      precision: 2,
      scale: 1,
      defaultValue: "4.8",
      ui: { description: "Average rating to display" }
    }),
    reviewCount: (0, import_fields36.integer)({
      defaultValue: 0,
      ui: { description: "Number of reviews to display" }
    }),
    ...trackingFields
  }
});

// features/keystone/models/WaitlistEntry.ts
var import_core36 = require("@keystone-6/core");
var import_fields37 = require("@keystone-6/core/fields");
init_access();
var WaitlistEntry = (0, import_core36.list)({
  access: {
    operation: {
      query: permissions.canReadKitchen,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["customerName", "partySize", "quotedWaitTime", "status", "addedAt"]
    },
    labelField: "customerName"
  },
  fields: {
    customerName: (0, import_fields37.text)({
      validation: { isRequired: true }
    }),
    phoneNumber: (0, import_fields37.text)({
      validation: { isRequired: true },
      ui: {
        description: "Phone number for SMS notifications"
      }
    }),
    partySize: (0, import_fields37.integer)({
      validation: { isRequired: true, min: 1 },
      defaultValue: 2
    }),
    quotedWaitTime: (0, import_fields37.integer)({
      validation: { min: 0 },
      defaultValue: 15,
      ui: {
        description: "Quoted wait time in minutes"
      }
    }),
    status: (0, import_fields37.select)({
      type: "string",
      options: [
        { label: "Completed", value: "completed" },
        { label: "Waiting", value: "waiting" },
        { label: "Notified", value: "notified" },
        { label: "Seated", value: "seated" },
        { label: "Cancelled", value: "cancelled" },
        { label: "No Show", value: "no_show" }
      ],
      defaultValue: "waiting",
      ui: {
        displayMode: "segmented-control"
      }
    }),
    addedAt: (0, import_fields37.timestamp)({
      defaultValue: { kind: "now" },
      validation: { isRequired: true }
    }),
    notifiedAt: (0, import_fields37.timestamp)({
      ui: {
        description: "When the customer was notified their table is ready"
      }
    }),
    seatedAt: (0, import_fields37.timestamp)({
      ui: {
        description: "When the customer was actually seated"
      }
    }),
    notes: (0, import_fields37.text)({
      ui: {
        displayMode: "textarea",
        description: "Special requests, high chair needed, etc."
      }
    }),
    // Relationships
    table: (0, import_fields37.relationship)({
      ref: "Table",
      ui: {
        displayMode: "select",
        description: "Table assigned when seated"
      }
    }),
    addedBy: (0, import_fields37.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        labelField: "name",
        description: "Staff member who added this entry"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/Shift.ts
var import_core37 = require("@keystone-6/core");
var import_fields38 = require("@keystone-6/core/fields");
init_access();
var Shift = (0, import_core37.list)({
  access: {
    operation: {
      query: isSignedIn,
      create: () => false,
      update: () => false,
      delete: () => false
    },
    filter: { query: (args) => permissions.canReadStaff(args) || permissions.canManageStaff(args) ? true : { staff: { id: { equals: args.session?.itemId } } } }
  },
  ui: {
    listView: {
      initialColumns: ["staff", "startTime", "endTime", "role", "status"]
    }
  },
  fields: {
    startTime: (0, import_fields38.timestamp)({
      validation: { isRequired: true }
    }),
    endTime: (0, import_fields38.timestamp)({
      validation: { isRequired: true }
    }),
    role: (0, import_fields38.select)({
      type: "string",
      options: [
        { label: "Server", value: "server" },
        { label: "Bartender", value: "bartender" },
        { label: "Host", value: "host" },
        { label: "Busser", value: "busser" },
        { label: "Cook", value: "cook" },
        { label: "Dishwasher", value: "dishwasher" },
        { label: "Manager", value: "manager" }
      ],
      defaultValue: "server",
      validation: { isRequired: true }
    }),
    status: (0, import_fields38.select)({
      type: "string",
      options: [
        { label: "Scheduled", value: "scheduled" },
        { label: "Started", value: "started" },
        { label: "Completed", value: "completed" },
        { label: "No Show", value: "no_show" },
        { label: "Called Out", value: "called_out" }
      ],
      defaultValue: "scheduled"
    }),
    hourlyRate: (0, import_fields38.decimal)({
      precision: 10,
      scale: 2,
      ui: { description: "Hourly rate for this shift" }
    }),
    clockIn: (0, import_fields38.timestamp)({
      ui: { description: "Actual clock in time" }
    }),
    clockOut: (0, import_fields38.timestamp)({
      ui: { description: "Actual clock out time" }
    }),
    notes: (0, import_fields38.text)({
      ui: { displayMode: "textarea" }
    }),
    hoursWorked: (0, import_fields38.virtual)({
      field: import_core37.graphql.field({
        type: import_core37.graphql.Float,
        resolve(item) {
          if (!item.clockIn || !item.clockOut) return null;
          const start = new Date(item.clockIn);
          const end = new Date(item.clockOut);
          return Math.round((end.getTime() - start.getTime()) / 36e5 * 100) / 100;
        }
      })
    }),
    laborCost: (0, import_fields38.virtual)({
      field: import_core37.graphql.field({
        type: import_core37.graphql.Float,
        resolve(item) {
          if (!item.clockIn || !item.clockOut || !item.hourlyRate) return null;
          const start = new Date(item.clockIn);
          const end = new Date(item.clockOut);
          const hours = (end.getTime() - start.getTime()) / 36e5;
          return Math.round(hours * parseFloat(item.hourlyRate) * 100) / 100;
        }
      })
    }),
    // Relationships
    staff: (0, import_fields38.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        labelField: "name"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/TipPool.ts
var import_core38 = require("@keystone-6/core");
var import_fields39 = require("@keystone-6/core/fields");
init_access();
var TipPool = (0, import_core38.list)({
  access: {
    operation: {
      query: permissions.canReadStaff,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["date", "tipPoolType", "totalTips", "status"]
    }
  },
  fields: {
    date: (0, import_fields39.timestamp)({
      validation: { isRequired: true },
      ui: { description: "Date this tip pool is for" }
    }),
    tipPoolType: (0, import_fields39.select)({
      type: "string",
      options: [
        { label: "Individual", value: "individual" },
        { label: "Pool by Role", value: "pool_by_role" },
        { label: "House Pool", value: "house_pool" }
      ],
      defaultValue: "individual"
    }),
    totalTips: (0, import_fields39.integer)({
      defaultValue: 0,
      validation: { isRequired: true },
      ui: { description: "Total tips in cents" }
    }),
    cashTips: (0, import_fields39.integer)({
      defaultValue: 0,
      ui: { description: "Cash tips in cents" }
    }),
    creditTips: (0, import_fields39.integer)({
      defaultValue: 0,
      ui: { description: "Credit tips in cents" }
    }),
    distributions: (0, import_fields39.json)({
      ui: {
        description: "Array of { staffId, staffName, role, hoursWorked, amount }"
      }
    }),
    status: (0, import_fields39.select)({
      type: "string",
      options: [
        { label: "Open", value: "open" },
        { label: "Calculated", value: "calculated" },
        { label: "Distributed", value: "distributed" }
      ],
      defaultValue: "open"
    }),
    notes: (0, import_fields39.text)({
      ui: { displayMode: "textarea" }
    }),
    // Relationships
    createdBy: (0, import_fields39.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        labelField: "name"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/TimeEntry.ts
var import_core39 = require("@keystone-6/core");
var import_fields40 = require("@keystone-6/core/fields");
init_access();
var TimeEntry = (0, import_core39.list)({
  access: {
    operation: {
      query: isSignedIn,
      create: () => false,
      update: () => false,
      delete: () => false
    },
    filter: { query: (args) => permissions.canReadStaff(args) || permissions.canManageStaff(args) ? true : { staff: { id: { equals: args.session?.itemId } } } }
  },
  ui: {
    listView: {
      initialColumns: ["staff", "clockIn", "clockOut", "role", "hoursWorked"]
    }
  },
  fields: {
    clockIn: (0, import_fields40.timestamp)({
      validation: { isRequired: true }
    }),
    clockOut: (0, import_fields40.timestamp)(),
    role: (0, import_fields40.select)({
      type: "string",
      options: [
        { label: "Server", value: "server" },
        { label: "Bartender", value: "bartender" },
        { label: "Host", value: "host" },
        { label: "Busser", value: "busser" },
        { label: "Cook", value: "cook" },
        { label: "Dishwasher", value: "dishwasher" },
        { label: "Manager", value: "manager" }
      ],
      defaultValue: "server"
    }),
    hourlyRate: (0, import_fields40.decimal)({
      precision: 10,
      scale: 2,
      ui: { description: "Hourly rate at time of clock in" }
    }),
    tips: (0, import_fields40.decimal)({
      precision: 10,
      scale: 2,
      defaultValue: "0.00",
      ui: { description: "Tips earned during this shift" }
    }),
    breakMinutes: (0, import_fields40.decimal)({
      precision: 5,
      scale: 0,
      defaultValue: "0",
      ui: { description: "Break time in minutes" }
    }),
    notes: (0, import_fields40.text)({
      ui: { displayMode: "textarea" }
    }),
    hoursWorked: (0, import_fields40.virtual)({
      field: import_core39.graphql.field({
        type: import_core39.graphql.Float,
        resolve(item) {
          if (!item.clockIn || !item.clockOut) return null;
          const start = new Date(item.clockIn);
          const end = new Date(item.clockOut);
          const breakMins = parseFloat(item.breakMinutes || "0");
          const totalMins = (end.getTime() - start.getTime()) / 6e4 - breakMins;
          return Math.round(totalMins / 60 * 100) / 100;
        }
      })
    }),
    laborCost: (0, import_fields40.virtual)({
      field: import_core39.graphql.field({
        type: import_core39.graphql.Float,
        resolve(item) {
          if (!item.clockIn || !item.clockOut || !item.hourlyRate) return null;
          const start = new Date(item.clockIn);
          const end = new Date(item.clockOut);
          const breakMins = parseFloat(item.breakMinutes || "0");
          const hours = ((end.getTime() - start.getTime()) / 6e4 - breakMins) / 60;
          return Math.round(hours * parseFloat(item.hourlyRate) * 100) / 100;
        }
      })
    }),
    // Relationships
    staff: (0, import_fields40.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        labelField: "name"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/WasteLog.ts
var import_core40 = require("@keystone-6/core");
var import_fields41 = require("@keystone-6/core/fields");
init_access();
var WasteLog = (0, import_core40.list)({
  access: {
    operation: {
      query: permissions.canReadInventory,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: {
    listView: {
      initialColumns: ["ingredient", "quantity", "reason", "cost", "createdAt"]
    }
  },
  fields: {
    eventKey: (0, import_fields41.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    reversedAt: (0, import_fields41.timestamp)(),
    reversedBy: (0, import_fields41.relationship)({ ref: "User" }),
    reversalReason: (0, import_fields41.text)({ ui: { displayMode: "textarea" } }),
    quantity: (0, import_fields41.decimal)({
      precision: 10,
      scale: 2,
      validation: { isRequired: true },
      ui: { description: "Amount wasted" }
    }),
    reason: (0, import_fields41.select)({
      type: "string",
      options: [
        { label: "Spoilage", value: "spoilage" },
        { label: "Preparation Error", value: "preparation_error" },
        { label: "Overproduction", value: "overproduction" },
        { label: "Plate Waste", value: "plate_waste" },
        { label: "Expired", value: "expired" },
        { label: "Damaged", value: "damaged" },
        { label: "Other", value: "other" }
      ],
      defaultValue: "spoilage",
      validation: { isRequired: true }
    }),
    cost: (0, import_fields41.virtual)({
      field: import_core40.graphql.field({
        type: import_core40.graphql.Float,
        async resolve(item, args, context) {
          if (!item.ingredientId || !item.quantity) return 0;
          const ingredient = await context.sudo().query.Ingredient.findOne({
            where: { id: item.ingredientId },
            query: "costPerUnit"
          });
          if (!ingredient?.costPerUnit) return 0;
          return parseFloat(ingredient.costPerUnit) * parseFloat(item.quantity);
        }
      })
    }),
    notes: (0, import_fields41.text)({
      ui: { displayMode: "textarea" }
    }),
    // Relationships
    ingredient: (0, import_fields41.relationship)({
      ref: "Ingredient",
      ui: {
        displayMode: "select"
      }
    }),
    loggedBy: (0, import_fields41.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        labelField: "name"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/PurchaseOrder.ts
var import_core41 = require("@keystone-6/core");
var import_fields42 = require("@keystone-6/core/fields");
init_access();
var PurchaseOrder = (0, import_core41.list)({
  access: {
    filter: { update: () => ({ status: { equals: "draft" } }), delete: () => ({ status: { equals: "draft" } }) },
    operation: {
      query: permissions.canReadInventory,
      create: permissions.canManageInventory,
      update: permissions.canManageInventory,
      delete: permissions.canManageInventory
    }
  },
  ui: {
    listView: {
      initialColumns: ["poNumber", "vendor", "orderDate", "status", "totalCost"]
    },
    labelField: "poNumber"
  },
  fields: {
    poNumber: (0, import_fields42.text)({
      validation: { isRequired: true },
      isIndexed: "unique"
    }),
    orderDate: (0, import_fields42.timestamp)({
      validation: { isRequired: true },
      defaultValue: { kind: "now" }
    }),
    expectedDelivery: (0, import_fields42.timestamp)({
      ui: { description: "Expected delivery date" }
    }),
    receivedDate: (0, import_fields42.timestamp)({
      access: { create: () => false, update: () => false },
      ui: { description: "Actual received date" }
    }),
    status: (0, import_fields42.select)({
      access: { create: () => false, update: () => false },
      type: "string",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Sent", value: "sent" },
        { label: "Confirmed", value: "confirmed" },
        { label: "Shipped", value: "shipped" },
        { label: "Partially received", value: "partially_received" },
        { label: "Received", value: "received" },
        { label: "Cancelled", value: "cancelled" }
      ],
      defaultValue: "draft"
    }),
    lineItems: (0, import_fields42.json)({
      ui: {
        description: "Array of { ingredientId, ingredientName, quantity, unit, unitCost, totalCost }"
      }
    }),
    totalCost: (0, import_fields42.virtual)({
      field: import_core41.graphql.field({
        type: import_core41.graphql.Float,
        resolve(item) {
          if (!item.lineItems) return 0;
          const items = item.lineItems;
          return items.reduce((sum, li) => sum + (li.totalCost || 0), 0);
        }
      })
    }),
    notes: (0, import_fields42.text)({
      ui: { displayMode: "textarea" }
    }),
    // Relationships
    vendor: (0, import_fields42.relationship)({
      ref: "Vendor",
      ui: {
        displayMode: "select"
      }
    }),
    createdBy: (0, import_fields42.relationship)({
      ref: "User",
      ui: {
        displayMode: "select",
        labelField: "name"
      }
    }),
    ...trackingFields
  }
});

// features/keystone/models/AuditEvent.ts
var import_core42 = require("@keystone-6/core");
var import_fields43 = require("@keystone-6/core/fields");
init_access();
var AuditEvent = (0, import_core42.list)({
  access: {
    filter: { query: ({ session }) => {
      const OR = [];
      if (permissions.canManageOrders({ session })) OR.push({ AND: [{ entityType: { in: ["RestaurantOrder", "OrderItem", "Reservation", "WaitlistEntry", "RestaurantNotification", "RestaurantRewardAccount"] } }, { eventType: { not: { startsWith: "inventory." } } }] });
      if (permissions.canManagePayments({ session })) OR.push({ entityType: { in: ["Payment", "Refund", "GiftCard", "Receipt", "BusinessDay", "RestaurantRewardAccount", "ManagerApproval"] } });
      if (permissions.canManageInventory({ session })) OR.push({ entityType: { in: ["Ingredient", "PurchaseOrder", "StockMovement", "WasteLog", "Recipe"] } }, { eventType: { startsWith: "inventory." } }, { eventType: { startsWith: "operations." } });
      if (permissions.canManageStaff({ session })) OR.push({ entityType: { in: ["Shift", "TimeEntry", "TipPool", "StaffAttendance", "TimeCorrection"] } });
      if (permissions.canManageUsers({ session })) OR.push({ entityType: { equals: "CustomerPrivacy" } });
      return OR.length ? { OR } : false;
    } },
    operation: {
      query: ({ session }) => permissions.canManageOrders({ session }) || permissions.canManagePayments({ session }) || permissions.canManageInventory({ session }) || permissions.canManageStaff({ session }) || permissions.canManageUsers({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    eventKey: (0, import_fields43.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    eventType: (0, import_fields43.text)({ validation: { isRequired: true }, isIndexed: true }),
    entityType: (0, import_fields43.text)({ validation: { isRequired: true }, isIndexed: true }),
    entityId: (0, import_fields43.text)({ validation: { isRequired: true }, isIndexed: true }),
    reason: (0, import_fields43.text)({ ui: { displayMode: "textarea" } }),
    before: (0, import_fields43.json)(),
    after: (0, import_fields43.json)(),
    metadata: (0, import_fields43.json)({
      // Notification bodies may contain guest possession links. Delivery uses
      // authorized internal projections; generic audit readers never receive them.
      access: { read: ({ item }) => !String(item.eventType || "").startsWith("notification.") && !String(item.eventType || "").startsWith("guest.reservation_") }
    }),
    occurredAt: (0, import_fields43.timestamp)({ defaultValue: { kind: "now" }, isIndexed: true }),
    actor: (0, import_fields43.relationship)({ ref: "User" }),
    approver: (0, import_fields43.relationship)({ ref: "User" }),
    ...trackingFields
  }
});

// features/keystone/models/OrderAdjustment.ts
var import_core43 = require("@keystone-6/core");
var import_fields44 = require("@keystone-6/core/fields");
init_access();
var OrderAdjustment = (0, import_core43.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadOrders({ session }) || permissions.canManageOrders({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    idempotencyKey: (0, import_fields44.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    type: (0, import_fields44.select)({
      type: "string",
      options: [
        { label: "Void", value: "void" },
        { label: "Comp", value: "comp" },
        { label: "Split", value: "split" },
        { label: "Correction", value: "correction" }
      ],
      validation: { isRequired: true }
    }),
    amount: (0, import_fields44.integer)({ validation: { isRequired: true, min: 0 } }),
    reason: (0, import_fields44.text)({ validation: { isRequired: true }, ui: { displayMode: "textarea" } }),
    metadata: (0, import_fields44.json)(),
    order: (0, import_fields44.relationship)({ ref: "RestaurantOrder" }),
    orderItem: (0, import_fields44.relationship)({ ref: "OrderItem" }),
    actor: (0, import_fields44.relationship)({ ref: "User" }),
    approvedBy: (0, import_fields44.relationship)({ ref: "User" }),
    ...trackingFields
  }
});

// features/keystone/models/Receipt.ts
var import_core44 = require("@keystone-6/core");
var import_fields45 = require("@keystone-6/core/fields");
init_access();
var Receipt = (0, import_core44.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadPayments({ session }) || permissions.canManagePayments({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    receiptNumber: (0, import_fields45.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    kind: (0, import_fields45.select)({
      type: "string",
      options: [
        { label: "Sale", value: "sale" },
        { label: "Refund", value: "refund" },
        { label: "Correction", value: "correction" }
      ],
      defaultValue: "sale",
      validation: { isRequired: true }
    }),
    amount: (0, import_fields45.integer)({ validation: { isRequired: true } }),
    currencyCode: (0, import_fields45.text)({ validation: { isRequired: true } }),
    snapshot: (0, import_fields45.json)(),
    issuedAt: (0, import_fields45.timestamp)({ defaultValue: { kind: "now" }, isIndexed: true }),
    order: (0, import_fields45.relationship)({ ref: "RestaurantOrder" }),
    payment: (0, import_fields45.relationship)({ ref: "Payment" }),
    refund: (0, import_fields45.relationship)({ ref: "Refund" }),
    correctsReceipt: (0, import_fields45.relationship)({ ref: "Receipt" }),
    issuedBy: (0, import_fields45.relationship)({ ref: "User" }),
    ...trackingFields
  }
});

// features/keystone/models/Refund.ts
var import_core45 = require("@keystone-6/core");
var import_fields46 = require("@keystone-6/core/fields");
init_access();
var Refund = (0, import_core45.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadPayments({ session }) || permissions.canManagePayments({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    idempotencyKey: (0, import_fields46.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    amount: (0, import_fields46.integer)({ validation: { isRequired: true, min: 1 } }),
    currencyCode: (0, import_fields46.text)({ validation: { isRequired: true } }),
    status: (0, import_fields46.select)({
      type: "string",
      options: [
        { label: "Processing", value: "processing" },
        { label: "Succeeded", value: "succeeded" },
        { label: "Failed", value: "failed" },
        { label: "Unknown", value: "unknown" }
      ],
      defaultValue: "processing",
      validation: { isRequired: true }
    }),
    reason: (0, import_fields46.text)({ validation: { isRequired: true }, ui: { displayMode: "textarea" } }),
    providerRefundId: (0, import_fields46.text)(),
    providerData: (0, import_fields46.json)(),
    processedAt: (0, import_fields46.timestamp)(),
    payment: (0, import_fields46.relationship)({ ref: "Payment" }),
    order: (0, import_fields46.relationship)({ ref: "RestaurantOrder" }),
    requestedBy: (0, import_fields46.relationship)({ ref: "User" }),
    approvedBy: (0, import_fields46.relationship)({ ref: "User" }),
    ...trackingFields
  }
});

// features/keystone/models/PaymentWebhookEvent.ts
var import_core46 = require("@keystone-6/core");
var import_fields47 = require("@keystone-6/core/fields");
init_access();
var PaymentWebhookEvent = (0, import_core46.list)({
  access: {
    operation: {
      query: permissions.canManagePayments,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    eventKey: (0, import_fields47.text)({ validation: { isRequired: true }, isIndexed: "unique" }),
    providerCode: (0, import_fields47.text)({ validation: { isRequired: true }, isIndexed: true }),
    providerEventId: (0, import_fields47.text)({ isIndexed: true }),
    eventType: (0, import_fields47.text)({ isIndexed: true }),
    status: (0, import_fields47.select)({
      type: "string",
      options: [
        { label: "Received", value: "received" },
        { label: "Processed", value: "processed" },
        { label: "Ignored", value: "ignored" },
        { label: "Failed", value: "failed" }
      ],
      defaultValue: "received"
    }),
    payload: (0, import_fields47.json)(),
    rawBody: (0, import_fields47.text)({ ui: { displayMode: "textarea" } }),
    error: (0, import_fields47.text)({ ui: { displayMode: "textarea" } }),
    attempts: (0, import_fields47.integer)({ defaultValue: 0 }),
    receivedAt: (0, import_fields47.timestamp)({ defaultValue: { kind: "now" }, isIndexed: true }),
    processedAt: (0, import_fields47.timestamp)(),
    payment: (0, import_fields47.relationship)({ ref: "Payment" }),
    ...trackingFields
  }
});

// features/keystone/models/KitchenTicketEvent.ts
var import_core47 = require("@keystone-6/core");
var import_fields48 = require("@keystone-6/core/fields");
init_access();
var KitchenTicketEvent = (0, import_core47.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canReadKitchen({ session }) || permissions.canManageKitchen({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    eventType: (0, import_fields48.select)({
      type: "string",
      options: [
        { label: "Dispatch", value: "dispatch" },
        { label: "Delta", value: "delta" },
        { label: "Status", value: "status" },
        { label: "Item Status", value: "item_status" },
        { label: "Recall", value: "recall" },
        { label: "Cancel", value: "cancel" }
      ],
      validation: { isRequired: true }
    }),
    eventKey: (0, import_fields48.text)({ isIndexed: "unique", validation: { isRequired: true } }),
    payload: (0, import_fields48.json)(),
    occurredAt: (0, import_fields48.timestamp)({ defaultValue: { kind: "now" }, isIndexed: true }),
    ticket: (0, import_fields48.relationship)({ ref: "KitchenTicket" }),
    order: (0, import_fields48.relationship)({ ref: "RestaurantOrder" }),
    orderItem: (0, import_fields48.relationship)({ ref: "OrderItem" }),
    actor: (0, import_fields48.relationship)({ ref: "User" }),
    ...trackingFields
  }
});

// features/keystone/models/IdempotencyKey.ts
var import_core48 = require("@keystone-6/core");
var import_fields49 = require("@keystone-6/core/fields");
var IdempotencyKey = (0, import_core48.list)({
  access: {
    operation: {
      query: () => false,
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  ui: { isHidden: true },
  fields: {
    idempotencyKey: (0, import_fields49.text)({
      isIndexed: "unique",
      validation: { isRequired: true }
    }),
    requestMethod: (0, import_fields49.text)({ validation: { isRequired: true } }),
    requestParams: (0, import_fields49.json)(),
    requestPath: (0, import_fields49.text)({ validation: { isRequired: true } }),
    responseCode: (0, import_fields49.integer)(),
    responseBody: (0, import_fields49.json)(),
    recoveryPoint: (0, import_fields49.text)({
      defaultValue: "started",
      validation: { isRequired: true }
    }),
    lockedAt: (0, import_fields49.timestamp)(),
    ...trackingFields
  }
});

// features/keystone/models/ManagerApproval.ts
var import_core49 = require("@keystone-6/core");
var import_fields50 = require("@keystone-6/core/fields");
init_access();
var ManagerApproval = (0, import_core49.list)({
  access: {
    operation: {
      query: ({ session }) => permissions.canManageOrders({ session }) || permissions.canManagePayments({ session }),
      create: () => false,
      update: () => false,
      delete: () => false
    }
  },
  fields: {
    actionType: (0, import_fields50.select)({
      type: "string",
      options: [
        { label: "Void order item", value: "void_item" },
        { label: "Comp order item", value: "comp_item" },
        { label: "Void order", value: "void_order" },
        { label: "Refund payment", value: "refund_payment" }
      ],
      validation: { isRequired: true },
      isIndexed: true
    }),
    targetId: (0, import_fields50.text)({ validation: { isRequired: true }, isIndexed: true }),
    reason: (0, import_fields50.text)({ validation: { isRequired: true }, ui: { displayMode: "textarea" } }),
    amount: (0, import_fields50.integer)(),
    requestFingerprint: (0, import_fields50.text)({ validation: { isRequired: true } }),
    requestPayload: (0, import_fields50.json)(),
    status: (0, import_fields50.select)({
      type: "string",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Approved", value: "approved" },
        { label: "Rejected", value: "rejected" },
        { label: "Consumed", value: "consumed" },
        { label: "Expired", value: "expired" }
      ],
      defaultValue: "pending",
      validation: { isRequired: true },
      isIndexed: true
    }),
    requestedAt: (0, import_fields50.timestamp)({ defaultValue: { kind: "now" }, isIndexed: true }),
    approvedAt: (0, import_fields50.timestamp)(),
    consumedAt: (0, import_fields50.timestamp)(),
    expiresAt: (0, import_fields50.timestamp)({ validation: { isRequired: true }, isIndexed: true }),
    consumedEntityType: (0, import_fields50.text)(),
    consumedEntityId: (0, import_fields50.text)(),
    requestedBy: (0, import_fields50.relationship)({ ref: "User" }),
    approvedBy: (0, import_fields50.relationship)({ ref: "User" }),
    ...trackingFields
  },
  ui: { isHidden: true }
});

// features/keystone/models/WeeklyMenu.ts
var import_core50 = require("@keystone-6/core");
var import_fields51 = require("@keystone-6/core/fields");
init_access();

// features/lib/restaurant-hours.ts
var import_graphql = require("graphql");
var days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
function clockMinutes(value) {
  const m = String(value || "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const minute = Number(m[2]);
  if (minute > 59 || (m[3] ? h < 1 || h > 12 : h > 23)) return null;
  if (m[3]) h = h % 12 + (m[3].toLowerCase() === "pm" ? 12 : 0);
  return h * 60 + minute;
}
function dayRanges(value) {
  if (!value || value.enabled === false) return [];
  const ranges = typeof value === "string" ? [(() => {
    const [open, close] = value.split(/\s*[-–]\s*/);
    return { open, close };
  })()] : value.ranges || (value.open ? [value] : []);
  return ranges.map((r) => ({ open: clockMinutes(r.open), close: clockMinutes(r.close) })).filter((r) => r.open !== null && r.close !== null && r.open !== r.close);
}
function venueClock(now, timezone = "UTC") {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p2) => [p2.type, p2.value]));
  return { day: parts.weekday.toLowerCase(), minute: Number(parts.hour) * 60 + Number(parts.minute) };
}
function orderingWindow(hours, timezone, now = /* @__PURE__ */ new Date(), leadMinutes = 0) {
  const { day, minute } = venueClock(now, timezone);
  const previous = days[(days.indexOf(day) + 6) % 7];
  const today = dayRanges(hours?.[day]).some((r) => minute >= r.open && minute + leadMinutes < (r.close > r.open ? r.close : r.close + 1440));
  const overnight = dayRanges(hours?.[previous]).some((r) => r.close < r.open && minute + leadMinutes < r.close);
  return today || overnight;
}
function mealAvailable(periods, hours, timezone, now = /* @__PURE__ */ new Date()) {
  if (!Array.isArray(periods) || !periods.length || periods.includes("all_day")) return true;
  const { minute } = venueClock(now, timezone);
  const windows = hours?._ordering?.mealPeriods;
  if (!windows) return true;
  return periods.some((p2) => dayRanges(windows[p2]).some((r) => r.close > r.open ? minute >= r.open && minute < r.close : minute >= r.open || minute < r.close));
}
function nextOrderingOpening(hours, timezone, now, leadMinutes = 0) {
  const formatter = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const start = Math.floor(now.getTime() / 6e4) * 6e4 + 6e4;
  for (let offset = 0; offset < 8 * 1440; offset++) {
    const instant = new Date(start + offset * 6e4);
    const parts = Object.fromEntries(formatter.formatToParts(instant).map((p2) => [p2.type, p2.value]));
    const minute = Number(parts.hour) * 60 + Number(parts.minute);
    if (dayRanges(hours?.[parts.weekday.toLowerCase()]).some((r) => r.open === minute) && orderingWindow(hours, timezone, instant, leadMinutes)) return instant;
  }
  return null;
}
function assertOrderingAvailable(settings, item, now = /* @__PURE__ */ new Date(), options = {}) {
  if (!settings?.timezone || !settings?.hours) throw new Error("Restaurant ordering schedule is not configured");
  const lead = Number(settings.hours._ordering?.cutoffMinutes || 0);
  if (!Number.isInteger(lead) || lead < 0 || lead > 240) throw new Error("Invalid ordering cutoff configuration");
  const at = options.at ? new Date(options.at) : null;
  const openNow = orderingWindow(settings.hours, settings.timezone, now, lead);
  if (!at && !openNow && !(options.allowLater && options.hasLaterSlot)) {
    const opensAt = nextOrderingOpening(settings.hours, settings.timezone, now, lead);
    const localTime = opensAt && new Intl.DateTimeFormat("en-US", { timeZone: settings.timezone, weekday: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(opensAt);
    const later = options.hasLaterSlot ? " Choose a later pickup time to order ahead." : "";
    throw new import_graphql.GraphQLError(`${settings.name?.trim() || "The restaurant"} is closed right now.${localTime ? ` Ordering opens at ${localTime}.` : ""}${later}`, {
      extensions: { code: "RESTAURANT_CLOSED", ...opensAt ? { opensAt: opensAt.toISOString() } : {} }
    });
  }
  const serviceTime = at || (openNow ? now : null);
  if (item && serviceTime && (!mealAvailable(item.mealPeriods, settings.hours, settings.timezone, serviceTime) || !mealAvailable(item.category?.mealPeriods, settings.hours, settings.timezone, serviceTime))) {
    throw new import_graphql.GraphQLError(at ? `${item.name || "This item"} is not served at the time you chose.` : "This item is outside its menu service period.", { extensions: { code: "OUTSIDE_SERVICE_PERIOD" } });
  }
}

// features/lib/venue-time.ts
var WEEK = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
function offsetMinutes(instant, timezone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: timezone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(instant).map((p2) => [p2.type, p2.value])
  );
  const asUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
  return (asUtc - Math.floor(instant.getTime() / 1e3) * 1e3) / 6e4;
}
function venueWallClockToInstant(date, minutes, timezone) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error("Invalid date");
  const naive = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 0, minutes);
  let guess = new Date(naive - offsetMinutes(new Date(naive), timezone) * 6e4);
  guess = new Date(naive - offsetMinutes(guess, timezone) * 6e4);
  return guess;
}
function venueDateString(instant, timezone) {
  const p2 = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(instant).map((x) => [x.type, x.value]));
  return `${p2.year}-${p2.month}-${p2.day}`;
}
function addDays(date, days2) {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + days2));
  return next.toISOString().slice(0, 10);
}
function weekdayOf(date) {
  const [y, m, d] = date.split("-").map(Number);
  return WEEK[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}
function reservationSlots(input) {
  const { date, hours, timezone, partySize, duration } = input;
  const now = input.now ?? /* @__PURE__ */ new Date();
  const lead = input.leadMinutes ?? 30;
  const step = input.step ?? 30;
  const schedule = hours && typeof hours === "object" ? hours : {};
  const ranges = dayRanges(schedule[weekdayOf(date)]);
  const fits = input.tables.filter((t) => t.capacity >= partySize);
  const slots = [];
  const seen = /* @__PURE__ */ new Set();
  for (const range of ranges) {
    const close = range.close > range.open ? range.close : range.close + 1440;
    for (let minute = Math.ceil(range.open / step) * step; minute + duration <= close; minute += step) {
      if (seen.has(minute)) continue;
      seen.add(minute);
      const start = venueWallClockToInstant(date, minute, timezone);
      if (start.getTime() < now.getTime() + lead * 6e4) continue;
      const end = start.getTime() + duration * 6e4;
      const free = fits.filter((table) => {
        if (table.status === "occupied" && start.getTime() < now.getTime() + duration * 6e4) return false;
        return !input.reservations.some((r) => {
          if (r.assignedTableId !== table.id) return false;
          const rs = new Date(r.reservationDate).getTime();
          return start.getTime() < rs + Number(r.duration || 90) * 6e4 && rs < end;
        });
      });
      if (free.length) {
        const h = Math.floor(minute % 1440 / 60), m = minute % 60;
        slots.push({ time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, startsAt: start.toISOString(), tables: free.length });
      }
    }
  }
  return slots.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}
function pickTable(tables, reservations, start, duration, partySize) {
  const end = start.getTime() + duration * 6e4;
  return tables.filter((t) => t.capacity >= partySize).sort((a, b) => a.capacity - b.capacity).find((t) => !reservations.some((r) => {
    if (r.assignedTableId !== t.id) return false;
    const rs = new Date(r.reservationDate).getTime();
    return start.getTime() < rs + Number(r.duration || 90) * 6e4 && rs < end;
  })) ?? null;
}
function reservationCode(id) {
  return id.slice(-8).toUpperCase();
}

// features/lib/weekly-menu.ts
function isSaturday(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && weekdayOf(date) === "saturday";
}
function weeklyOrderingWindow(cookDate, timezone) {
  return {
    opensAt: venueWallClockToInstant(addDays(cookDate, -5), 0, timezone),
    closesAt: venueWallClockToInstant(cookDate, 0, timezone)
  };
}
function weeklyPhase(menu, timezone, now = /* @__PURE__ */ new Date()) {
  const { opensAt, closesAt } = weeklyOrderingWindow(menu.cookDate, timezone);
  if (now < opensAt) return "upcoming";
  if (now < closesAt) return "open";
  return "closed";
}
function pickCurrentWeeklyMenu(menus, timezone, now = /* @__PURE__ */ new Date()) {
  const today = venueDateString(now, timezone);
  const live = menus.filter((menu) => (menu.status || "published") === "published" && isSaturday(menu.cookDate) && menu.cookDate >= today).sort((a, b) => a.cookDate.localeCompare(b.cookDate));
  return live.find((menu) => weeklyPhase(menu, timezone, now) === "open") || live.find((menu) => weeklyPhase(menu, timezone, now) === "upcoming") || null;
}
function formatCookDay(cookDate, locale = "en-US", style = "long") {
  const [y, m, d] = cookDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    weekday: style,
    day: "numeric",
    month: style === "long" ? "long" : "short",
    timeZone: "UTC"
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
function formatWindowEdge(instant, timezone, locale = "en-US") {
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: timezone }).format(instant);
}
function weeklyStatusLine(menu, timezone, locale = "en-US", now = /* @__PURE__ */ new Date()) {
  const phase = weeklyPhase(menu, timezone, now);
  const day = formatCookDay(menu.cookDate, locale);
  const { opensAt, closesAt } = weeklyOrderingWindow(menu.cookDate, timezone);
  if (phase === "open") {
    const lastDay = new Date(closesAt.getTime() - 6e4);
    return { phase, day, text: `Ordering is open until ${formatWindowEdge(lastDay, timezone, locale)}. Meals are cooked fresh on ${day}.` };
  }
  if (phase === "upcoming") return { phase, day, text: `Ordering opens ${formatWindowEdge(opensAt, timezone, locale)}, for meals cooked on ${day}.` };
  return { phase, day, text: `Orders for ${day} are closed.` };
}

// features/keystone/models/WeeklyMenu.ts
var WeeklyMenu = (0, import_core50.list)({
  access: {
    operation: {
      query: () => true,
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts
    },
    filter: {
      // Guests only ever see published weeks; the kitchen sees drafts too.
      query: ({ session }) => permissions.canManageProducts({ session }) || permissions.canReadOrders({ session }) ? true : { status: { equals: "published" } }
    }
  },
  ui: {
    labelField: "title",
    listView: { initialColumns: ["title", "cookDate", "status"] }
  },
  hooks: {
    validate: ({ resolvedData, item, addValidationError }) => {
      const cookDate = resolvedData.cookDate ?? item?.cookDate;
      if (!isSaturday(String(cookDate || ""))) addValidationError("Cook day must be a Saturday (YYYY-MM-DD)");
    }
  },
  fields: {
    title: (0, import_fields51.text)({ validation: { isRequired: true }, ui: { description: "e.g. \u201CWeek of 19 December\u201D" } }),
    cookDate: (0, import_fields51.text)({
      isIndexed: "unique",
      validation: { isRequired: true },
      ui: { description: "The Saturday these meals are cooked (YYYY-MM-DD). Ordering runs Monday\u2013Friday before it." }
    }),
    status: (0, import_fields51.select)({
      type: "string",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" }
      ],
      defaultValue: "draft",
      validation: { isRequired: true }
    }),
    note: (0, import_fields51.text)({ ui: { displayMode: "textarea", description: "Optional message shown above the menu" } }),
    menuItems: (0, import_fields51.relationship)({ ref: "MenuItem", many: true, ui: { description: "Meals available this Saturday" } }),
    orders: (0, import_fields51.relationship)({ ref: "RestaurantOrder.weeklyMenu", many: true, ui: { createView: { fieldMode: "hidden" }, itemView: { fieldMode: "read" } } }),
    ...trackingFields
  }
});

// features/keystone/models/CookEpisode.ts
var import_core51 = require("@keystone-6/core");
var import_fields52 = require("@keystone-6/core/fields");
init_access();
var CookEpisode = (0, import_core51.list)({
  access: {
    operation: {
      query: () => true,
      create: permissions.canManageProducts,
      update: permissions.canManageProducts,
      delete: permissions.canManageProducts
    },
    filter: {
      query: ({ session }) => permissions.canManageProducts({ session }) ? true : { status: { equals: "published" } }
    }
  },
  ui: {
    labelField: "title",
    listView: { initialColumns: ["title", "season", "episodeNumber", "status"] }
  },
  fields: {
    title: (0, import_fields52.text)({ validation: { isRequired: true } }),
    season: (0, import_fields52.integer)({ defaultValue: 1, validation: { isRequired: true, min: 1 } }),
    episodeNumber: (0, import_fields52.integer)({ defaultValue: 1, validation: { isRequired: true, min: 1 } }),
    summary: (0, import_fields52.text)({ ui: { displayMode: "textarea" } }),
    steps: (0, import_fields52.text)({ ui: { displayMode: "textarea", description: "One step per line" } }),
    ingredients: (0, import_fields52.text)({ ui: { displayMode: "textarea", description: "One ingredient per line" } }),
    videoPath: (0, import_fields52.text)({ ui: { description: "Uploaded video, served from /api/media" } }),
    videoUrl: (0, import_fields52.text)({ ui: { description: "Or a YouTube / Vimeo / MP4 link" } }),
    thumbnailPath: (0, import_fields52.text)(),
    durationSeconds: (0, import_fields52.integer)(),
    status: (0, import_fields52.select)({
      type: "string",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" }
      ],
      defaultValue: "draft",
      validation: { isRequired: true }
    }),
    publishedAt: (0, import_fields52.timestamp)(),
    weeklyMenu: (0, import_fields52.relationship)({ ref: "WeeklyMenu" }),
    menuItems: (0, import_fields52.relationship)({ ref: "MenuItem", many: true, ui: { description: "Meals cooked in this episode" } }),
    ...trackingFields
  }
});

// features/keystone/models/index.ts
var models = {
  User,
  Role,
  Section,
  Floor,
  Table,
  MenuCategory,
  MenuItem,
  MenuItemImage,
  MenuItemModifier,
  RestaurantOrder,
  Address,
  OrderItem,
  OrderCourse,
  KitchenMessage,
  Recipe,
  Reservation,
  Payment,
  PaymentCollection,
  PaymentSession,
  Cart,
  CartItem,
  PaymentProvider,
  ApiKey,
  Discount,
  DiscountRule,
  GiftCard,
  GiftCardTransaction,
  KitchenStation,
  PrepStation,
  KitchenTicket,
  Vendor,
  InventoryLocation,
  Ingredient,
  StockMovement,
  StoreSettings,
  WaitlistEntry,
  Shift,
  TipPool,
  TimeEntry,
  WasteLog,
  PurchaseOrder,
  AuditEvent,
  OrderAdjustment,
  Receipt,
  Refund,
  PaymentWebhookEvent,
  KitchenTicketEvent,
  IdempotencyKey,
  ManagerApproval,
  WeeklyMenu,
  CookEpisode
};

// features/keystone/mutations/restaurantCampaigns.ts
var import_node_crypto4 = __toESM(require("node:crypto"));
init_access();
init_audit();
init_restaurantCampaigns();
init_restaurantNotifications();
init_smtp();
function authorize2(context) {
  if (!permissions.canManageUsers(context) || !permissions.canManageOrders(context)) throw new Error("User and order management are required for campaigns");
}
async function previewRestaurantCampaign(_root, _args, context) {
  authorize2(context);
  const tx = context.prisma;
  const users = await tx.user.findMany({ where: { isActive: true, staffRole: null }, orderBy: { id: "asc" }, take: 501, select: { id: true } });
  const recipients = [];
  for (const user of users.slice(0, 500)) {
    const recipient = await eligibleCampaignRecipient(tx, user.id);
    if (recipient) recipients.push(recipient);
  }
  return { recipients, examined: Math.min(users.length, 500), limited: users.length > 500, note: "Manual campaigns examine at most 500 customer accounts. Consent is checked again at queue and send." };
}
async function createRestaurantCampaign(_root, input, context) {
  authorize2(context);
  const subject = input.subject.trim(), text49 = input.text.trim(), ids = [...new Set(input.customerIds)].sort();
  if (!/^[\w-]{8,100}$/.test(input.requestKey) || !subject || subject.length > 150 || /[\r\n]/.test(subject) || text49.length < 3 || text49.length > 8e3 || !ids.length || ids.length > 100) throw new Error("Campaign requires a subject, 3\u20138000 character message and 1\u2013100 selected recipients");
  const fingerprint2 = import_node_crypto4.default.createHash("sha256").update(JSON.stringify({ subject, text: text49, ids })).digest("hex");
  return serviceTransaction(context.prisma, async (tx) => {
    const eventKey = `campaign:${input.requestKey}`;
    const prior = await tx.auditEvent.findUnique({ where: { eventKey } });
    if (prior) {
      if (prior.metadata.fingerprint !== fingerprint2) throw new Error("Campaign request key was reused with different content");
      return { id: prior.id, queued: prior.metadata.queued, suppressed: prior.metadata.suppressed };
    }
    const eligible = [];
    for (const id of ids) {
      const recipient = await eligibleCampaignRecipient(tx, id);
      if (recipient) eligible.push(recipient);
    }
    const campaign = await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey, eventType: "campaign.created", entityType: "RestaurantCampaign", entityId: input.requestKey, metadata: { fingerprint: fingerprint2, subject, text: text49, selected: ids.length, queued: eligible.length, suppressed: ids.length - eligible.length, dispatchMode: "explicit_operator" } });
    for (const recipient of eligible) await enqueueRestaurantNotification(tx, context.session?.itemId, { eventKey: `campaign-notification:${campaign.id}:${recipient.id}`, entityType: "RestaurantCampaign", entityId: campaign.id, to: recipient.email, subject, text: `${text49}

You opted in to restaurant marketing. Manage your email preferences in your restaurant account, or contact the restaurant to stop these messages.`, marketing: { customerId: recipient.id, campaignId: campaign.id, consentEventId: recipient.consentEventId } });
    return { id: campaign.id, queued: eligible.length, suppressed: ids.length - eligible.length };
  });
}
async function dispatchRestaurantCampaign(_root, { campaignId }, context, transport2 = smtpNotificationTransport) {
  authorize2(context);
  const tx = context.prisma;
  const campaign = await tx.auditEvent.findUnique({ where: { id: campaignId } });
  if (campaign?.eventType !== "campaign.created") throw new Error("Campaign not found");
  const rows = await tx.auditEvent.findMany({ where: { eventType: "notification.queued", entityType: "RestaurantCampaign", entityId: campaignId }, take: 100 });
  const outcomes = [];
  for (const row of rows) {
    const events = await tx.auditEvent.findMany({ where: { entityType: "RestaurantNotification", entityId: row.id }, take: 100 });
    const state2 = events.reduce((best, event) => Number(event.metadata?.sequence || 0) > Number(best?.metadata?.sequence || 0) ? event : best, null);
    if (!["queued", "failed"].includes(state2?.metadata?.status || "queued")) continue;
    try {
      outcomes.push(await deliverQueuedNotification(context, row.id, typeof transport2 === "function" ? transport2 : smtpNotificationTransport, false));
    } catch {
      outcomes.push({ id: row.id, status: "review_required", error: "Review the original notification attempt before retrying" });
    }
    if (outcomes.length >= 10) break;
  }
  return { campaignId, outcomes, note: "At most ten attempts per explicit dispatch; use notifications for uncertain delivery review." };
}

// features/keystone/mutations/purchaseEvidence.ts
init_access();
init_audit();

// features/keystone/utils/idempotency.ts
var import_node_crypto5 = __toESM(require("node:crypto"));
function normalize(value) {
  if (value === null || value === void 0) return null;
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Idempotency request contains a non-finite number");
    return value;
  }
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).filter(([, entry]) => entry !== void 0).sort(([left], [right]) => left.localeCompare(right)).map(([key, entry]) => [key, normalize(entry)])
    );
  }
  throw new Error(`Unsupported idempotency request value: ${typeof value}`);
}
function canonicalIdempotencyParams(params) {
  return normalize(params);
}
function idempotencyFingerprint(params) {
  return import_node_crypto5.default.createHash("sha256").update(JSON.stringify(canonicalIdempotencyParams(params))).digest("hex");
}
function storedFingerprint(requestParams) {
  const params = requestParams && typeof requestParams === "object" ? { ...requestParams } : {};
  const recorded = typeof params._fingerprint === "string" ? params._fingerprint : null;
  delete params._fingerprint;
  const calculated = idempotencyFingerprint(params);
  if (recorded && recorded !== calculated) {
    throw new Error("Stored idempotency request fingerprint is invalid");
  }
  return calculated;
}
function assertIdempotencyRequest(attempt, request) {
  const method = request.requestMethod || "POST";
  const expectedFingerprint = idempotencyFingerprint(request.requestParams);
  if (attempt.requestMethod !== method || attempt.requestPath !== request.requestPath || storedFingerprint(attempt.requestParams) !== expectedFingerprint) {
    throw new Error("Idempotency key was already used with a different request");
  }
}
async function findIdempotencyAttempt(prisma, request) {
  const key = request.key.trim();
  if (!key) throw new Error("Idempotency key is required");
  const existing = await prisma.idempotencyKey.findUnique({ where: { idempotencyKey: key } });
  if (existing) assertIdempotencyRequest(existing, { ...request, key });
  return existing;
}
async function getOrCreateIdempotencyAttempt(prisma, request) {
  const key = request.key.trim();
  if (!key) throw new Error("Idempotency key is required");
  const normalizedParams = canonicalIdempotencyParams(request.requestParams);
  const data = {
    idempotencyKey: key,
    requestMethod: request.requestMethod || "POST",
    requestPath: request.requestPath,
    requestParams: {
      ...normalizedParams,
      _fingerprint: idempotencyFingerprint(request.requestParams)
    },
    recoveryPoint: "started",
    lockedAt: /* @__PURE__ */ new Date()
  };
  const existing = await findIdempotencyAttempt(prisma, { ...request, key });
  if (existing) return { attempt: existing, replay: true };
  try {
    const attempt = await prisma.idempotencyKey.create({ data });
    return { attempt, replay: false };
  } catch (error) {
    if (error?.code !== "P2002") throw error;
    const raced = await prisma.idempotencyKey.findUnique({ where: { idempotencyKey: key } });
    if (!raced) throw error;
    assertIdempotencyRequest(raced, { ...request, key });
    return { attempt: raced, replay: true };
  }
}
async function updateIdempotencyAttempt(prisma, attemptId, recoveryPoint, responseBody, responseCode) {
  await prisma.idempotencyKey.update({
    where: { id: attemptId },
    data: {
      recoveryPoint,
      responseBody,
      responseCode,
      lockedAt: ["completed", "failed"].includes(recoveryPoint) ? null : /* @__PURE__ */ new Date()
    }
  });
}

// features/storefront/lib/currency.ts
init_currency_units();
var DEFAULT_CONFIG = {
  currencyCode: "USD",
  locale: "en-US"
};
function toMinorUnits(value, currencyCode2 = DEFAULT_CONFIG.currencyCode) {
  return majorToMinorUnits(value, currencyCode2);
}
function fromMinorUnits(value, currencyCode2 = DEFAULT_CONFIG.currencyCode) {
  return minorToMajorUnits(value, currencyCode2);
}

// features/keystone/mutations/purchaseEvidence.ts
function authorize3(context, write = true) {
  if (!(permissions.canManageInventory(context) || !write && permissions.canReadInventory(context))) throw new Error("Inventory permission required");
}
function bounded(value, label, max = 250) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error(`${label} is required and must be bounded`);
  return value.trim();
}
function money(value, allowZero = true) {
  if (!Number.isSafeInteger(value) || Number(value) < (allowZero ? 0 : 1) || Number(value) > 2147483647) throw new Error("Money must be nonnegative integer minor units");
  return Number(value);
}
function purchaseLineAmount(quantityHundredths, unitCost, currencyCode2) {
  const price = typeof unitCost === "number" ? unitCost.toFixed(6).replace(/\.?0+$/, "") || "0" : String(unitCost);
  if (!/^\d{1,9}(?:\.\d{1,6})?$/.test(price)) throw new Error("Unit cost must be nonnegative major units with at most six decimal places");
  if (typeof unitCost === "number" && Math.abs(Number(price) - unitCost) > 1e-10) throw new Error("Unit cost exceeds six-decimal pricing precision");
  const [whole, fraction = ""] = price.split(".");
  const micros = BigInt(whole) * BigInt(1e6) + BigInt(fraction.padEnd(6, "0"));
  const digits = new Intl.NumberFormat("en", { style: "currency", currency: currencyCode2 }).resolvedOptions().maximumFractionDigits ?? 2;
  const numerator = micros * BigInt(quantityHundredths) * BigInt(10 ** digits), denominator = BigInt(1e8);
  return money(Number((numerator + denominator / BigInt(2)) / denominator));
}
async function transaction(context, operation) {
  for (let attempt = 0; attempt < 4; attempt++) try {
    return await context.prisma.$transaction(operation, { isolationLevel: "Serializable" });
  } catch (error) {
    if (attempt < 3 && ["P2034", "P2002"].includes(error.code)) continue;
    throw error;
  }
}
async function evidence(tx, id) {
  const events = await tx.auditEvent.findMany({ where: { entityType: "PurchaseOrder", entityId: id, eventType: { in: ["purchase.invoice_matched", "purchase.credit_recorded"] } }, take: 10001 });
  if (events.length > 1e4) throw new Error("Purchase evidence window requires archive-aware review");
  return events;
}
function receiptBilled(events, receiptId) {
  let quantity2 = 0;
  for (const event of events) for (const line of event.after.lines) if (line.receiptId === receiptId) quantity2 += (event.eventType === "purchase.invoice_matched" ? 1 : -1) * stockHundredths(line.quantity, true);
  return quantity2;
}
function requestKey(key) {
  if (!/^[\w-]{8,100}$/.test(key || "")) throw new Error("Stable purchase evidence request key required");
  return `purchase-evidence-request:${key}`;
}
async function priorRequest(tx, key, fingerprint2) {
  const prior = await tx.auditEvent.findUnique({ where: { eventKey: requestKey(key) } });
  if (prior && prior.metadata?.fingerprint !== fingerprint2) throw new Error("Purchase request key belongs to different input");
  return prior?.after;
}
async function finish(tx, actorId, key, fingerprint2, event) {
  const result2 = { eventId: event.id, ...event.after };
  await appendAuditEventWithClient(tx, actorId, { eventKey: requestKey(key), entityType: event.entityType, entityId: event.entityId, eventType: "purchase.evidence_request", metadata: { fingerprint: fingerprint2 }, after: result2 });
  return result2;
}
async function restaurantPurchaseEvidence(_, args, context) {
  authorize3(context, false);
  return transaction(context, async (tx) => {
    const order = await tx.purchaseOrder.findUnique({ where: { id: args.id }, include: { vendor: { select: { id: true, name: true } } } });
    if (!order) throw new Error("Purchase order not found");
    const policy = await tx.auditEvent.findUnique({ where: { eventKey: `purchase-currency:${order.id}` } });
    const events = await evidence(tx, order.id);
    const receipts = await tx.stockMovement.findMany({ where: { referenceType: "PurchaseOrder", referenceId: order.id, type: "delivery" }, orderBy: { createdAt: "asc" }, take: 10001 });
    if (receipts.length > 1e4) throw new Error("Receipt window requires archive-aware review");
    return { order, currencyCode: policy?.after?.currencyCode || null, events, receipts: receipts.map((receipt) => ({ ...receipt, billedQuantity: receiptBilled(events, receipt.id) / 100, unbilledQuantity: (stockHundredths(receipt.quantity) - receiptBilled(events, receipt.id)) / 100 })), scope: "Goods invoice/credit matching; no accounts-payable transfer or tax certification" };
  });
}
async function recordRestaurantPurchaseInvoice(_, args, context) {
  authorize3(context);
  requestKey(args.idempotencyKey);
  const reference = bounded(args.reference, "Supplier invoice reference");
  if (!/^[A-Z]{3}$/.test(args.currencyCode || "")) throw new Error("Invoice currency must be a three-letter uppercase currency code");
  new Intl.NumberFormat("en", { style: "currency", currency: args.currencyCode });
  if (!Array.isArray(args.lines) || !args.lines.length || args.lines.length > 100) throw new Error("Invoice needs 1\u2013100 received-goods lines");
  const fingerprint2 = idempotencyFingerprint(args);
  return transaction(context, async (tx) => {
    const replay = await priorRequest(tx, args.idempotencyKey, fingerprint2);
    if (replay) return replay;
    const order = await tx.purchaseOrder.findUnique({ where: { id: args.id }, include: { vendor: { select: { id: true, name: true } } } });
    if (!order?.vendorId || !order.vendor) throw new Error("Purchase order and supplier evidence are required");
    const eventKey = `purchase-invoice-ref:${idempotencyFingerprint({ vendorId: order.vendorId, reference })}`;
    const duplicate = await tx.auditEvent.findUnique({ where: { eventKey } });
    if (duplicate) {
      if (duplicate.metadata?.fingerprint !== fingerprint2) throw new Error("Supplier invoice reference has already been matched");
      return finish(tx, context.session.itemId, args.idempotencyKey, fingerprint2, duplicate);
    }
    const events = await evidence(tx, order.id);
    const seen = /* @__PURE__ */ new Set(), lines = [];
    let totalMinor = 0, expectedMinor = 0, legacyCurrencyReviewed = false;
    for (const input of args.lines) {
      const receiptId = bounded(input?.receiptId, "Receipt movement ID");
      if (seen.has(receiptId)) throw new Error("Combine repeated receipt lines");
      seen.add(receiptId);
      const receipt = await tx.stockMovement.findUnique({ where: { id: receiptId } });
      if (!receipt || receipt.type !== "delivery" || receipt.referenceType !== "PurchaseOrder" || receipt.referenceId !== order.id || !receipt.ingredientId) throw new Error("Invoice line must reference this purchase order\u2019s actual receipt");
      const quantity2 = stockHundredths(input.quantity);
      const unitCost = input.unitCost !== void 0 ? input.unitCost : fromMinorUnits(money(input.unitCostMinor), args.currencyCode);
      if (receiptBilled(events, receiptId) + quantity2 > stockHundredths(receipt.quantity)) throw new Error("Invoice quantity exceeds received units remaining unmatched");
      const currency = receipt.metadata?.currencyCode;
      if (currency && currency !== args.currencyCode) throw new Error("Invoice currency differs from recorded receipt currency");
      if (!currency) legacyCurrencyReviewed = true;
      if (receipt.metadata?.unitCost == null || !Number.isFinite(Number(receipt.metadata.unitCost))) throw new Error("Receipt unit cost evidence is missing");
      const expectedUnitCost = String(receipt.metadata.unitCost);
      const amountMinor = purchaseLineAmount(quantity2, unitCost, args.currencyCode);
      const expectedAmountMinor = purchaseLineAmount(quantity2, expectedUnitCost, args.currencyCode);
      lines.push({ receiptId, ingredientId: receipt.ingredientId, quantity: quantity2 / 100, unit: receipt.metadata.unit, unitCost: String(unitCost), expectedUnitCost, amountMinor, expectedAmountMinor, lotCode: receipt.metadata?.lotCode || null });
      totalMinor += amountMinor;
      expectedMinor += expectedAmountMinor;
    }
    money(totalMinor);
    money(expectedMinor);
    const varianceMinor = totalMinor - expectedMinor;
    const hasLineVariance = lines.some((line) => Number(line.unitCost) !== Number(line.expectedUnitCost));
    if ((hasLineVariance || legacyCurrencyReviewed) && (!args.varianceReason?.trim() || args.varianceReason.length > 1e3)) throw new Error("Explain every cost variance or explicitly attest missing historical receipt currency");
    const after = { reference, vendorId: order.vendorId, vendorName: order.vendor.name, currencyCode: args.currencyCode, lines, totalMinor, expectedMinor, varianceMinor, legacyCurrencyReviewed, invoiceScope: "received-goods-excluding-tax-and-freight", status: hasLineVariance ? "matched_with_explained_variance" : "matched" };
    const event = await appendAuditEventWithClient(tx, context.session.itemId, { eventKey, entityType: "PurchaseOrder", entityId: order.id, eventType: "purchase.invoice_matched", reason: args.varianceReason || "", after, metadata: { fingerprint: fingerprint2 } });
    return finish(tx, context.session.itemId, args.idempotencyKey, fingerprint2, event);
  });
}
async function recordRestaurantPurchaseCredit(_, args, context) {
  authorize3(context);
  requestKey(args.idempotencyKey);
  const reference = bounded(args.reference, "Supplier credit reference"), reason = bounded(args.reason, "Credit/correction reason", 1e3);
  if (!Array.isArray(args.lines) || !args.lines.length || args.lines.length > 100) throw new Error("Credit needs 1\u2013100 invoice lines");
  const fingerprint2 = idempotencyFingerprint(args);
  return transaction(context, async (tx) => {
    const replay = await priorRequest(tx, args.idempotencyKey, fingerprint2);
    if (replay) return replay;
    const invoice = await tx.auditEvent.findUnique({ where: { id: args.invoiceId } });
    if (!invoice || invoice.entityId !== args.id || invoice.eventType !== "purchase.invoice_matched") throw new Error("Invoice must belong to this purchase order");
    const eventKey = `purchase-credit-ref:${idempotencyFingerprint({ vendorId: invoice.after.vendorId, reference })}`;
    const duplicate = await tx.auditEvent.findUnique({ where: { eventKey } });
    if (duplicate) {
      if (duplicate.metadata?.fingerprint !== fingerprint2) throw new Error("Supplier credit reference already recorded");
      return finish(tx, context.session.itemId, args.idempotencyKey, fingerprint2, duplicate);
    }
    const priorCredits = (await evidence(tx, args.id)).filter((event2) => event2.eventType === "purchase.credit_recorded" && event2.after.invoiceId === invoice.id);
    const seen = /* @__PURE__ */ new Set(), lines = [];
    let totalMinor = 0;
    for (const input of args.lines) {
      if (!Number.isSafeInteger(input?.invoiceLineIndex) || input.invoiceLineIndex < 0 || seen.has(input.invoiceLineIndex)) throw new Error("Credit requires distinct original invoice line indexes");
      seen.add(input.invoiceLineIndex);
      const original = invoice.after.lines[input.invoiceLineIndex];
      if (!original) throw new Error("Original invoice line missing");
      const quantity2 = stockHundredths(input.quantity, true), amountMinor = money(input.amountMinor, false);
      const prior = priorCredits.flatMap((event2) => event2.after.lines).filter((line) => line.invoiceLineIndex === input.invoiceLineIndex);
      const alreadyQuantity = prior.reduce((sum, line) => sum + stockHundredths(line.quantity, true), 0), alreadyAmount = prior.reduce((sum, line) => sum + line.amountMinor, 0);
      if (quantity2 + alreadyQuantity > stockHundredths(original.quantity) || amountMinor + alreadyAmount > original.amountMinor) throw new Error("Credit exceeds uncredited original invoice quantity or amount");
      const remainingQuantity = stockHundredths(original.quantity) - alreadyQuantity, remainingAmount = original.amountMinor - alreadyAmount;
      if (quantity2 > 0 && amountMinor !== Number((BigInt(remainingAmount) * BigInt(quantity2) + BigInt(Math.floor(remainingQuantity / 2))) / BigInt(remainingQuantity))) throw new Error("Quantity credits must proportionally reverse the remaining invoiced amount; use zero quantity for a price-only credit");
      lines.push({ invoiceLineIndex: input.invoiceLineIndex, receiptId: original.receiptId, ingredientId: original.ingredientId, quantity: quantity2 / 100, amountMinor, unit: original.unit });
      totalMinor += amountMinor;
    }
    money(totalMinor);
    const after = { invoiceId: invoice.id, reference, vendorId: invoice.after.vendorId, currencyCode: invoice.after.currencyCode, lines, totalMinor, status: "credit_recorded", stockEffect: "none; financial quantity credit permits a separately matched corrected invoice" };
    const event = await appendAuditEventWithClient(tx, context.session.itemId, { eventKey, entityType: "PurchaseOrder", entityId: args.id, eventType: "purchase.credit_recorded", reason, after, metadata: { fingerprint: fingerprint2 } });
    return finish(tx, context.session.itemId, args.idempotencyKey, fingerprint2, event);
  });
}
async function restaurantIngredientLots(_, args, context) {
  authorize3(context, false);
  return transaction(context, async (tx) => {
    const ingredient = await tx.ingredient.findUnique({ where: { id: args.ingredientId } });
    if (!ingredient) throw new Error("Ingredient not found");
    const result2 = await readStockLots(tx, ingredient.id);
    return { ingredient, ...result2, untrackedQuantity: Number(ingredient.currentStock || 0) - result2.lots.reduce((sum, lot) => sum + lot.remainingQuantity, 0), scope: "Recorded FEFO allocation; physical batch selection must be verified by the operator" };
  });
}
async function setRestaurantLotHold(_, args, context) {
  authorize3(context);
  requestKey(args.idempotencyKey);
  const reason = bounded(args.reason, "Lot hold/release reason", 1e3), fingerprint2 = idempotencyFingerprint(args);
  return transaction(context, async (tx) => {
    const replay = await priorRequest(tx, args.idempotencyKey, fingerprint2);
    if (replay) return replay;
    const receipt = await tx.stockMovement.findUnique({ where: { id: args.receiptId } });
    if (!receipt || !receipt.metadata?.lotCode || receipt.type !== "delivery") throw new Error("Original received lot is required");
    const history = await tx.auditEvent.findMany({ where: { entityType: "StockLot", entityId: receipt.id, eventType: "inventory.lot_hold" }, take: 10001 });
    if (history.length > 1e4) throw new Error("Lot hold history requires review");
    const revision = Math.max(0, ...history.map((event2) => Number(event2.after.revision))) + 1;
    const event = await appendAuditEventWithClient(tx, context.session.itemId, { eventKey: `stock-lot:hold:${receipt.id}:${revision}`, entityType: "StockLot", entityId: receipt.id, eventType: "inventory.lot_hold", reason, after: { receiptId: receipt.id, onHold: args.onHold, revision } });
    return finish(tx, context.session.itemId, args.idempotencyKey, fingerprint2, event);
  });
}

// features/keystone/mutations/checkAllocation.ts
init_access();

// features/keystone/utils/checkAllocations.ts
async function getActiveCheckAllocation(tx, orderId) {
  const member = await tx.orderAdjustment.findFirst({ where: { orderId, idempotencyKey: { startsWith: "equal-check-member:" } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
  if (!member?.metadata?.groupId) return null;
  const groupId = member.metadata.groupId;
  if (await tx.orderAdjustment.findUnique({ where: { idempotencyKey: `equal-check-recombined:${groupId}` } })) return null;
  const group = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: groupId } });
  if (!group?.metadata?.memberOrderIds?.includes(orderId)) throw new Error("Financial check allocation is inconsistent; review its ledger");
  const data = group.metadata, ordinal = data.memberOrderIds.indexOf(orderId);
  return {
    groupId,
    sourceOrderId: data.sourceOrderId,
    sourceOrderNumber: data.sourceOrderNumber,
    memberOrderIds: data.memberOrderIds,
    ordinal: ordinal + 1,
    guestCount: data.memberOrderIds.length,
    originalTotals: data.originalTotals,
    allocatedTotals: data.allocations[ordinal],
    sourceItems: data.sourceItems
  };
}
async function assertNoActiveCheckAllocation(tx, orderId) {
  if (await getActiveCheckAllocation(tx, orderId)) throw new Error("Recombine the independent equal checks before changing their charges, items or cancellation state");
}
function cents(value) {
  const number = Number(value || 0);
  if (!Number.isSafeInteger(number) || number < 0) throw new Error("Check charges must be nonnegative whole cents");
  return number;
}
function weighted(amount, weights) {
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  if (!totalWeight) {
    if (amount) throw new Error("Cannot allocate charges across zero balances");
    return weights.map(() => 0);
  }
  const quotients = weights.map((value) => amount * value / totalWeight);
  const result2 = quotients.map(Math.floor);
  let remainder = amount - result2.reduce((sum, value) => sum + value, 0);
  const order = quotients.map((value, index) => ({ index, fraction: value - result2[index] })).sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (const item of order) if (remainder-- > 0) result2[item.index]++;
  return result2;
}
function allocateEqualCheckCharges(input, count) {
  if (!Number.isInteger(count) || count < 2 || count > 20) throw new Error("Choose between two and twenty independent checks");
  const original = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, cents(value)]));
  if (original.total < count || original.discount > original.subtotal || original.subtotal + original.tax + original.tip + original.deliveryCharge - original.discount !== original.total) throw new Error("Check charges must reconcile with at least one cent per guest");
  const totals = Array.from({ length: count }, (_, index) => Math.floor(original.total / count) + (index < original.total % count ? 1 : 0));
  const remaining = [...totals];
  const parts = {};
  for (const field of ["tax", "tip", "deliveryCharge", "subtotal"]) {
    const amount = field === "subtotal" ? original.subtotal - original.discount : original[field];
    parts[field] = weighted(amount, remaining);
    parts[field].forEach((value, index) => {
      remaining[index] -= value;
    });
  }
  const discounts = weighted(original.discount, totals);
  return totals.map((total, index) => ({ subtotal: parts.subtotal[index] + discounts[index], tax: parts.tax[index], tip: parts.tip[index], deliveryCharge: parts.deliveryCharge[index], discount: discounts[index], total }));
}

// features/keystone/mutations/checkAllocation.ts
async function restaurantCheckAllocation(_, { orderId }, context) {
  if (!(permissions.canReadOrders(context) || permissions.canManageOrders(context) || permissions.canReadPayments(context) || permissions.canManagePayments(context))) throw new Error("Not authorized");
  return getActiveCheckAllocation(context.prisma, orderId);
}

// features/keystone/mutations/stockTransfer.ts
init_access();
init_audit();
var import_node_crypto6 = require("node:crypto");
async function transferRestaurantStock(_, args, context) {
  if (!permissions.canManageInventory(context)) throw new Error("Not authorized");
  if (args.fromId === args.toId || !Number.isFinite(args.quantity) || args.quantity <= 0 || args.quantity > 999999 || Math.abs(args.quantity * 100 - Math.round(args.quantity * 100)) > 1e-6 || args.reason.trim().length < 3 || !/^[\w-]{8,100}$/.test(args.idempotencyKey)) throw new Error("Distinct stock records, precise positive quantity, reason and stable key required");
  const key = `stock-transfer:${args.idempotencyKey}`, fingerprint2 = (0, import_node_crypto6.createHash)("sha256").update(JSON.stringify(args)).digest("hex");
  return context.prisma.$transaction(async (tx) => {
    const prior = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (prior) {
      if (prior.metadata?.fingerprint !== fingerprint2) throw new Error("Transfer key reused");
      return prior.after;
    }
    const from = await tx.ingredient.findUnique({ where: { id: args.fromId }, include: { location: true } });
    const to = await tx.ingredient.findUnique({ where: { id: args.toId }, include: { location: true } });
    if (!from || !to || !from.sku?.trim() || from.sku !== to.sku) throw new Error("Transfer requires matching nonempty SKU stock records");
    if (!from.location?.isActive || !to.location?.isActive) throw new Error("Both storage locations must be active");
    if (Number(from.currentStock) < args.quantity) throw new Error("Insufficient source stock");
    const converted = stockQuantity(args.quantity, from.unit, to.unit);
    if (Math.abs(converted * 100 - Math.round(converted * 100)) > 1e-6) throw new Error("Transfer loses stock precision; use compatible base stock units");
    const after = { fromId: from.id, toId: to.id, sku: from.sku, fromLocationId: from.locationId, toLocationId: to.locationId, sourceQuantity: args.quantity, targetQuantity: converted, sourceUnit: from.unit, targetUnit: to.unit };
    const movements = [];
    for (const [ingredient, quantity2, side] of [[from, -args.quantity, "out"], [to, converted, "in"]]) {
      movements.push(await tx.stockMovement.create({ data: { eventKey: `${key}:${side}`, type: "adjustment", ingredientId: ingredient.id, quantity: quantity2.toFixed(2), referenceType: "StockTransfer", referenceId: key, reason: args.reason, createdById: context.session?.itemId, metadata: after } }));
    }
    await transferStockLots(tx, movements[0], movements[1], from, to, context.session?.itemId);
    await tx.ingredient.update({ where: { id: from.id }, data: { currentStock: (Number(from.currentStock) - args.quantity).toFixed(2) } });
    await tx.ingredient.update({ where: { id: to.id }, data: { currentStock: (Number(to.currentStock) + converted).toFixed(2) } });
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "inventory.stock_transfer", entityType: "StockMovement", entityId: key, reason: args.reason, after, metadata: { fingerprint: fingerprint2 } });
    return after;
  }, { isolationLevel: "Serializable" });
}

// features/keystone/mutations/operationsRecovery.ts
init_access();

// features/keystone/utils/orderCompletion.ts
init_audit();
function cents2(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}
async function finalizePaidOrderWithClient(prisma, orderId, actorId) {
  const order = await prisma.restaurantOrder.findUnique({
    where: { id: orderId },
    include: { payments: { select: { amount: true, status: true, refundedAmount: true } } }
  });
  if (!order) throw new Error("Order not found");
  const paid = order.payments.filter((payment) => ["succeeded", "partially_refunded", "refunded"].includes(payment.status)).reduce((sum, payment) => sum + Math.max(0, cents2(payment.amount) - cents2(payment.refundedAmount)), 0);
  if (paid < cents2(order.total)) return false;
  if (order.status === "cancelled") throw new Error("A cancelled order cannot accept settlement");
  await appendAuditEventWithClient(prisma, actorId, {
    eventKey: `order-paid:${orderId}`,
    eventType: "order.paid",
    entityType: "RestaurantOrder",
    entityId: orderId,
    after: { serviceStatus: order.status, paid, total: order.total }
  });
  return true;
}
async function reconcileCompletedOrderOperations(orderId, context) {
  const order = await context.sudo().query.RestaurantOrder.findOne({
    where: { id: orderId },
    query: "id status tables { id }"
  });
  if (!order || !["completed", "cancelled"].includes(order.status)) return;
  for (const [operation, run] of [
    ["kitchen", () => syncKitchenTicketsForOrder(orderId, context)],
    ["inventory", () => depleteInventoryForCompletedOrder(orderId, context)],
    ["tables", () => reconcileClosedOrderTables(orderId, context)]
  ]) {
    try {
      await run();
      await appendAuditEvent(context, { eventType: "operations.reconciled", entityType: "RestaurantOrder", entityId: orderId, after: { operation } });
    } catch (error) {
      await appendAuditEvent(context, { eventType: "operations.recovery_required", entityType: "RestaurantOrder", entityId: orderId, after: { operation, error: error instanceof Error ? error.message : "Operation failed" } });
    }
  }
}
async function finalizePaidOrder(orderId, context) {
  const finalized = await context.prisma.$transaction(
    (tx) => finalizePaidOrderWithClient(tx, orderId, context.session?.itemId),
    { isolationLevel: "Serializable" }
  );
  if (finalized) await reconcileCompletedOrderOperations(orderId, context);
  return finalized;
}

// features/keystone/mutations/operationsRecovery.ts
function inventoryManager(context) {
  if (!permissions.canManageInventory({ session: context.session })) throw new Error("Not authorized to recover operations");
}
async function restaurantOperationsRecovery(_, _args, context) {
  inventoryManager(context);
  const seen = /* @__PURE__ */ new Set(), pending = [];
  let cursor;
  for (; ; ) {
    const events = await context.prisma.auditEvent.findMany({ where: { eventType: { in: ["operations.recovery_required", "operations.reconciled"] } }, orderBy: [{ occurredAt: "desc" }, { id: "desc" }], take: 1e3, ...cursor ? { cursor: { id: cursor }, skip: 1 } : {} });
    for (const event of events) {
      const key = `${event.entityId}:${event.after?.operation}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (event.eventType === "operations.recovery_required") pending.push({ orderId: event.entityId, operation: event.after?.operation, error: event.after?.error, at: event.occurredAt });
    }
    if (events.length < 1e3) break;
    cursor = events[events.length - 1].id;
  }
  return pending;
}
async function retryRestaurantOperations(_, { orderId }, context) {
  inventoryManager(context);
  await reconcileCompletedOrderOperations(orderId, context);
  return restaurantOperationsRecovery(null, null, context);
}
async function reviewLegacyRestaurantRecipes(_, { orderId, reason }, context) {
  inventoryManager(context);
  const result2 = await reviewLegacyOrderRecipes(orderId, reason, context);
  await reconcileCompletedOrderOperations(orderId, context);
  return result2;
}

// features/keystone/mutations/attendance.ts
init_access();
init_audit();

// features/lib/financial-ledger.ts
function money2(value) {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error("Amount must be a nonnegative integer in minor units");
  return amount;
}
var settledStatuses = ["succeeded", "partially_refunded", "refunded"];
function tenderTotals(payments, refunds) {
  const byMethod = {};
  for (const p2 of payments) {
    if (!settledStatuses.includes(p2.status)) continue;
    const row = byMethod[p2.paymentMethod] ||= { gross: 0, refunds: 0, net: 0, tips: 0 };
    row.gross += money2(p2.amount);
    row.tips += money2(p2.tipAmount || 0);
  }
  for (const r of refunds) {
    if (r.status !== "succeeded") continue;
    const method = r.payment?.paymentMethod || "unknown";
    const row = byMethod[method] ||= { gross: 0, refunds: 0, net: 0, tips: 0 };
    row.refunds += money2(r.amount);
    row.tips -= money2(r.providerData?.refundedTipAmount || 0);
  }
  for (const row of Object.values(byMethod)) row.net = row.gross - row.refunds;
  return byMethod;
}
function businessDate(now, timezone, cutoffMinutes = 0) {
  if (!Number.isInteger(cutoffMinutes) || cutoffMinutes < 0 || cutoffMinutes >= 1440) throw new Error("Invalid business-day cutoff");
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p2) => [p2.type, p2.value]));
  const date = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  if (Number(parts.hour) * 60 + Number(parts.minute) < cutoffMinutes) date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}
function businessDayStart(date, timezone, cutoffMinutes) {
  const center = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(center)) throw new Error("Invalid business date");
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  let exact, fallback;
  for (let t = center - 18 * 36e5; t <= center + 42 * 36e5; t += 6e4) {
    const p2 = Object.fromEntries(formatter.formatToParts(new Date(t)).map((part) => [part.type, part.value]));
    if (`${p2.year}-${p2.month}-${p2.day}` !== date) continue;
    const minute = Number(p2.hour) * 60 + Number(p2.minute);
    if (minute === cutoffMinutes) exact = new Date(t);
    if (!fallback && minute >= cutoffMinutes) fallback = new Date(t);
  }
  if (!exact && !fallback) throw new Error("Business cutoff could not be resolved");
  return exact || fallback;
}

// features/keystone/utils/attendance.ts
init_audit();
function latestAttendanceState(events) {
  return events.reduce((state2, event) => Number(event.after?.revision) > state2.revision ? event.after : state2, { revision: 0 });
}
async function readAttendanceState(tx, entryId) {
  return latestAttendanceState(await tx.auditEvent.findMany({ where: { entityType: "TimeEntry", entityId: entryId, eventType: "attendance.state" }, take: 2e3 }));
}
function paidHours(entry) {
  if (!entry.clockIn || !entry.clockOut) return 0;
  return Math.max(0, (new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime()) / 36e5 - Number(entry.breakMinutes || 0) / 60);
}
function validateTimeWindow(clockIn, clockOut, breaks) {
  const start = new Date(String(clockIn));
  const end = new Date(String(clockOut));
  const breakMinutes = Number(breaks);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || end.getTime() - start.getTime() > 48 * 36e5) throw new Error("Time entry must span more than zero and at most 48 hours");
  if (!Number.isSafeInteger(breakMinutes) || breakMinutes < 0 || breakMinutes * 6e4 > end.getTime() - start.getTime()) throw new Error("Invalid unpaid break minutes");
  return { clockIn: start, clockOut: end, breakMinutes: String(breakMinutes) };
}
async function writeAttendanceState(tx, actorId, entryId, previous, patch) {
  const state2 = { ...previous, ...patch, revision: previous.revision + 1 };
  await appendAuditEventWithClient(tx, actorId, { eventKey: `attendance:state:${entryId}:${state2.revision}`, eventType: "attendance.state", entityType: "TimeEntry", entityId: entryId, after: state2 });
  return state2;
}
async function attendanceTransaction(context, actorId, key, request, execute) {
  if (!/^[A-Za-z0-9:_-]{8,160}$/.test(key || "")) throw new Error("A stable attendance request key is required");
  const eventKey = `attendance:request:${actorId}:${key}`;
  const fingerprint2 = idempotencyFingerprint(request);
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await context.prisma.$transaction(async (tx) => {
        const previous = await tx.auditEvent.findUnique({ where: { eventKey } });
        if (previous) {
          if (previous.metadata?.fingerprint !== fingerprint2) throw new Error("Attendance request key belongs to different input");
          return previous.after;
        }
        const result2 = await execute(tx);
        await appendAuditEventWithClient(tx, actorId, { eventKey, eventType: "attendance.request", entityType: "TimeEntry", entityId: result2.entryId || result2.requestId || actorId, metadata: { fingerprint: fingerprint2 }, after: result2 });
        return result2;
      }, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt < 3 && ["P2034", "P2002"].includes(error?.code)) continue;
      throw error;
    }
  }
}
async function attendanceDateRange(tx, fromDate, toDate) {
  if (!fromDate && !toDate) return null;
  if (!fromDate || !toDate || !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate)) throw new Error("Select both attendance dates");
  const first = /* @__PURE__ */ new Date(`${fromDate}T00:00:00Z`), last = /* @__PURE__ */ new Date(`${toDate}T00:00:00Z`);
  if (!Number.isFinite(first.getTime()) || !Number.isFinite(last.getTime()) || first.toISOString().slice(0, 10) !== fromDate || last.toISOString().slice(0, 10) !== toDate || last < first || last.getTime() - first.getTime() > 366 * 864e5) throw new Error("Attendance range must be valid and at most one year");
  const settings = await tx.storeSettings.findUnique({ where: { id: 1 } });
  const boundary = async (day) => {
    const events = await tx.auditEvent.findMany({ where: { entityType: "BusinessDay", eventType: "business_day.opened", entityId: { lte: day } }, orderBy: { entityId: "desc" }, take: 1 });
    const policy = events[0]?.after;
    return businessDayStart(day, policy?.timezone || settings?.timezone || "America/New_York", policy?.cutoffMinutes || 0);
  };
  last.setUTCDate(last.getUTCDate() + 1);
  return { gte: await boundary(fromDate), lt: await boundary(last.toISOString().slice(0, 10)) };
}

// features/keystone/mutations/attendance.ts
async function staffPrincipal(context, readOnly = false) {
  if (!isSignedIn({ session: context.session })) throw new Error("Staff session required");
  const actor = await context.prisma.user.findUnique({ where: { id: context.session.itemId } });
  if (!actor?.isActive || !actor.staffRole && !permissions.canManageStaff({ session: context.session }) && !(readOnly && permissions.canReadStaff({ session: context.session }))) throw new Error("Active staff record required");
  return actor;
}
async function restaurantAttendance(_root, args, context) {
  const actor = await staffPrincipal(context, true);
  const manager = permissions.canManageStaff({ session: context.session });
  const skip = args.skip ?? 0, take = args.take ?? 100;
  if (!Number.isSafeInteger(skip) || skip < 0 || !Number.isSafeInteger(take) || take < 1 || take > 200) throw new Error("Invalid attendance page");
  const window = await attendanceDateRange(context.prisma, args.fromDate, args.toDate);
  const where = { ...manager || permissions.canReadStaff({ session: context.session }) ? {} : { staffId: actor.id }, ...window ? { clockIn: window } : {} };
  const page = await context.prisma.timeEntry.findMany({ where, orderBy: [{ clockIn: "desc" }, { id: "desc" }], skip, take: take + 1, include: { staff: { select: { id: true, name: true } } } });
  const entries = page.slice(0, take);
  const enriched = [];
  for (const entry of entries) {
    const state2 = await readAttendanceState(context.prisma, entry.id);
    const corrections = await context.prisma.auditEvent.findMany({ where: { entityType: "TimeEntry", entityId: entry.id, eventType: "attendance.correction_requested" }, take: 20, orderBy: { occurredAt: "desc" } });
    const pending = [];
    for (const correction of corrections) if (!await context.prisma.auditEvent.findUnique({ where: { eventKey: `attendance:correction-approved:${correction.id}` } })) pending.push({ id: correction.id, actorId: correction.actorId, reason: correction.reason, proposed: correction.after });
    enriched.push({ ...entry, state: state2, paidHours: paidHours(entry), corrections: pending });
  }
  const activeEntry = await context.prisma.timeEntry.findFirst({ where: { staffId: actor.id, clockOut: null } });
  if (activeEntry) activeEntry.state = await readAttendanceState(context.prisma, activeEntry.id);
  return { activeEntry, actorId: actor.id, canManageStaff: manager, entries: enriched, hasMore: page.length > take, skip, take, windowStart: window?.gte.toISOString(), windowEnd: window?.lt.toISOString() };
}
async function recordRestaurantAttendance(_root, args, context) {
  const actor = await staffPrincipal(context);
  if (args.paidBreak && !permissions.canManageStaff({ session: context.session })) throw new Error("Paid-break classification requires staff management approval");
  return attendanceTransaction(context, actor.id, args.idempotencyKey, args, async (tx) => {
    const now = /* @__PURE__ */ new Date();
    if (args.action === "clock_in") {
      const open = await tx.timeEntry.findFirst({ where: { staffId: actor.id, clockOut: null } });
      if (open) throw new Error("You already have an open time entry");
      const shift = args.shiftId ? await tx.shift.findUnique({ where: { id: args.shiftId } }) : await tx.shift.findFirst({ where: { staffId: actor.id, status: "scheduled", startTime: { lte: now }, endTime: { gt: now } }, orderBy: { startTime: "asc" } });
      if (args.shiftId && (!shift || shift.staffId !== actor.id || shift.status !== "scheduled")) throw new Error("Scheduled shift does not belong to you or has already started");
      const entry2 = await tx.timeEntry.create({ data: { staffId: actor.id, clockIn: now, hourlyRate: shift?.hourlyRate || actor.hourlyRate, role: shift?.role || (actor.staffRole === "admin" ? "manager" : actor.staffRole === "chef" ? "cook" : actor.staffRole) || "manager", breakMinutes: "0" } });
      const state2 = await writeAttendanceState(tx, actor.id, entry2.id, { revision: 0 }, { shiftId: shift?.id || null, attested: false, approved: false });
      if (shift) await tx.shift.updateMany({ where: { id: shift.id, status: "scheduled" }, data: { status: "started", clockIn: now } });
      return { entryId: entry2.id, state: state2 };
    }
    const entry = await tx.timeEntry.findUnique({ where: { id: args.entryId || "" } });
    if (!entry) throw new Error("Time entry not found");
    const manager = permissions.canManageStaff({ session: context.session });
    if (args.action === "approve_time") {
      if (!manager || entry.staffId === actor.id) throw new Error("A different staff manager must approve time");
    } else if (entry.staffId !== actor.id) throw new Error("Time entry belongs to another employee");
    const previous = await readAttendanceState(tx, entry.id);
    if (args.action === "approve_time") {
      if (!entry.clockOut || !previous.attested) throw new Error("Employee must close and attest time before approval");
      const state2 = previous.approved ? previous : await writeAttendanceState(tx, actor.id, entry.id, previous, { approved: true });
      return { entryId: entry.id, state: state2 };
    }
    if (args.action === "attest") {
      if (!entry.clockOut) throw new Error("Close the time entry before attesting");
      const state2 = previous.attested ? previous : await writeAttendanceState(tx, actor.id, entry.id, previous, { attested: true, approved: false });
      return { entryId: entry.id, state: state2 };
    }
    if (entry.clockOut) throw new Error("Closed time requires an approved correction");
    if (args.action === "start_break") {
      if (previous.breakStartedAt) throw new Error("A break is already in progress");
      const state2 = await writeAttendanceState(tx, actor.id, entry.id, previous, { breakStartedAt: now.toISOString(), paidBreak: Boolean(args.paidBreak), attested: false, approved: false });
      return { entryId: entry.id, state: state2 };
    }
    if (args.action === "end_break") {
      if (!previous.breakStartedAt) throw new Error("No break is in progress");
      const minutes = Math.max(0, Math.round((now.getTime() - new Date(previous.breakStartedAt).getTime()) / 6e4));
      await tx.timeEntry.update({ where: { id: entry.id }, data: { breakMinutes: String(Number(entry.breakMinutes || 0) + (previous.paidBreak ? 0 : minutes)) } });
      const state2 = await writeAttendanceState(tx, actor.id, entry.id, previous, { breakStartedAt: null, paidBreak: false });
      return { entryId: entry.id, state: state2 };
    }
    if (args.action === "clock_out") {
      if (previous.breakStartedAt) throw new Error("End your break before clocking out");
      validateTimeWindow(entry.clockIn, now, entry.breakMinutes || 0);
      await tx.timeEntry.update({ where: { id: entry.id }, data: { clockOut: now } });
      if (previous.shiftId) await tx.shift.updateMany({ where: { id: previous.shiftId, status: "started" }, data: { status: "completed", clockOut: now } });
      const state2 = await writeAttendanceState(tx, actor.id, entry.id, previous, { attested: false, approved: false });
      return { entryId: entry.id, state: state2 };
    }
    throw new Error("Unknown attendance action");
  });
}
async function requestRestaurantTimeCorrection(_root, args, context) {
  const actor = await staffPrincipal(context);
  if (!args.reason?.trim() || args.reason.length > 1e3) throw new Error("A correction reason is required");
  const proposed = validateTimeWindow(args.clockIn, args.clockOut, args.breakMinutes);
  return attendanceTransaction(context, actor.id, args.idempotencyKey, args, async (tx) => {
    const entry = await tx.timeEntry.findUnique({ where: { id: args.entryId } });
    if (!entry || entry.staffId !== actor.id && !permissions.canManageStaff({ session: context.session })) throw new Error("Time entry not found");
    const state2 = await readAttendanceState(tx, entry.id);
    const event = await appendAuditEventWithClient(tx, actor.id, { eventKey: `attendance:correction:${actor.id}:${args.idempotencyKey}`, eventType: "attendance.correction_requested", entityType: "TimeEntry", entityId: entry.id, reason: args.reason.trim(), before: { clockIn: entry.clockIn?.toISOString() || null, clockOut: entry.clockOut?.toISOString() || null, breakMinutes: String(entry.breakMinutes), revision: state2.revision }, after: { clockIn: proposed.clockIn.toISOString(), clockOut: proposed.clockOut.toISOString(), breakMinutes: proposed.breakMinutes } });
    return { entryId: entry.id, requestId: event.id };
  });
}
async function approveRestaurantTimeCorrection(_root, args, context) {
  const actor = await staffPrincipal(context);
  if (!permissions.canManageStaff({ session: context.session })) throw new Error("Staff management permission required");
  return attendanceTransaction(context, actor.id, args.idempotencyKey, args, async (tx) => {
    const request = await tx.auditEvent.findUnique({ where: { id: args.requestId } });
    if (!request || request.eventType !== "attendance.correction_requested") throw new Error("Correction request not found");
    const entry = await tx.timeEntry.findUnique({ where: { id: request.entityId } });
    if (!entry || request.actorId === actor.id || entry.staffId === actor.id) throw new Error("A different manager must approve this correction");
    if (await tx.auditEvent.findUnique({ where: { eventKey: `attendance:correction-approved:${request.id}` } })) return { entryId: entry.id, requestId: request.id };
    const state2 = await readAttendanceState(tx, entry.id);
    if (state2.revision !== request.before?.revision) throw new Error("Time changed after this correction was requested; submit a new correction");
    const proposed = validateTimeWindow(request.after.clockIn, request.after.clockOut, request.after.breakMinutes);
    const overlap = await tx.timeEntry.findFirst({ where: { staffId: entry.staffId, id: { not: entry.id }, clockIn: { lt: proposed.clockOut }, OR: [{ clockOut: null }, { clockOut: { gt: proposed.clockIn } }] } });
    if (overlap) throw new Error("Correction overlaps another time entry");
    await tx.timeEntry.update({ where: { id: entry.id }, data: proposed });
    if (state2.shiftId) await tx.shift.updateMany({ where: { id: state2.shiftId, status: { in: ["started", "completed"] } }, data: { status: "completed", clockIn: proposed.clockIn, clockOut: proposed.clockOut } });
    await writeAttendanceState(tx, actor.id, entry.id, state2, { breakStartedAt: null, attested: false, approved: false });
    await appendAuditEventWithClient(tx, actor.id, { eventKey: `attendance:correction-approved:${request.id}`, eventType: "attendance.correction_approved", entityType: "TimeEntry", entityId: entry.id, reason: request.reason, approverId: actor.id, before: request.before, after: request.after, metadata: { requestedBy: request.actorId, requestId: request.id } });
    return { entryId: entry.id, requestId: request.id };
  });
}

// features/keystone/mutations/customerPrivacy.ts
init_access();
init_audit();
function human(context) {
  if (!isSignedIn(context)) throw new Error("Sign in to manage your customer data");
  return context.session.itemId;
}
async function exportMyRestaurantData(_root, _args, context) {
  const id = human(context);
  const tx = context.prisma;
  const user = await tx.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, phone: true, createdAt: true } });
  const orders = await tx.restaurantOrder.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" }, take: 1e3, select: { id: true, orderNumber: true, createdAt: true, orderType: true, status: true, subtotal: true, tax: true, tip: true, discount: true, total: true, currencyCode: true, orderItems: { select: { itemNameSnapshot: true, quantity: true, price: true, modifiersSnapshot: true, isVoided: true, adjustmentTotal: true } } } });
  const preferences = await tx.auditEvent.findMany({ where: { entityType: "CustomerPrivacy", entityId: id }, orderBy: { createdAt: "desc" }, take: 100, select: { eventType: true, occurredAt: true, after: true, reason: true } });
  return { user, orders, preferences, limit: 1e3, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), note: "Latest 1000 orders. Contact the restaurant for an older archive; financial retention depends on the venue policy." };
}
async function recordMyRestaurantPrivacy(_root, args, context) {
  const id = human(context);
  if (!["marketing_opt_in", "marketing_opt_out", "request_access", "request_correction", "request_erasure"].includes(args.action) || !/^[\w-]{8,100}$/.test(args.idempotencyKey) || (args.reason?.length || 0) > 1e3) throw new Error("Invalid privacy request");
  return context.prisma.$transaction(async (tx) => {
    const key = `privacy:${id}:${args.idempotencyKey}`;
    const existing = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (existing) {
      if (existing.eventType !== `privacy.${args.action}` || existing.reason !== (args.reason || "")) throw new Error("Request key reused");
      return { id: existing.id, action: args.action, status: existing.after.status };
    }
    const event = await appendAuditEventWithClient(tx, id, { eventKey: key, entityType: "CustomerPrivacy", entityId: id, eventType: `privacy.${args.action}`, reason: args.reason || "", after: { status: args.action.startsWith("request_") ? "requested" : "recorded", channel: "authenticated_account", purpose: "restaurant_marketing", policyVersion: "explicit-opt-in-v1" } });
    return { id: event.id, action: args.action, status: event.after.status };
  }, { isolationLevel: "Serializable" });
}
async function restaurantPrivacyRequests(_root, _args, context) {
  if (!permissions.canManageUsers(context)) throw new Error("User management required");
  const tx = context.prisma;
  const rows = await tx.auditEvent.findMany({ where: { entityType: "CustomerPrivacy", eventType: { startsWith: "privacy.request_" } }, orderBy: { occurredAt: "desc" }, take: 100 });
  return Promise.all(rows.map(async (row) => ({ ...row, resolution: await tx.auditEvent.findUnique({ where: { eventKey: `privacy-resolution:${row.id}` } }) })));
}
async function resolveRestaurantPrivacyRequest(_root, args, context) {
  if (!permissions.canManageUsers(context)) throw new Error("User management required");
  if (!["fulfilled", "retained_with_reason", "needs_information"].includes(args.outcome) || args.reason.trim().length < 3) throw new Error("Outcome and evidence/reference required");
  return context.prisma.$transaction(async (tx) => {
    const original = await tx.auditEvent.findUnique({ where: { id: args.requestId } });
    if (original?.entityType !== "CustomerPrivacy" || !original.eventType.startsWith("privacy.request_")) throw new Error("Privacy request not found");
    const existing = await tx.auditEvent.findUnique({ where: { eventKey: `privacy-resolution:${args.requestId}` } });
    if (existing && (existing.after.outcome !== args.outcome || existing.reason !== args.reason)) throw new Error("Resolution is immutable; record a new customer request for further review");
    return appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: `privacy-resolution:${args.requestId}`, entityType: "CustomerPrivacy", entityId: original.entityId, eventType: "privacy.resolved", reason: args.reason, after: { requestId: original.id, outcome: args.outcome } });
  }, { isolationLevel: "Serializable" });
}

// features/keystone/mutations/restaurantNotifications.ts
init_restaurantNotifications();
init_smtp();
init_restaurantNotifications();
async function sendRestaurantNotification(_root, { notificationId, retryUnknown }, context) {
  return deliverQueuedNotification(context, notificationId, smtpNotificationTransport, retryUnknown === true);
}

// features/keystone/mutations/ensureOnboardingRecord.ts
init_access();
var SPECS = {
  StoreSettings: { permission: "canManageSettings", fields: "name tagline logoIcon logoColor address phone currencyCode locale timezone countryCode deliveryEnabled deliveryPostalCodes hours deliveryFee deliveryMinimum pickupDiscount taxRate estimatedDelivery estimatedPickup heroHeadline heroSubheadline heroTagline promoBanner rating reviewCount" },
  MenuCategory: { permission: "canManageProducts", fields: "name icon sortOrder mealPeriods" },
  MenuItem: { permission: "canManageProducts", fields: "name price calories available featured popular kitchenStation prepTime mealPeriods category menuItemImages" },
  MenuItemModifier: { permission: "canManageProducts", fields: "name modifierGroup modifierGroupLabel priceAdjustment defaultSelected required minSelections maxSelections menuItem" },
  PaymentProvider: { permission: "canManagePayments", fields: "name code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction" },
  KitchenStation: { permission: "canManageKitchen", fields: "name displayOrder isActive" },
  Floor: { permission: "canManageTables", fields: "name level isActive" },
  Section: { permission: "canManageTables", fields: "name" },
  Table: { permission: "canManageTables", fields: "tableNumber capacity shape positionX positionY floor section" }
};
var RELATIONS = { MenuItem: { category: "MenuCategory" }, MenuItemModifier: { menuItem: "MenuItem" }, Table: { floor: "Floor", section: "Section" } };
var INTEGERS = /* @__PURE__ */ new Set(["price", "priceAdjustment", "minSelections", "maxSelections", "capacity", "calories", "sortOrder", "displayOrder", "prepTime", "level", "reviewCount"]);
var BOOLEANS = /* @__PURE__ */ new Set(["available", "featured", "popular", "defaultSelected", "required", "isInstalled", "isActive", "deliveryEnabled"]);
function validateOnboardingInput(entity, input) {
  const spec = SPECS[entity];
  if (!spec || !input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid setup record");
  const allowed = new Set(spec.fields.split(" "));
  if (Object.keys(input).some((key) => !allowed.has(key))) throw new Error("Unsupported setup field");
  const data = { ...input };
  const label = entity === "Table" ? data.tableNumber : data.name;
  if (typeof label !== "string" || !label.trim() || label.length > 250) throw new Error("Setup record needs a bounded name or table number");
  for (const [key, value] of Object.entries(data)) {
    if (value === void 0) {
      delete data[key];
      continue;
    }
    if (INTEGERS.has(key) && (!Number.isSafeInteger(value) || key !== "priceAdjustment" && Number(value) < 0)) throw new Error(`Invalid setup ${key}`);
    if (BOOLEANS.has(key) && typeof value !== "boolean") throw new Error(`Invalid setup ${key}`);
  }
  if (entity === "Table" && (!Number.isSafeInteger(data.capacity) || data.capacity < 1)) throw new Error("Table capacity must be positive");
  if (entity === "Floor" && (!Number.isSafeInteger(data.level) || data.level < 1)) throw new Error("Floor level must be positive");
  if (entity === "MenuItem" && !Number.isSafeInteger(data.price)) throw new Error("Menu price is required");
  if (data.mealPeriods && (!Array.isArray(data.mealPeriods) || data.mealPeriods.some((p2) => !["all_day", "breakfast", "lunch", "dinner"].includes(p2)))) throw new Error("Unknown meal period");
  if (entity === "MenuItem" && !["grill", "fryer", "salad", "bar", "dessert", "prep", "expo"].includes(data.kitchenStation)) throw new Error("Unknown kitchen station");
  if (entity === "MenuItemModifier" && !["size", "temperature", "addons", "removals", "sides", "dressings", "cheese", "toppings", "sauces", "patty", "ice", "dipping"].includes(data.modifierGroup)) throw new Error("Unknown modifier group");
  if (entity === "MenuItemModifier" && (data.minSelections > data.maxSelections || data.maxSelections < 1)) throw new Error("Invalid modifier selection limits");
  if (entity === "Table" && !["round", "square", "rectangle"].includes(data.shape)) throw new Error("Unknown table shape");
  if (entity === "PaymentProvider") {
    if (!/^pp_[A-Za-z0-9_-]+$/.test(data.code || "")) throw new Error("Invalid payment provider code");
    for (const key of spec.fields.split(" ").filter((field) => field.endsWith("Function"))) if (!["stripe", "paypal", "manual"].includes(data[key])) throw new Error("Setup accepts registered payment adapters only");
  }
  if (entity === "StoreSettings") {
    if ((data.deliveryEnabled ?? true) && (input.countryCode === void 0 || input.deliveryPostalCodes === void 0)) {
      throw new Error("Enabling delivery requires an explicitly submitted country and postal allowlist");
    }
    const deliveryError = getDeliveryConfigurationError({
      deliveryEnabled: data.deliveryEnabled ?? true,
      countryCode: data.countryCode || "US",
      deliveryPostalCodes: input.deliveryPostalCodes
    });
    if (deliveryError) throw new Error(deliveryError);
    if (data.countryCode !== void 0) data.countryCode = normalizeCountryCode(data.countryCode);
    if (data.deliveryPostalCodes !== void 0) data.deliveryPostalCodes = normalizeDeliveryPostalCodeList(data.deliveryPostalCodes);
    if (data.logoIcon) {
      data.logoIcon = sanitizeStoreLogoSvg(data.logoIcon);
      if (!data.logoIcon) throw new Error("Logo must be a valid safe SVG");
    }
    if (data.logoColor !== void 0) data.logoColor = normalizeStoreLogoColor(data.logoColor);
    new Intl.DateTimeFormat("en", { timeZone: data.timezone || "America/New_York" });
    new Intl.NumberFormat("en", { style: "currency", currency: data.currencyCode || "USD" });
  }
  if (entity === "MenuItem") {
    const images = data.menuItemImages?.create;
    if (!Array.isArray(images) || images.length !== 1 || Object.keys(data.menuItemImages).some((key) => key !== "create")) throw new Error("One setup image is required");
    const image3 = images[0];
    if (!image3 || typeof image3.imagePath !== "string" || !/^\/images\/[\w./-]+$/.test(image3.imagePath) || image3.imagePath.includes("..") || typeof image3.altText !== "string" || Object.keys(image3).some((key) => !["imagePath", "altText"].includes(key))) throw new Error("Setup image must use a local /images/ path");
  }
  for (const field of Object.keys(RELATIONS[entity] || {})) {
    const relation = data[field];
    if (!relation?.connect?.id || typeof relation.connect.id !== "string" || Object.keys(relation).length !== 1 || Object.keys(relation.connect).length !== 1) throw new Error(`Missing setup dependency: ${field}`);
  }
  return { spec, data };
}
async function ensureOnboardingRecord(_root, { entity, data: input }, context) {
  if (!isSignedIn({ session: context.session }) || !permissions.canManageOnboarding({ session: context.session })) throw new Error("Not authorized to set up restaurant");
  const { spec, data } = validateOnboardingInput(entity, input);
  if (!permissions[spec.permission]({ session: context.session })) throw new Error("Missing setup domain permission");
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await context.transaction(async (tx) => {
        for (const [field, listKey] of Object.entries(RELATIONS[entity] || {})) {
          if (!await tx.db[listKey].findOne({ where: { id: data[field].connect.id } })) throw new Error(`Missing setup dependency: ${field}`);
        }
        const where = entity === "StoreSettings" ? { id: { equals: "1" } } : entity === "PaymentProvider" ? { code: { equals: data.code } } : entity === "Table" ? { tableNumber: { equals: data.tableNumber } } : { name: { equals: data.name } };
        if (entity === "MenuItemModifier") Object.assign(where, {
          menuItem: { id: { equals: data.menuItem.connect.id } },
          modifierGroup: { equals: data.modifierGroup }
        });
        const list52 = tx.db[entity];
        const matches = await list52.findMany({ where, take: 2 });
        if (matches.length > 1) throw new Error(`Ambiguous existing ${entity}; resolve duplicate names before retrying`);
        let item = matches[0];
        if (item) {
          for (const field of Object.keys(RELATIONS[entity] || {})) {
            if (item[`${field}Id`] !== data[field].connect.id) throw new Error(`Existing ${entity} has a different ${field}; review it before retrying`);
          }
        } else item = await list52.createOne({ data });
        const result2 = { id: item.id, name: item.name || void 0, tableNumber: item.tableNumber || void 0, reused: matches.length === 1 };
        if (entity === "StoreSettings") {
          result2.settingsReview = Object.fromEntries(Object.keys(data).map((field) => [field, item[field]]));
        }
        return result2;
      }, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt < 3 && ["P2034", "P2002"].includes(error?.code)) continue;
      throw error;
    }
  }
}

// features/keystone/mutations/purchasing.ts
init_access();
init_audit();
var import_node_crypto7 = require("node:crypto");
function quantity(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 999999 || Math.abs(n * 100 - Math.round(n * 100)) > 1e-6) throw new Error("Positive quantity with at most two decimals required");
  return n;
}
function allow(context) {
  if (!permissions.canManageInventory(context)) throw new Error("Not authorized");
}
async function transitionPurchaseOrder(_root, args, context) {
  allow(context);
  return context.prisma.$transaction(async (tx) => {
    const po = await tx.purchaseOrder.findUnique({ where: { id: args.id } });
    if (!po) throw new Error("Purchase order not found");
    if (po.status === args.status) return po;
    const allowed = { draft: ["sent", "cancelled"], sent: ["confirmed", "cancelled"], confirmed: ["shipped", "cancelled"], shipped: ["cancelled"], partially_received: ["cancelled"] };
    if (!allowed[po.status]?.includes(args.status)) throw new Error("Invalid purchasing transition; received status requires receipt posting");
    if (args.status !== "cancelled") {
      if (!po.vendorId || !Array.isArray(po.lineItems) || !po.lineItems.length || po.lineItems.length > 100) throw new Error("Vendor and 1\u2013100 line items required");
      if (!await tx.vendor.findUnique({ where: { id: po.vendorId }, select: { id: true } })) throw new Error("Purchase vendor no longer exists");
      const ingredientIds = /* @__PURE__ */ new Set();
      for (const line of po.lineItems) {
        if (!line || typeof line !== "object" || typeof line.ingredientId !== "string" || !line.ingredientId) throw new Error("Ingredient required");
        if (ingredientIds.has(line.ingredientId)) throw new Error("Combine duplicate ingredient lines before sending");
        ingredientIds.add(line.ingredientId);
        const q = quantity(line.quantity);
        const ingredient = await tx.ingredient.findUnique({ where: { id: line.ingredientId }, select: { id: true, unit: true } });
        if (!ingredient) throw new Error("Purchase line ingredient no longer exists");
        if (line.unit !== ingredient.unit) throw new Error("Purchase line unit must match the ingredient stock unit");
        if (line.unitCost == null || line.unitCost === "" || !Number.isFinite(Number(line.unitCost)) || Number(line.unitCost) < 0 || !Number.isFinite(q * Number(line.unitCost))) throw new Error("Invalid purchase unit cost");
      }
    }
    if (args.status === "sent") {
      const settings = await tx.storeSettings.findUnique({ where: { id: 1 }, select: { currencyCode: true } });
      if (!settings?.currencyCode) throw new Error("Purchase currency configuration is required");
      await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: `purchase-currency:${po.id}`, entityType: "PurchaseOrder", entityId: po.id, eventType: "purchase.currency_recorded", after: { currencyCode: settings.currencyCode } });
    }
    const received = args.status === "cancelled" ? await tx.stockMovement.findMany({ where: { referenceType: "PurchaseOrder", referenceId: po.id, type: "delivery" }, select: { id: true, ingredientId: true, quantity: true } }) : [];
    const result2 = await tx.purchaseOrder.update({ where: { id: po.id }, data: { status: args.status } });
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventType: "purchase_order.transition", entityType: "PurchaseOrder", entityId: po.id, reason: args.status === "cancelled" ? "Operator cancelled the unreceived remainder; posted stock receipts remain effective" : "", before: { status: po.status }, after: { status: args.status }, metadata: args.status === "cancelled" ? { receivedMovements: received, cancelledRemainderOnly: true } : void 0 });
    return result2;
  }, { isolationLevel: "Serializable" });
}
async function receivePurchaseOrder(_root, args, context) {
  allow(context);
  if (!args.reference?.trim() || !/^[\w-]{8,100}$/.test(args.idempotencyKey) || !Array.isArray(args.lines) || !args.lines.length || args.lines.length > 100) throw new Error("Receipt reference, lines and stable request key required");
  const fingerprint2 = (0, import_node_crypto7.createHash)("sha256").update(JSON.stringify(args)).digest("hex");
  const key = `purchase-receipt:${args.idempotencyKey}`;
  return context.prisma.$transaction(async (tx) => {
    const replay = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (replay) {
      if (replay.metadata?.fingerprint !== fingerprint2) throw new Error("Receipt key reused");
      return replay.after;
    }
    const po = await tx.purchaseOrder.findUnique({ where: { id: args.id } });
    if (!po || !["sent", "confirmed", "shipped", "partially_received"].includes(po.status)) throw new Error("Purchase order is not receivable");
    const policy = await tx.auditEvent.findUnique({ where: { eventKey: `purchase-currency:${po.id}` } });
    const currencyCode2 = policy?.after?.currencyCode || args.currencyCode;
    if (!/^[A-Z]{3}$/.test(currencyCode2 || "")) throw new Error("Explicit receipt currency is required for a legacy purchase order");
    if (args.currencyCode && args.currencyCode !== currencyCode2) throw new Error("Receipt currency differs from the purchase order\u2019s recorded currency");
    const original = Array.isArray(po.lineItems) ? po.lineItems : [];
    const ids = args.lines.map((line) => line.ingredientId);
    if (new Set(ids).size !== ids.length) throw new Error("Duplicate receipt ingredient");
    const posted = [];
    for (const line of args.lines) {
      const planned = original.filter((l) => l.ingredientId === line.ingredientId);
      if (planned.length !== 1) throw new Error("Receipt must match one purchase line");
      const q = quantity(line.quantity);
      const ingredient = await tx.ingredient.findUnique({ where: { id: line.ingredientId } });
      if (!ingredient || planned[0].unit !== ingredient.unit) throw new Error("Receipt unit must match the ingredient stock unit");
      const previous = await tx.stockMovement.findMany({ where: { referenceType: "PurchaseOrder", referenceId: po.id, ingredientId: ingredient.id, type: "delivery" } });
      const received = previous.reduce((sum, m) => sum + Number(m.quantity), 0);
      if (received + q > Number(planned[0].quantity) + 1e-8) throw new Error("Receipt exceeds outstanding quantity");
      const unitCost = Number(planned[0].unitCost);
      if (!Number.isFinite(unitCost) || unitCost < 0) throw new Error("Invalid purchase unit cost");
      const lot = validateReceiptLot(line);
      const movement = await tx.stockMovement.create({ data: { eventKey: `${key}:${ingredient.id}`, type: "delivery", quantity: q.toFixed(2), ingredientId: ingredient.id, referenceType: "PurchaseOrder", referenceId: po.id, reason: args.reference, createdById: context.session?.itemId, metadata: { unitCost, unit: ingredient.unit, receiptKey: key, currencyCode: currencyCode2, currencySource: policy ? "purchase_order" : "receiving_operator_attestation", ...lot || {} } } });
      await registerReceiptLots(tx, movement, ingredient, lot, context.session?.itemId);
      await tx.ingredient.update({ where: { id: ingredient.id }, data: { currentStock: (Number(ingredient.currentStock || 0) + q).toFixed(2) } });
      posted.push({ ingredientId: ingredient.id, movementId: movement.id, quantity: q, unitCost, unit: ingredient.unit, currencyCode: currencyCode2, currencySource: policy ? "purchase_order" : "receiving_operator_attestation", ...lot || {} });
    }
    const allMovements = await tx.stockMovement.findMany({ where: { referenceType: "PurchaseOrder", referenceId: po.id, type: "delivery" } });
    const complete = original.every((line) => allMovements.filter((m) => m.ingredientId === line.ingredientId).reduce((sum, m) => sum + Number(m.quantity), 0) >= Number(line.quantity));
    await tx.purchaseOrder.update({ where: { id: po.id }, data: { status: complete ? "received" : "partially_received", receivedDate: complete ? /* @__PURE__ */ new Date() : void 0 } });
    const after = { purchaseOrderId: po.id, reference: args.reference, lines: posted, complete };
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "purchase_order.receipt", entityType: "PurchaseOrder", entityId: po.id, after, metadata: { fingerprint: fingerprint2 } });
    return after;
  }, { isolationLevel: "Serializable" });
}
async function countIngredientStock(_root, args, context) {
  allow(context);
  if (args.counted !== 0) quantity(args.counted);
  if (args.reason?.trim().length < 3 || !/^[\w-]{8,100}$/.test(args.idempotencyKey)) throw new Error("Count reason and stable request key required");
  const key = `stock-count:${args.idempotencyKey}`;
  const hash = (0, import_node_crypto7.createHash)("sha256").update(JSON.stringify(args)).digest("hex");
  return context.prisma.$transaction(async (tx) => {
    const existing = await tx.stockMovement.findUnique({ where: { eventKey: key } });
    if (existing) {
      if (existing.metadata?.fingerprint !== hash) throw new Error("Count key reused");
      return existing;
    }
    const ingredient = await tx.ingredient.findUnique({ where: { id: args.ingredientId } });
    if (!ingredient) throw new Error("Ingredient not found");
    const before = Number(ingredient.currentStock || 0);
    if (before !== args.expectedStock) throw new Error("Stock changed; refresh and recount before posting");
    const movement = await tx.stockMovement.create({ data: { eventKey: key, type: "adjustment", quantity: (args.counted - before).toFixed(2), ingredientId: ingredient.id, referenceType: "StockCount", referenceId: args.idempotencyKey, reason: args.reason, createdById: context.session?.itemId, metadata: { before, counted: args.counted, fingerprint: hash } } });
    if (args.counted < before) await allocateStockLots(tx, movement, ingredient, { purpose: "count", actorId: context.session?.itemId });
    await tx.ingredient.update({ where: { id: ingredient.id }, data: { currentStock: args.counted.toFixed(2) } });
    return movement;
  }, { isolationLevel: "Serializable" });
}

// features/keystone/mutations/issueGiftCard.ts
var import_node_crypto8 = __toESM(require("node:crypto"));
init_access();
init_audit();

// features/keystone/utils/receipt.ts
function receiptNumber(kind, entityId) {
  return `${kind === "sale" ? "R" : kind === "refund" ? "RF" : "RC"}-${entityId}`;
}
async function issueReceiptWithClient(prisma, issuedById, input) {
  const number = receiptNumber(input.kind, input.entityId);
  return prisma.receipt.upsert({
    where: { receiptNumber: number },
    update: {},
    create: {
      receiptNumber: number,
      kind: input.kind,
      amount: input.amount,
      currencyCode: input.currencyCode,
      snapshot: input.snapshot,
      orderId: input.orderId,
      paymentId: input.paymentId || null,
      refundId: input.refundId || null,
      correctsReceiptId: input.correctsReceiptId || null,
      issuedById: issuedById || null
    }
  });
}

// features/keystone/mutations/issueGiftCard.ts
async function issueGiftCard(_root, input, context) {
  if (!permissions.canManageGiftCards({ session: context.session }) || !permissions.canManagePayments({ session: context.session })) throw new Error("Gift-card and payment management are required");
  const code = input.code.trim().toUpperCase();
  if (!/^[A-Z0-9-]{8,64}$/.test(code)) throw new Error("Gift card code must contain 8\u201364 letters, digits or hyphens");
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) throw new Error("A positive amount in minor units is required");
  if (!input.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "currencyCode" });
  const currencyCode2 = settings?.currencyCode || "USD";
  const prisma = context.prisma;
  return prisma.$transaction(async (tx) => {
    const key = `gift-issue:${input.idempotencyKey.trim()}`;
    const existing = await tx.giftCardTransaction.findUnique({ where: { idempotencyKey: key }, include: { giftCard: true } });
    if (existing) {
      if (existing.amount !== input.amount || existing.giftCard?.code !== code) throw new Error("Idempotency key belongs to a different issuance");
      return existing.giftCard;
    }
    const order = await tx.restaurantOrder.create({ data: { orderNumber: `GC-${import_node_crypto8.default.randomUUID()}`, orderType: "takeout", orderSource: "gift_card", status: "completed", subtotal: input.amount, tax: 0, tip: 0, discount: 0, total: input.amount, currencyCode: currencyCode2, guestCount: 1 } });
    const giftCard = await tx.giftCard.create({ data: { code, value: input.amount, balance: input.amount, isDisabled: false, orderId: order.id, metadata: { fundingMethod: "cash", liability: true, currencyCode: currencyCode2 } } });
    const tender = await tx.payment.create({ data: { idempotencyKey: key, orderId: order.id, amount: input.amount, paymentMethod: "cash", status: "succeeded", currencyCode: currencyCode2, reservedAt: /* @__PURE__ */ new Date(), processedAt: /* @__PURE__ */ new Date(), processedById: context.session?.itemId, data: { giftCardId: giftCard.id, purpose: "stored_value_issuance" } } });
    await tx.giftCardTransaction.create({ data: { idempotencyKey: key, type: "issue", amount: input.amount, balanceAfter: input.amount, giftCardId: giftCard.id, orderId: order.id } });
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "gift_card.issued", entityType: "GiftCard", entityId: giftCard.id, after: { amount: input.amount, currencyCode: currencyCode2 }, metadata: { paymentId: tender.id, orderId: order.id, fundingMethod: "cash" } });
    await issueReceiptWithClient(tx, context.session?.itemId, { kind: "sale", entityId: tender.id, paymentId: tender.id, orderId: order.id, amount: input.amount, currencyCode: currencyCode2, snapshot: { purpose: "stored_value_issuance", giftCardId: giftCard.id, amount: input.amount, currencyCode: currencyCode2, tender: "cash" } });
    return giftCard;
  }, { isolationLevel: "Serializable" });
}

// features/keystone/mutations/checkoutRecovery.ts
init_access();

// features/keystone/utils/cartAccess.ts
var cookie = __toESM(require("cookie"));
var import_graphql2 = require("graphql");
init_access();

// features/keystone/utils/cartProof.ts
var import_node_crypto9 = require("node:crypto");

// features/keystone/runtimeConfig.ts
var DEVELOPMENT_SESSION_SECRET = "openfront-restaurant-development-session-secret-change-me";
var DEVELOPMENT_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/openfront_restaurant";
function requiredProductionEnv(name, value) {
  if (process.env.NODE_ENV === "production" && !value?.trim()) {
    throw new Error(`${name} is required in production`);
  }
  return value?.trim();
}
function getRuntimeConfig() {
  const production = process.env.NODE_ENV === "production";
  const databaseURL2 = requiredProductionEnv("DATABASE_URL", process.env.DATABASE_URL) || DEVELOPMENT_DATABASE_URL;
  const sessionSecret2 = requiredProductionEnv("SESSION_SECRET", process.env.SESSION_SECRET) || DEVELOPMENT_SESSION_SECRET;
  if (sessionSecret2.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters long");
  }
  if (!databaseURL2.startsWith("postgresql://") && !databaseURL2.startsWith("postgres://")) {
    throw new Error("DATABASE_URL must use PostgreSQL for this deployment");
  }
  const storage = {
    bucketName: process.env.S3_BUCKET_NAME?.trim() || "keystone-test",
    region: process.env.S3_REGION?.trim() || "ap-southeast-2",
    accessKeyId: process.env.S3_ACCESS_KEY_ID?.trim() || "keystone",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY?.trim() || "keystone",
    endpoint: process.env.S3_ENDPOINT?.trim() || "https://sfo3.digitaloceanspaces.com"
  };
  if (production && sessionSecret2 === DEVELOPMENT_SESSION_SECRET) {
    throw new Error("A development session secret cannot be used in production");
  }
  return { databaseURL: databaseURL2, sessionSecret: sessionSecret2, storage };
}

// features/keystone/utils/cartProof.ts
var TTL = 7 * 24 * 60 * 60;
function signingSecret(explicit) {
  const secret = explicit || getRuntimeConfig().sessionSecret;
  if (!secret || secret.length < 32) throw new Error("Cart proof requires SESSION_SECRET of at least 32 characters");
  return secret;
}
function createCartProof(cartId, options = {}) {
  if (!/^[a-zA-Z0-9_-]+$/.test(cartId)) throw new Error("Invalid cart ID");
  const payload = `v1.${cartId}.${options.expiresAt ?? Math.floor(Date.now() / 1e3) + TTL}`;
  const signature = (0, import_node_crypto9.createHmac)("sha256", signingSecret(options.secret)).update(`restaurant-cart\0${payload}`).digest("hex");
  return `${payload}.${signature}`;
}
function cartIdFromProof(proof) {
  const parts = proof?.split(".");
  return parts?.length === 4 && parts[0] === "v1" ? parts[1] : void 0;
}
function verifyCartProof(proof, cartId, options = {}) {
  if (!proof || !cartId) return false;
  const [version, id, expiry, signature, ...extra] = proof.split(".");
  if (extra.length || version !== "v1" || id !== cartId || !/^\d+$/.test(expiry || "") || !/^[a-f0-9]{64}$/.test(signature || "")) return false;
  const expiresAt = Number(expiry);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= (options.now ?? Math.floor(Date.now() / 1e3))) return false;
  try {
    const expected = createCartProof(cartId, { secret: options.secret, expiresAt }).split(".")[3];
    return (0, import_node_crypto9.timingSafeEqual)(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}

// features/keystone/utils/cartAccess.ts
function cartRefusal(message) {
  return new import_graphql2.GraphQLError(message, { extensions: { code: "CART_NOT_FOUND" } });
}
function requestProof(context) {
  const headers = context.req?.headers;
  const header = headers?.["x-restaurant-cart-proof"];
  if (typeof header === "string") return header;
  try {
    const jar = cookie.parse(headers?.cookie || "");
    return jar._restaurant_cart_p || jar._restaurant_cart_proof;
  } catch {
    return void 0;
  }
}
function canBypass(context, mode) {
  return permissions.canManageOrders({ session: context.session }) || mode === "read" && permissions.canReadOrders({ session: context.session });
}
async function assertCanAccessCart(context, cartId, mode = "write") {
  const bypass = canBypass(context, mode);
  const proof = requestProof(context);
  const human2 = isSignedIn({ session: context.session });
  const validProof = verifyCartProof(proof, cartId);
  if (!bypass && !human2 && !validProof) throw cartRefusal("Cart not found");
  const cart = await context.sudo().query.Cart.findOne({ where: { id: cartId }, query: "id user { id }" });
  if (!cart) throw cartRefusal("Cart not found");
  if (!bypass) {
    const owner = human2 && cart.user?.id === context.session?.itemId;
    const guest = !cart.user?.id && validProof && !context.session?.apiKeyId;
    if (!owner && !guest) throw cartRefusal("Cart not found");
  }
  if (mode === "write") {
    const state2 = await context.sudo().query.Cart.findOne({
      where: { id: cartId },
      query: "paymentCollection { paymentSessions { isSelected data paymentProvider { code } } }"
    });
    const reserved = state2?.paymentCollection?.paymentSessions?.some((session) => session.isSelected && session.data?.checkoutQuote && ["initializing", "provider_pending", "ready", "unknown", "finalizing", "cancelling"].includes(session.data?.state));
    if (reserved) throw new Error("Checkout is reserved. Resolve or cancel its payment before changing this cart.");
  }
  return cart;
}
async function assertCanAccessCartItem(context, cartItemId, mode = "write") {
  const bypass = canBypass(context, mode);
  const proof = requestProof(context);
  const proofCartId = cartIdFromProof(proof);
  if (!bypass && !isSignedIn({ session: context.session })) {
    if (!proofCartId || !verifyCartProof(proof, proofCartId)) throw cartRefusal("Cart item not found");
    await assertCanAccessCart(context, proofCartId, mode);
  }
  const item = await context.sudo().query.CartItem.findOne({ where: { id: cartItemId }, query: "id cart { id user { id } }" });
  if (!item?.cart?.id) throw cartRefusal("Cart item not found");
  await assertCanAccessCart(context, item.cart.id, mode);
  return item;
}

// features/integrations/payment/index.ts
var paymentProviderAdapters = {
  stripe: () => Promise.resolve().then(() => (init_stripe(), stripe_exports)),
  paypal: () => Promise.resolve().then(() => (init_paypal(), paypal_exports)),
  manual: () => Promise.resolve().then(() => (init_manual(), manual_exports))
};

// features/keystone/utils/paymentProviderAdapter.ts
var ADAPTERS = new Set(Object.keys(paymentProviderAdapters));
var ADAPTER_OPERATIONS = /* @__PURE__ */ new Set(["createPaymentFunction", "capturePaymentFunction", "refundPaymentFunction", "getPaymentStatusFunction", "generatePaymentLinkFunction", "handleWebhookFunction", "cancelPaymentFunction"]);
function paymentAdapterPayload(provider, args) {
  const projectedProvider = { id: provider.id, code: provider.code, credentials: provider.credentials || {} };
  const input = {};
  for (const key of ["cart", "order", "amount", "currency", "idempotencyKey", "paymentId", "refundId", "event", "headers", "rawBody"]) {
    if (args?.[key] !== void 0) input[key] = args[key];
  }
  for (const key of ["cart", "order"]) {
    const record = input[key];
    if (record && typeof record === "object") {
      input[key] = Object.fromEntries(["id", "orderNumber", "orderType", "currencyCode", "subtotal", "tax", "tip", "discount", "total", "customerName", "customerEmail", "email"].filter((field) => record[field] !== void 0).map((field) => [field, record[field]]));
    }
  }
  if (input.headers && typeof input.headers === "object") {
    input.headers = Object.fromEntries(Object.entries(input.headers).filter(([key]) => key.toLowerCase() === "stripe-signature" || key.toLowerCase().startsWith("paypal-")));
  }
  return { ...input, provider: projectedProvider };
}
async function executeAdapterFunction({ provider, functionName, args }) {
  if (!ADAPTER_OPERATIONS.has(functionName)) throw new Error("Unknown payment adapter operation");
  const functionPath = provider?.[functionName];
  if (typeof functionPath !== "string") throw new Error("Payment adapter is not configured");
  const payload = paymentAdapterPayload(provider, args);
  if (/^https?:/i.test(functionPath)) {
    const endpoint2 = functionPath;
    try {
      const response = await fetch(endpoint2, {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(3e4),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Payment adapter rejected request");
      return await response.json();
    } catch {
      throw new Error("External payment adapter request failed; reconcile the original attempt before retrying");
    }
  }
  if (!ADAPTERS.has(functionPath)) throw new Error("Unknown registered payment adapter");
  const adapter = await paymentProviderAdapters[functionPath]();
  const fn = adapter[functionName];
  if (typeof fn !== "function") throw new Error("Payment adapter operation is unavailable");
  try {
    return await fn(payload);
  } catch {
    throw new Error(`Payment adapter ${functionName} failed; reconcile the original attempt before retrying`);
  }
}
async function createPayment({ provider, cart, order, amount, currency, idempotencyKey }) {
  return executeAdapterFunction({
    provider,
    functionName: "createPaymentFunction",
    args: { cart, order, amount, currency, idempotencyKey }
  });
}
async function capturePayment({ provider, paymentId, amount, idempotencyKey }) {
  return executeAdapterFunction({
    provider,
    functionName: "capturePaymentFunction",
    args: { paymentId, amount, idempotencyKey }
  });
}
async function refundPayment({ provider, paymentId, amount, currency, idempotencyKey, refundId }) {
  return executeAdapterFunction({
    provider,
    functionName: "refundPaymentFunction",
    args: { paymentId, amount, currency, idempotencyKey, refundId }
  });
}
async function getPaymentStatus({ provider, paymentId }) {
  return executeAdapterFunction({
    provider,
    functionName: "getPaymentStatusFunction",
    args: { paymentId }
  });
}
async function handleWebhook({ provider, event, headers, rawBody }) {
  return executeAdapterFunction({
    provider,
    functionName: "handleWebhookFunction",
    args: { event, headers, rawBody }
  });
}
async function cancelPayment({ provider, paymentId, idempotencyKey }) {
  const selector = provider.getPaymentStatusFunction;
  if (!["stripe", "paypal", "manual"].includes(selector)) throw new Error("External payment adapter cancellation contract is not configured");
  return executeAdapterFunction({ provider: { ...provider, cancelPaymentFunction: selector }, functionName: "cancelPaymentFunction", args: { paymentId, idempotencyKey } });
}

// features/keystone/utils/shopperError.ts
var import_graphql3 = require("graphql");
function shopperError(message, code) {
  return new import_graphql3.GraphQLError(message, { extensions: { code } });
}

// features/lib/restaurant-order-pricing.ts
init_currency_units();
function toNumber(value, fallback = 0) {
  const parsed = typeof value === "string" ? Number.parseFloat(value) : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
function toMinorUnits2(value, currencyCode2 = "USD") {
  return majorToMinorUnits(toNumber(value), currencyCode2);
}
function isDeliveryOrder(orderType) {
  return orderType === "delivery";
}
function isPickupLikeOrder(orderType) {
  return orderType === "pickup" || orderType === "takeout";
}
function calculateRestaurantTotals({
  subtotal,
  orderType,
  tipPercent,
  deliveryFee,
  deliveryMinimum,
  pickupDiscountPercent,
  taxRate,
  promoDiscount,
  currencyCode: currencyCode2 = "USD"
}) {
  const normalizedSubtotal = toNumber(subtotal);
  const normalizedTipPercent = toNumber(tipPercent);
  const normalizedTaxRate = toNumber(taxRate);
  const normalizedPickupDiscountPercent = toNumber(pickupDiscountPercent);
  const normalizedDeliveryFee = isDeliveryOrder(orderType) ? toMinorUnits2(deliveryFee, currencyCode2) : 0;
  const normalizedDeliveryMinimum = isDeliveryOrder(orderType) ? toMinorUnits2(deliveryMinimum, currencyCode2) : 0;
  const pickupDiscount = isPickupLikeOrder(orderType) ? Math.round(normalizedSubtotal * (normalizedPickupDiscountPercent / 100)) : 0;
  const tax = Math.round(normalizedSubtotal * (normalizedTaxRate / 100));
  const tip = Math.round(normalizedSubtotal * (normalizedTipPercent / 100));
  const beforePromo = normalizedSubtotal - pickupDiscount + normalizedDeliveryFee + tax + tip;
  const appliedPromo = Math.max(0, Math.min(Math.round(toNumber(promoDiscount)), beforePromo - 1));
  const total = beforePromo - appliedPromo;
  const deliveryMinimumNotMet = isDeliveryOrder(orderType) && normalizedDeliveryMinimum > 0 && normalizedSubtotal < normalizedDeliveryMinimum;
  return {
    subtotal: normalizedSubtotal,
    deliveryFee: normalizedDeliveryFee,
    deliveryMinimum: normalizedDeliveryMinimum,
    deliveryMinimumNotMet,
    deliveryMinimumShortfall: deliveryMinimumNotMet ? normalizedDeliveryMinimum - normalizedSubtotal : 0,
    pickupDiscount,
    promoDiscount: appliedPromo,
    tax,
    tip,
    total
  };
}

// features/keystone/utils/deliveryValidation.ts
async function getStoreDeliverySettings(context) {
  return context.sudo().query.StoreSettings.findOne({
    where: { id: "1" },
    query: `
      id
      name
      countryCode
      deliveryEnabled
      deliveryPostalCodes
      deliveryMinimum
      deliveryFee
      pickupDiscount
      taxRate
      currencyCode
      timezone
      estimatedPickup
      estimatedDelivery
    `
  });
}
function getDeliveryErrorMessage(reason) {
  switch (reason) {
    case "delivery_disabled":
      return "Delivery is not available for this restaurant.";
    case "missing_address":
      return "Delivery address is incomplete. Add street address, city, postal code, and country code.";
    case "country_mismatch":
      return "This address is outside the restaurant's delivery country.";
    case "postal_code_outside_zone":
      return "This address is outside the restaurant's delivery zone.";
    case "missing_delivery_zones":
      return "Delivery zones have not been configured for this restaurant.";
    default:
      return "Delivery is not available for this address.";
  }
}
function assertDeliveryModeAllowed(params) {
  if (params.orderType === "delivery" && !params.storeSettings?.deliveryEnabled) {
    throw shopperError("Delivery is not available for this restaurant.", "DELIVERY_UNAVAILABLE");
  }
}
function assertDeliveryAddressComplete(params) {
  if (params.orderType !== "delivery") {
    return;
  }
  if (!params.deliveryAddress || !params.deliveryCity || !params.deliveryZip || !params.deliveryCountryCode) {
    throw shopperError("Delivery address is incomplete. Add street address, city, postal code, and country code.", "DELIVERY_ADDRESS_INCOMPLETE");
  }
}
function assertDeliveryAddressEligible(params) {
  if (params.orderType !== "delivery") {
    return;
  }
  const eligibility = getDeliveryEligibility({
    deliveryEnabled: params.storeSettings?.deliveryEnabled,
    storeCountryCode: params.storeSettings?.countryCode,
    deliveryPostalCodes: params.storeSettings?.deliveryPostalCodes,
    addressCountryCode: params.deliveryCountryCode,
    addressPostalCode: params.deliveryZip
  });
  if (!eligibility.eligible) {
    if (eligibility.reason === "missing_delivery_zones") throw new Error(getDeliveryErrorMessage(eligibility.reason));
    throw shopperError(getDeliveryErrorMessage(eligibility.reason), eligibility.reason === "delivery_disabled" ? "DELIVERY_UNAVAILABLE" : eligibility.reason === "missing_address" ? "DELIVERY_ADDRESS_INCOMPLETE" : "DELIVERY_OUT_OF_ZONE");
  }
}
function normalizeDeliveryFields(data) {
  const next = { ...data };
  if ("deliveryCountryCode" in next) {
    next.deliveryCountryCode = normalizeCountryCode(next.deliveryCountryCode);
  }
  if ("deliveryZip" in next) {
    next.deliveryZip = normalizePostalCode(next.deliveryZip);
  }
  return next;
}

// features/lib/order-ahead.ts
var SLOT_MINUTES = 15;
function prepLeadMinutes(estimate, fallback) {
  const text49 = String(estimate || "").toLowerCase();
  const numbers = (text49.match(/\d+/g) || []).map(Number).filter((value2) => Number.isFinite(value2) && value2 > 0);
  if (!numbers.length) return fallback;
  const value = Math.max(...numbers);
  const minutes = /h(ou)?r/.test(text49) ? value * 60 : value;
  return Math.min(240, Math.max(5, minutes));
}
function leadForOrderType(settings, orderType) {
  return orderType === "delivery" ? prepLeadMinutes(settings?.estimatedDelivery, 45) : prepLeadMinutes(settings?.estimatedPickup, 20);
}
function safeZone(timeZone) {
  try {
    if (timeZone) {
      new Intl.DateTimeFormat("en-US", { timeZone }).format(/* @__PURE__ */ new Date());
      return timeZone;
    }
  } catch {
  }
  return "UTC";
}
function dayKey(at, zone) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}
function slotIsServiceable(hours, timeZone, at, leadMinutes) {
  return orderingWindow(hours, timeZone, new Date(at.getTime() - leadMinutes * 6e4), leadMinutes);
}
function orderAheadSlots(hours, timeZone, leadMinutes, now = /* @__PURE__ */ new Date()) {
  const zone = safeZone(timeZone);
  if (!hours) return [];
  const step = SLOT_MINUTES * 6e4;
  const lastDay = dayKey(new Date(now.getTime() + 864e5), zone);
  const earliest = now.getTime() + leadMinutes * 6e4;
  const slots = [];
  for (let at = Math.ceil(earliest / step) * step; at - now.getTime() <= 50 * 36e5; at += step) {
    const candidate = new Date(at);
    if (dayKey(candidate, zone) > lastDay) break;
    if (slotIsServiceable(hours, zone, candidate, leadMinutes)) slots.push(candidate);
  }
  return slots;
}
function checkScheduledTime(settings, orderType, value, now = /* @__PURE__ */ new Date()) {
  const at = value instanceof Date ? value : new Date(String(value || ""));
  if (Number.isNaN(at.getTime())) return { ok: false, message: "Choose a valid pickup time." };
  const lead = leadForOrderType(settings, orderType);
  const slots = orderAheadSlots(settings?.hours, settings?.timezone, lead, now);
  if (!slots.some((slot) => slot.getTime() === at.getTime())) {
    return { ok: false, message: "That time is no longer available. Choose another time." };
  }
  return { ok: true, fireAt: new Date(at.getTime() - lead * 6e4) };
}
function slotDayLabel(at, timeZone, now = /* @__PURE__ */ new Date()) {
  const zone = safeZone(timeZone);
  const key = dayKey(at, zone);
  if (key === dayKey(now, zone)) return "Today";
  if (key === dayKey(new Date(now.getTime() + 864e5), zone)) return "Tomorrow";
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" }).format(at);
}
function formatSlotTime(at, timeZone, locale = "en-US") {
  return new Intl.DateTimeFormat(locale || "en-US", { timeZone: safeZone(timeZone), hour: "numeric", minute: "2-digit" }).format(new Date(at));
}
function formatScheduled(at, timeZone, locale = "en-US", now = /* @__PURE__ */ new Date()) {
  const date = new Date(at);
  return `${slotDayLabel(date, timeZone, now)} ${formatSlotTime(date, timeZone, locale)}`;
}

// features/lib/order-confirmation-text.ts
function orderReceivedText(input) {
  const store = input.storeName?.trim() || "the restaurant";
  const kind = input.orderType === "delivery" ? "delivery" : input.orderType === "dine_in" ? "dine-in" : "pickup";
  const money3 = new Intl.NumberFormat("en-US", { style: "currency", currency: (input.currencyCode || "USD").toUpperCase() }).format(input.total / 100);
  return [
    `Thanks for your order from ${store}.`,
    "",
    `Order ${input.orderNumber} (${kind}) is in.`,
    input.scheduledLabel ? `Scheduled for ${input.scheduledLabel}.` : null,
    `Total ${money3}${input.paid ? ", paid by card" : ""}.`,
    input.statusUrl ? `
Track your order: ${input.statusUrl}` : null,
    "",
    "Need to change something? Contact the restaurant and quote your order number."
  ].filter((line) => line !== null).join("\n");
}

// features/keystone/utils/weeklyMenu.ts
async function storeClock(context) {
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "timezone locale" });
  return { timezone: settings?.timezone || "UTC", locale: settings?.locale || "en-US" };
}
async function publishedWeeks(context, fromDate) {
  return await context.sudo().query.WeeklyMenu.findMany({
    where: { status: { equals: "published" }, cookDate: { gte: fromDate } },
    orderBy: [{ cookDate: "asc" }],
    query: "id title cookDate status note menuItems { id }"
  });
}
async function getCurrentWeeklyMenu(context, now = /* @__PURE__ */ new Date()) {
  const { timezone, locale } = await storeClock(context);
  const menus = await publishedWeeks(context, venueDateString(now, timezone));
  const menu = pickCurrentWeeklyMenu(menus, timezone, now);
  return menu ? { menu, phase: weeklyPhase(menu, timezone, now), timezone, locale } : null;
}
async function assertWeeklyOrderable(context, menuItem, stage) {
  const current = await getCurrentWeeklyMenu(context);
  if (!current) throw shopperError("This week's meals aren't published yet. Please check back soon.", "WEEKLY_MENU_UNAVAILABLE");
  const { menu, phase, timezone, locale } = current;
  if (!(menu.menuItems || []).some((item) => item.id === menuItem.id)) {
    throw shopperError(`${menuItem.name || "This meal"} isn't on the menu for ${formatCookDay(menu.cookDate, locale)}.`, "NOT_ON_WEEKLY_MENU");
  }
  if (stage === "pay" && phase !== "open") {
    throw shopperError(weeklyStatusLine(menu, timezone, locale).text + " Orders and payments are taken Monday to Friday.", "WEEKLY_ORDERING_CLOSED");
  }
  return menu;
}
async function resolveWeeklyMenuForOrder(context, menuItemIds, at = /* @__PURE__ */ new Date()) {
  const { timezone } = await storeClock(context);
  const menus = await publishedWeeks(context, venueDateString(at, timezone));
  const ids = menuItemIds.filter(Boolean);
  return menus.find((menu) => ids.every((id) => (menu.menuItems || []).some((item) => item.id === id))) || menus[0] || null;
}

// features/keystone/utils/cartItemValidation.ts
function normalizeCartQuantity(value) {
  const quantity2 = Number(value);
  if (!Number.isInteger(quantity2) || quantity2 < 1 || quantity2 > 99) {
    throw shopperError("Quantity must be a whole number between 1 and 99", "INVALID_QUANTITY");
  }
  return quantity2;
}
function normalizeSpecialInstructions(value) {
  if (value == null) return "";
  if (typeof value !== "string") throw shopperError("Special instructions must be text", "INVALID_CART_INPUT");
  const normalized = value.trim();
  if (normalized.length > 500) throw shopperError("Special instructions cannot exceed 500 characters", "INVALID_CART_INPUT");
  return normalized;
}
function validateModifierSelections(availableModifiers, requestedModifierIds = []) {
  const uniqueIds = Array.from(new Set(requestedModifierIds.filter(Boolean)));
  if (uniqueIds.length !== requestedModifierIds.length) {
    throw shopperError("A modifier cannot be selected more than once", "INVALID_MODIFIERS");
  }
  const byId = new Map(availableModifiers.map((modifier) => [modifier.id, modifier]));
  const selected = uniqueIds.map((id) => {
    const modifier = byId.get(id);
    if (!modifier) throw shopperError("One or more selected modifiers do not belong to this menu item", "INVALID_MODIFIERS");
    return modifier;
  });
  const groups = /* @__PURE__ */ new Map();
  for (const modifier of availableModifiers) {
    const key = modifier.modifierGroup || "addons";
    groups.set(key, [...groups.get(key) || [], modifier]);
  }
  for (const [group, groupModifiers] of groups) {
    const selectedCount = selected.filter((modifier) => modifier.modifierGroup === group).length;
    const required = groupModifiers.some((modifier) => Boolean(modifier.required));
    const configuredMinimum = Math.max(0, ...groupModifiers.map((modifier) => Number(modifier.minSelections || 0)));
    const minimum = Math.max(required ? 1 : 0, configuredMinimum);
    const configuredMaximum = groupModifiers.map((modifier) => Number(modifier.maxSelections || 0)).filter((maximum2) => maximum2 > 0);
    const maximum = configuredMaximum.length > 0 ? Math.min(...configuredMaximum) : groupModifiers.length;
    if (selectedCount < minimum) {
      throw shopperError(`Select at least ${minimum} option${minimum === 1 ? "" : "s"} from ${group}`, "INVALID_MODIFIERS");
    }
    if (selectedCount > maximum) {
      throw shopperError(`Select no more than ${maximum} option${maximum === 1 ? "" : "s"} from ${group}`, "INVALID_MODIFIERS");
    }
  }
  return selected;
}
async function validateCartItemInput(context, input, ordering = {}) {
  if (!input.menuItemId) throw shopperError("Menu item is required", "MENU_ITEM_REQUIRED");
  const menuItem = await context.sudo().query.MenuItem.findOne({
    where: { id: input.menuItemId },
    query: `
      id
      name
      price
      available
      mealPeriods
      category { mealPeriods }
      thumbnail
      kitchenStation
      modifiers {
        id
        name
        modifierGroup
        modifierGroupLabel
        required
        minSelections
        maxSelections
        priceAdjustment
      }
    `
  });
  if (!menuItem) throw shopperError("Menu item not found", "MENU_ITEM_NOT_FOUND");
  if (!menuItem.available) throw shopperError(`${menuItem.name || "Selected item"} is unavailable`, "ITEM_UNAVAILABLE");
  if (ordering.weekly) {
    await assertWeeklyOrderable(context, menuItem, ordering.weekly);
  } else {
    const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "name timezone hours estimatedPickup estimatedDelivery" });
    const hasLaterSlot = settings?.hours ? orderAheadSlots(settings.hours, settings.timezone, leadForOrderType(settings, ordering.orderType)).length > 0 : false;
    assertOrderingAvailable(settings, menuItem, /* @__PURE__ */ new Date(), {
      at: ordering.at ? new Date(ordering.at) : null,
      allowLater: ordering.allowLater,
      hasLaterSlot
    });
  }
  const quantity2 = normalizeCartQuantity(input.quantity);
  const specialInstructions = normalizeSpecialInstructions(input.specialInstructions);
  const modifiers = validateModifierSelections(
    (menuItem.modifiers || []).map((modifier) => ({
      ...modifier,
      priceAdjustment: Math.round(Number(modifier.priceAdjustment || 0))
    })),
    input.modifierIds || []
  );
  const basePrice = Math.round(Number(menuItem.price || 0));
  const modifierTotal = modifiers.reduce((sum, modifier) => sum + modifier.priceAdjustment, 0);
  const unitPrice = basePrice + modifierTotal;
  if (unitPrice < 0) throw shopperError("Selected modifiers cannot make the item price negative", "INVALID_MODIFIERS");
  return {
    menuItem: {
      id: menuItem.id,
      name: menuItem.name || "Item",
      price: basePrice,
      thumbnail: menuItem.thumbnail || null,
      kitchenStation: menuItem.kitchenStation || null
    },
    modifiers,
    quantity: quantity2,
    specialInstructions,
    unitPrice
  };
}

// features/keystone/mutations/completeActiveCart.ts
init_audit();

// features/keystone/utils/orderPricingPolicy.ts
init_audit();
async function freezeOrderPricingPolicy(tx, orderId, input, actorId) {
  const taxRate = Number(input?.taxRate || 0);
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) throw new Error("Invalid order tax policy");
  const policy = { version: 1, taxRate, currencyCode: String(input?.currencyCode || "USD"), deliveryFee: input?.deliveryFee ?? null, deliveryMinimum: input?.deliveryMinimum ?? null, pickupDiscount: input?.pickupDiscount ?? null, serviceCharge: 0, taxBasis: "item-subtotal-before-discount", voluntaryTip: true, legacyInferred: Boolean(input?.legacyInferred) };
  const event = await appendAuditEventWithClient(tx, actorId, { eventKey: `pricing-policy:${orderId}`, eventType: "order.pricing_policy", entityType: "RestaurantOrder", entityId: orderId, after: policy });
  return event.after;
}
async function getOrderPricingPolicy(tx, orderId, fallback) {
  const existing = await tx.auditEvent.findUnique({ where: { eventKey: `pricing-policy:${orderId}` } });
  if (existing) return existing.after;
  const order = await tx.restaurantOrder.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found");
  return freezeOrderPricingPolicy(tx, orderId, { ...fallback, currencyCode: order.currencyCode, taxRate: order.subtotal > 0 ? Number(order.tax) * 100 / Number(order.subtotal) : fallback?.taxRate || 0, legacyInferred: true });
}
function recordedDeliveryCharge(order) {
  return order.orderType === "delivery" ? Math.max(0, Number(order.total) - Number(order.subtotal) - Number(order.tax) - Number(order.tip || 0) + Number(order.discount || 0)) : 0;
}

// features/keystone/mutations/completeActiveCart.ts
init_restaurantNotifications();
init_smtp();

// features/keystone/utils/checkoutProviderObservation.ts
function currencyCode(value) {
  return String(value || "").toUpperCase();
}
function assertAmount(value, expected, label) {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 0 || amount !== expected) {
    throw new Error(`${label} amount does not match the reserved checkout quote`);
  }
  return amount;
}
function assertCheckoutProviderObservation(observation, expectedAmount, expectedCurrencyCode) {
  if (!Number.isSafeInteger(expectedAmount) || expectedAmount <= 0) {
    throw new Error("Reserved checkout amount is invalid");
  }
  const observedCurrency = currencyCode(observation?.currencyCode ?? observation?.currency);
  if (!/^[A-Z]{3}$/.test(observedCurrency) || observedCurrency !== currencyCode(expectedCurrencyCode)) {
    throw new Error("Provider currency does not match the reserved checkout quote");
  }
  const amount = assertAmount(observation?.amount, expectedAmount, "Provider");
  if (observation.status === "requires_capture") {
    if (Array.isArray(observation.refunds) && observation.refunds.length > 0) {
      throw new Error("Uncaptured checkout unexpectedly contains refund evidence");
    }
    return;
  }
  if (observation.status !== "succeeded") {
    throw new Error(`Payment not successful. Status: ${String(observation.status || "unknown")}`);
  }
  if (observation.refundsComplete !== true || !Array.isArray(observation.refunds)) {
    throw new Error("Provider refund history is incomplete; operator reconciliation required");
  }
  let refundedAmount = 0;
  for (const refund of observation.refunds) {
    if (refund.status === "failed") continue;
    if (refund.status !== "succeeded") {
      throw new Error("Provider has an unresolved refund; operator reconciliation required");
    }
    const refundCurrency = currencyCode(refund.currencyCode ?? refund.currency);
    const refundAmount = Number(refund.amount);
    if (!/^[A-Z]{3}$/.test(refundCurrency) || refundCurrency !== observedCurrency || !Number.isSafeInteger(refundAmount) || refundAmount <= 0) {
      throw new Error("Provider refund evidence has invalid amount or currency");
    }
    refundedAmount += refundAmount;
    if (!Number.isSafeInteger(refundedAmount)) {
      throw new Error("Provider refund total exceeds the supported amount range");
    }
  }
  if (amount - refundedAmount !== expectedAmount) {
    throw new Error("Provider net captured amount does not match the reserved checkout quote");
  }
}
function assertCapturedCheckoutPayment(capture, expectedAmount, expectedCurrencyCode) {
  if (capture?.status !== "succeeded") {
    throw new Error("Payment capture did not succeed; operator reconciliation required");
  }
  if (currencyCode(capture.currencyCode ?? capture.currency) !== currencyCode(expectedCurrencyCode)) {
    throw new Error("Captured payment currency does not match the reserved checkout quote");
  }
  assertAmount(capture.amount, expectedAmount, "Captured payment");
}

// features/keystone/utils/orderingCapacity.ts
var UNPAID_HOLD_MS = 30 * 60 * 1e3;
async function assertOnlineOrderingCapacity(tx) {
  const settings = await tx.storeSettings.findUnique({ where: { id: 1 }, select: { hours: true } });
  const raw = settings?.hours?._ordering?.maxActiveOnlineOrders;
  if (raw == null || raw === 0) return;
  const limit = Number(raw);
  if (!Number.isInteger(limit) || limit < 1 || limit > 1e3) throw new Error("Invalid active online-order capacity setting");
  const active = await tx.restaurantOrder.count({ where: { orderSource: "online", status: { in: ["open", "sent_to_kitchen", "in_progress", "ready", "dispatched"] } } });
  const reserved = await tx.paymentSession.count({ where: { isSelected: true, paymentCollection: { cart: { orderId: null } }, OR: [
    ...["provider_pending", "unknown", "finalizing", "cancelling"].map((state2) => ({ data: { path: ["state"], equals: state2 } })),
    ...["initializing", "ready"].map((state2) => ({ data: { path: ["state"], equals: state2 }, createdAt: { gte: new Date(Date.now() - UNPAID_HOLD_MS) } }))
  ] } });
  if (active + reserved >= limit) throw new Error("The restaurant is at its online order limit. Please retry later or contact the restaurant");
}

// features/keystone/utils/checkoutReservation.ts
var import_node_crypto10 = __toESM(require("node:crypto"));
var FROZEN = ["initializing", "provider_pending", "ready", "unknown", "finalizing", "cancelling"];
function checkoutCartSignature(cart, fallbackCart) {
  const fallbackItems = new Map((fallbackCart?.items || []).map((item) => [item.id, item]));
  return JSON.stringify({
    userId: cart.userId || cart.user?.id || null,
    fields: ["orderType", "email", "customerName", "customerPhone", "deliveryAddress", "deliveryAddress2", "deliveryCity", "deliveryState", "deliveryZip", "deliveryCountryCode", "tipPercent"].map((field) => cart[field] || ""),
    // Order ahead joins the signature only when chosen, so quotes made before this field existed still match.
    ...cart.scheduledFor ? { scheduledFor: new Date(cart.scheduledFor).toISOString() } : {},
    items: (cart.items || []).map((item) => {
      const fallback = fallbackItems.get(item.id);
      return {
        id: item.id,
        menuItemId: item.menuItemId || item.menuItem?.id || fallback?.menuItemId || fallback?.menuItem?.id || null,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions || "",
        modifiers: ((item.modifiers?.length ? item.modifiers : fallback?.modifiers) || []).map((modifier) => modifier.id).sort()
      };
    }).sort((left, right) => left.id.localeCompare(right.id))
  });
}
function assertCheckoutQuoteState(input) {
  const { cart, session, quote, cartId, paymentCollectionId, providerId, sessionId } = input;
  const total = Number(quote?.pricing?.total);
  if (quote?.version !== 1 || !quote.cart || !Number.isSafeInteger(total) || total < 0) {
    throw new Error("Checkout quote is invalid; cancel or reconcile this attempt before retrying");
  }
  if (cart?.id !== cartId || session?.id !== sessionId) throw new Error("Checkout cart/session identity changed; refresh and reconcile the attempt");
  if (!paymentCollectionId || cart.paymentCollectionId !== paymentCollectionId || session.paymentCollectionId !== paymentCollectionId) {
    throw new Error("Checkout payment collection changed; reconcile the original attempt");
  }
  if (session.paymentProviderId !== providerId) throw new Error("Checkout payment provider changed; reconcile the original attempt");
  if (!session.isSelected || !session.isInitiated || ["cancelled", "cancelling"].includes(session.data?.state)) {
    throw new Error("Checkout was cancelled, replaced, or not initiated; refresh checkout");
  }
  if (idempotencyFingerprint(session.data?.checkoutQuote || {}) !== idempotencyFingerprint(quote)) {
    throw new Error("Checkout quote changed after review; reconcile the original attempt");
  }
  const expectedCartSignature = quote.cartSignature || checkoutCartSignature(quote.cart);
  if (checkoutCartSignature(cart, quote.cart) !== expectedCartSignature) {
    throw new Error("Cart changed after checkout review; cancel or reconcile the original attempt");
  }
  if (Number(session.amount) !== total) throw new Error("Payment session amount no longer matches the reviewed quote; reconcile the original attempt");
}
async function claimCheckoutSession(prisma, input) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.cart.findUnique({ where: { id: input.cart.id }, include: { items: { include: { modifiers: true } }, paymentCollection: { include: { paymentSessions: true } } } });
    if (!current || current.orderId) throw new Error("Cart is missing or already placed");
    const active = current.paymentCollection?.paymentSessions?.find((session2) => session2.isSelected && session2.data?.checkoutQuote && FROZEN.includes(session2.data.state));
    if (active) {
      if (active.paymentProviderId !== input.providerId) throw new Error("Resolve the existing payment attempt before changing provider");
      return { session: active, replay: true };
    }
    if (checkoutCartSignature(current) !== checkoutCartSignature(input.cart)) throw new Error("Cart changed while reserving checkout; refresh before payment");
    await assertOnlineOrderingCapacity(tx);
    const collection = current.paymentCollection || await tx.paymentCollection.create({ data: { amount: input.checkoutQuote.pricing.total, description: "default" } });
    await tx.cart.update({ where: { id: current.id }, data: { paymentCollectionId: collection.id } });
    await tx.paymentCollection.update({ where: { id: collection.id }, data: { amount: input.checkoutQuote.pricing.total } });
    await tx.paymentSession.updateMany({ where: { paymentCollectionId: collection.id }, data: { isSelected: false } });
    const idempotencyKey = import_node_crypto10.default.createHash("sha256").update(`${input.fingerprint}:${import_node_crypto10.default.randomUUID()}`).digest("hex");
    const session = await tx.paymentSession.create({ data: {
      paymentCollectionId: collection.id,
      paymentProviderId: input.providerId,
      amount: input.checkoutQuote.pricing.total,
      idempotencyKey,
      isSelected: true,
      isInitiated: false,
      data: { providerCode: input.providerCode, state: "initializing", checkoutQuote: input.checkoutQuote }
    } });
    return { session, replay: false };
  }, { isolationLevel: "Serializable" });
}

// features/keystone/mutations/completeActiveCart.ts
var VERIFIED_PROVIDER_CHECKOUT = Symbol("verified-provider-checkout");
async function assertLiveCheckoutQuote(tx, input) {
  const liveCart = await tx.cart.findUnique({
    where: { id: input.cartId },
    include: {
      user: { select: { id: true } },
      items: { include: { menuItem: { select: { id: true } }, modifiers: { select: { id: true } } } }
    }
  });
  const liveSession = await tx.paymentSession.findUnique({ where: { id: input.sessionId } });
  assertCheckoutQuoteState({
    cart: liveCart,
    session: liveSession,
    quote: input.quote,
    cartId: input.cartId,
    paymentCollectionId: input.paymentCollectionId,
    providerId: input.providerId,
    sessionId: input.sessionId
  });
  return liveSession;
}
async function completeActiveCart(root, { cartId, paymentSessionId }, context, internal) {
  const sudoContext = context.sudo();
  if (internal?.token !== VERIFIED_PROVIDER_CHECKOUT) await assertCanAccessCart(context, cartId, "checkout");
  let cart = await sudoContext.query.Cart.findOne({
    where: { id: cartId },
    query: `
      id
      orderType
      subtotal
      email
      customerName
      customerPhone
      deliveryAddress
      deliveryAddress2
      deliveryCity
      deliveryState
      deliveryZip
      deliveryCountryCode
      tipPercent
      scheduledFor
      createdAt
      user { id hasAccount createdAt }
      order { id orderNumber secretKey status }
      paymentCollection {
        id
        amount
        paymentSessions {
          id
          idempotencyKey
          isSelected
          isInitiated
          amount
          data
          paymentProvider {
            id
            code
            capturePaymentFunction
            getPaymentStatusFunction
          }
        }
      }
      items {
        id
        thumbnail
        quantity
        specialInstructions
        menuItem {
          id
          name
          price
          thumbnail
        }
        modifiers {
          id
          name
          priceAdjustment
        }
      }
    `
  });
  if (!cart) throw new Error("Cart not found");
  if (cart.order?.id) {
    if (isKitchenActiveOrderStatus(cart.order.status)) await syncKitchenTicketsForOrder(cart.order.id, context);
    return cart.order;
  }
  if (!cart.items?.length) throw shopperError("Cart is empty", "CART_EMPTY");
  const selectedSession = paymentSessionId ? cart.paymentCollection?.paymentSessions?.find(
    (session) => session.id === paymentSessionId
  ) : cart.paymentCollection?.paymentSessions?.find((session) => session.isSelected);
  if (!selectedSession) {
    throw new Error("No selected payment session found for this cart.");
  }
  if (!selectedSession.isSelected || selectedSession.data?.state === "cancelled") throw new Error("Payment session was cancelled or replaced; refresh checkout");
  const sessionData = selectedSession.data || {};
  const quote = sessionData.checkoutQuote;
  const liveCustomerContext = { createdAt: cart.createdAt, user: cart.user };
  if (quote?.version === 1) cart = { ...cart, ...quote.cart, paymentCollection: cart.paymentCollection };
  const validatedItems = quote?.version === 1 ? quote.items : await Promise.all(
    cart.items.map(
      (item) => validateCartItemInput(context, {
        menuItemId: item.menuItem?.id,
        quantity: item.quantity,
        modifierIds: (item.modifiers || []).map((modifier) => modifier.id),
        specialInstructions: item.specialInstructions
      }, { at: cart.scheduledFor || null, orderType: cart.orderType, weekly: "pay" })
    )
  );
  let paymentData = { ...sessionData };
  const providerCode = selectedSession.paymentProvider?.code || sessionData?.providerCode;
  const providerPaymentId = sessionData?.paymentIntentId || sessionData?.orderId;
  const paymentProvider = selectedSession.paymentProvider;
  if (internal?.token === VERIFIED_PROVIDER_CHECKOUT && (paymentProvider?.id !== internal.providerId || providerPaymentId !== internal.providerPaymentId || !quote)) throw new Error("Verified provider event does not match this checkout quote");
  if (!paymentProvider) {
    throw new Error("Selected payment session is missing payment provider information.");
  }
  const isManual = providerCode === "pp_system_default" || providerCode?.startsWith("pp_manual");
  let paymentResult = {
    status: "manual_pending",
    paymentIntentId: null
  };
  const settings = await getStoreDeliverySettings(context);
  const currencyCode2 = quote?.currencyCode || settings?.currencyCode || "USD";
  const subtotal = validatedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  if (!quote) assertDeliveryAddressComplete({
    orderType: cart.orderType,
    deliveryAddress: cart.deliveryAddress,
    deliveryCity: cart.deliveryCity,
    deliveryCountryCode: cart.deliveryCountryCode,
    deliveryZip: cart.deliveryZip
  });
  if (!quote) assertDeliveryAddressEligible({
    orderType: cart.orderType,
    storeSettings: settings,
    deliveryCountryCode: cart.deliveryCountryCode,
    deliveryZip: cart.deliveryZip
  });
  const { tax, tip, pickupDiscount: basePickupDiscount, promoDiscount = 0, deliveryFee, total, deliveryMinimumNotMet } = quote?.pricing || calculateRestaurantTotals({
    subtotal,
    orderType: cart.orderType,
    tipPercent: cart.tipPercent,
    deliveryFee: settings?.deliveryFee,
    deliveryMinimum: settings?.deliveryMinimum,
    pickupDiscountPercent: settings?.pickupDiscount,
    taxRate: settings?.taxRate,
    currencyCode: currencyCode2
  });
  const pickupDiscount = Number(basePickupDiscount || 0) + Number(promoDiscount || 0);
  if (deliveryMinimumNotMet) {
    throw shopperError(`Delivery orders require a minimum subtotal of ${settings?.deliveryMinimum || "0.00"}.`, "DELIVERY_MINIMUM_NOT_MET");
  }
  const orderTypeMap = {
    pickup: "takeout",
    delivery: "delivery"
  };
  const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${require("crypto").randomBytes(3).toString("hex").toUpperCase()}`;
  const { customerId, isGuest } = resolveOrderCustomer(liveCustomerContext);
  const secretKey = !customerId ? require("crypto").randomBytes(32).toString("hex") : "";
  const isDeliveryOrder2 = cart.orderType === "delivery";
  if (Number(selectedSession.amount || 0) !== total && !isManual) {
    throw shopperError("Cart total changed. Please return to payment and confirm your payment method again.", "CART_TOTAL_CHANGED");
  }
  const prisma = context.prisma;
  if (quote?.version === 1) {
    await prisma.$transaction(async (tx) => {
      const current = await assertLiveCheckoutQuote(tx, {
        cartId,
        paymentCollectionId: cart.paymentCollection?.id || null,
        sessionId: selectedSession.id,
        providerId: paymentProvider.id,
        quote
      });
      if (!isManual) {
        await tx.paymentSession.update({ where: { id: current.id }, data: { data: { ...current.data, state: "finalizing" } } });
      }
    }, { isolationLevel: "Serializable" });
  } else if (!isManual) {
    await prisma.$transaction(async (tx) => {
      const current = await tx.paymentSession.findUnique({ where: { id: selectedSession.id } });
      if (!current?.isSelected || ["cancelled", "cancelling"].includes(current.data?.state)) throw new Error("Checkout is being cancelled; no capture was started");
      await tx.paymentSession.update({ where: { id: current.id }, data: { data: { ...current.data, state: "finalizing" } } });
    }, { isolationLevel: "Serializable" });
  }
  if (!isManual) {
    if (!providerPaymentId) {
      throw new Error("Selected payment session is missing provider payment data.");
    }
    try {
      const status = await getPaymentStatus({
        provider: paymentProvider,
        paymentId: providerPaymentId
      });
      assertCheckoutProviderObservation(status, total, currencyCode2);
      if (status.status === "succeeded") {
        paymentResult = { status: "succeeded", paymentIntentId: providerPaymentId };
      } else if (status.status === "requires_capture") {
        const captured = await capturePayment({
          provider: paymentProvider,
          paymentId: providerPaymentId,
          amount: total,
          idempotencyKey: `capture:${selectedSession.idempotencyKey || selectedSession.id}`
        });
        assertCapturedCheckoutPayment(captured, total, currencyCode2);
        const captureId = captured.data?.purchase_units?.[0]?.payments?.captures?.[0]?.id || captured.data?.id || null;
        paymentData = {
          ...paymentData,
          capture: captured.data || captured,
          captureId
        };
        const capturedStatus = await getPaymentStatus({
          provider: paymentProvider,
          paymentId: providerPaymentId
        });
        assertCheckoutProviderObservation(capturedStatus, total, currencyCode2);
        paymentResult = {
          status: "succeeded",
          paymentIntentId: providerPaymentId
        };
      } else {
        throw new Error(`Payment not successful. Status: ${status.status}`);
      }
      if (paymentResult.status === "failed") {
        throw new Error("Payment capture failed");
      }
    } catch (error) {
      const current = await context.prisma.paymentSession.findUnique({ where: { id: selectedSession.id } });
      if (current?.data?.state === "finalizing") await context.prisma.paymentSession.update({ where: { id: current.id }, data: { data: { ...current.data, state: "unknown" } } });
      throw error;
    }
  }
  const paymentMethodMap = {
    pp_stripe_stripe: "credit_card",
    pp_paypal_paypal: "paypal",
    pp_system_default: "cash"
  };
  const paymentIdempotencyKey = `checkout:${selectedSession.idempotencyKey || selectedSession.id}`;
  const scheduledFor = cart.scheduledFor ? new Date(cart.scheduledFor) : null;
  const fireAt = scheduledFor && !Number.isNaN(scheduledFor.getTime()) ? new Date(scheduledFor.getTime() - leadForOrderType(settings, cart.orderType) * 6e4) : null;
  const schedule = scheduledFor && fireAt ? { scheduledFor, fireAt, ...fireAt.getTime() > Date.now() ? { onHold: true, holdReason: SCHEDULED_HOLD_REASON } : {} } : {};
  const weeklyMenu = await resolveWeeklyMenuForOrder(
    context,
    (validatedItems || []).map((item) => String(item?.menuItem?.id || item?.menuItemId || "")),
    quote?.createdAt ? new Date(quote.createdAt) : /* @__PURE__ */ new Date()
  ).catch(() => null);
  const result2 = await prisma.$transaction(async (tx) => {
    const lockedCart = await tx.cart.findUnique({
      where: { id: cartId },
      include: {
        user: { select: { id: true } },
        items: { include: { menuItem: { select: { id: true } }, modifiers: { select: { id: true } } } }
      }
    });
    if (!lockedCart) throw new Error("Cart not found");
    if (lockedCart.orderId) {
      const existingOrder = await tx.restaurantOrder.findUnique({ where: { id: lockedCart.orderId } });
      return { order: existingOrder, payment: null, replay: true };
    }
    const currentSession = await tx.paymentSession.findUnique({ where: { id: selectedSession.id } });
    if (!currentSession?.isSelected || ["cancelled", "cancelling"].includes(currentSession.data?.state)) throw new Error("Checkout was cancelled before order placement; reconcile its payment if needed");
    if (quote?.version === 1) assertCheckoutQuoteState({
      cart: lockedCart,
      session: currentSession,
      quote,
      cartId,
      paymentCollectionId: cart.paymentCollection?.id || null,
      providerId: paymentProvider.id,
      sessionId: selectedSession.id
    });
    const order = await tx.restaurantOrder.create({
      data: {
        orderNumber,
        orderType: orderTypeMap[cart.orderType || "pickup"] || "takeout",
        orderSource: "online",
        status: isManual ? "open" : "sent_to_kitchen",
        guestCount: 1,
        subtotal,
        tax,
        tip,
        discount: pickupDiscount,
        total,
        currencyCode: currencyCode2,
        customerId: customerId || null,
        customerName: cart.customerName || "",
        customerEmail: cart.email || "",
        customerPhone: cart.customerPhone || "",
        deliveryAddress: isDeliveryOrder2 ? cart.deliveryAddress || "" : "",
        deliveryAddress2: isDeliveryOrder2 ? cart.deliveryAddress2 || "" : "",
        deliveryCity: isDeliveryOrder2 ? cart.deliveryCity || "" : "",
        deliveryState: isDeliveryOrder2 ? cart.deliveryState || "" : "",
        deliveryZip: isDeliveryOrder2 ? cart.deliveryZip || "" : "",
        deliveryCountryCode: isDeliveryOrder2 ? cart.deliveryCountryCode || "" : "",
        secretKey,
        ...weeklyMenu ? { weeklyMenuId: weeklyMenu.id } : {},
        ...schedule,
        ...quote?.promo?.discountId ? { discounts: { connect: { id: quote.promo.discountId } } } : {}
      }
    });
    if (quote?.promo?.discountId) {
      const claimed = await tx.$executeRaw`UPDATE "Discount" SET "usageCount" = "usageCount" + 1 WHERE "id" = ${quote.promo.discountId} AND "isDisabled" = false AND ("usageLimit" IS NULL OR "usageCount" < "usageLimit")`;
      if (!claimed && isManual) throw new Error("That promo code has been fully used. Cancel the unpaid checkout and remove the code.");
    }
    if (quote?.pricingPolicy) await freezeOrderPricingPolicy(tx, order.id, quote.pricingPolicy, context.session?.itemId);
    else await getOrderPricingPolicy(tx, order.id, settings);
    const snapshotItems = validatedItems.map((item) => ({
      quantity: item.quantity,
      price: item.unitPrice,
      itemNameSnapshot: item.menuItem.name,
      itemThumbnailSnapshot: item.menuItem.thumbnail || "",
      kitchenStationSnapshot: item.menuItem.kitchenStation || "expo",
      menuItemIdSnapshot: item.menuItem.id,
      modifiersSnapshot: item.modifiers.map((modifier) => ({
        id: modifier.id,
        name: modifier.name,
        modifierGroup: modifier.modifierGroup,
        modifierGroupLabel: modifier.modifierGroupLabel || null,
        priceAdjustment: modifier.priceAdjustment
      })),
      specialInstructions: item.specialInstructions,
      menuItemId: quote ? null : item.menuItem.id,
      appliedModifiers: !quote && item.modifiers.length ? { connect: item.modifiers.map((modifier) => ({ id: modifier.id })) } : void 0
    }));
    for (const [index, snapshot2] of snapshotItems.entries()) {
      const item = await tx.orderItem.create({ data: { ...snapshot2, orderId: order.id, originalOrderIdSnapshot: order.id } });
      if (quote) await attachCheckoutRecipeWithClient(tx, selectedSession.id, index, item.id, context.session?.itemId);
    }
    const payment = await tx.payment.create({
      data: {
        idempotencyKey: paymentIdempotencyKey,
        reservedAt: /* @__PURE__ */ new Date(),
        amount: total,
        status: paymentResult.status === "succeeded" ? "succeeded" : "pending",
        paymentMethod: paymentMethodMap[providerCode || "pp_system_default"] || "cash",
        currencyCode: currencyCode2,
        tipAmount: tip,
        providerPaymentId: paymentResult.paymentIntentId || "",
        data: paymentData || {},
        processedAt: paymentResult.status === "succeeded" ? /* @__PURE__ */ new Date() : null,
        orderId: order.id,
        paymentProviderId: paymentProvider.id,
        paymentCollectionId: cart.paymentCollection?.id || null
      }
    });
    if (cart.paymentCollection?.id) {
      await tx.paymentCollection.update({ where: { id: cart.paymentCollection.id }, data: { amount: total } });
    }
    if (isManual && !quote && Number(selectedSession.amount || 0) !== total) {
      await tx.paymentSession.update({ where: { id: selectedSession.id }, data: { amount: total } });
    }
    await tx.cart.update({ where: { id: cartId }, data: { orderId: order.id } });
    await appendAuditEventWithClient(tx, context.session?.itemId, {
      eventKey: `checkout-completed:${order.id}`,
      eventType: "checkout.completed",
      entityType: "RestaurantOrder",
      entityId: order.id,
      after: { total, paymentStatus: payment.status, isGuestOrder: isGuest },
      metadata: { paymentSessionId: selectedSession.id, paymentIdempotencyKey }
    });
    if (payment.status === "succeeded") {
      await issueReceiptWithClient(tx, context.session?.itemId, {
        kind: "sale",
        entityId: payment.id,
        orderId: order.id,
        paymentId: payment.id,
        amount: total,
        currencyCode: currencyCode2,
        snapshot: {
          orderNumber: order.orderNumber,
          items: validatedItems,
          subtotal,
          tax,
          tip,
          discount: pickupDiscount,
          deliveryFee,
          total
        }
      });
    }
    await enqueueRestaurantNotification(tx, context.session?.itemId, {
      eventKey: `notification:order-confirmed:${order.id}`,
      entityType: "RestaurantOrder",
      entityId: order.id,
      to: cart.email || "",
      subject: `Order ${order.orderNumber} received`,
      text: orderReceivedText({
        storeName: settings?.name,
        orderType: order.orderType,
        orderNumber: order.orderNumber,
        total,
        currencyCode: currencyCode2,
        paid: ["succeeded", "captured", "paid"].includes(String(payment.status || "").toLowerCase()),
        scheduledLabel: scheduledFor ? formatScheduled(scheduledFor, settings?.timezone) : null,
        statusUrl: process.env.SMTP_STORE_LINK ? `${process.env.SMTP_STORE_LINK.replace(/\/$/, "")}/order/confirmed/${order.id}${order.secretKey ? `?secretKey=${order.secretKey}` : ""}` : null
      })
    });
    return { order, payment, replay: false };
  }, { isolationLevel: "Serializable", maxWait: 1e4, timeout: 3e4 });
  if (isKitchenActiveOrderStatus(result2.order.status)) {
    await syncKitchenTicketsForOrder(result2.order.id, context);
  }
  if (!result2.replay && process.env.SMTP_HOST && process.env.SMTP_FROM) {
    await deliverOrderConfirmationNow(context, result2.order.id, smtpNotificationTransport);
  }
  return {
    id: result2.order.id,
    orderNumber: result2.order.orderNumber,
    secretKey: result2.order.secretKey,
    status: result2.order.status
  };
}
async function completeVerifiedCheckout(context, input) {
  return completeActiveCart(null, input, context, { token: VERIFIED_PROVIDER_CHECKOUT, providerId: input.providerId, providerPaymentId: input.providerPaymentId });
}

// features/keystone/mutations/checkoutRecovery.ts
var RECOVERABLE_CHECKOUT_STATES = ["initializing", "provider_pending", "ready", "unknown", "finalizing", "cancelling"];
async function unplacedCheckoutAttempts(_root, args, context) {
  if (!permissions.canManagePayments({ session: context.session }) || !permissions.canManageOrders({ session: context.session })) {
    throw new Error("Order and payment management are required for checkout recovery");
  }
  const skip = args.skip ?? 0;
  const take = args.take ?? 50;
  if (!Number.isInteger(skip) || skip < 0 || skip > 1e6 || !Number.isInteger(take) || take < 1 || take > 100) {
    throw new Error("Checkout recovery pagination is invalid");
  }
  const reservationWhere = {
    isSelected: true,
    paymentCollection: { cart: { orderId: null } },
    OR: RECOVERABLE_CHECKOUT_STATES.map((state2) => ({ data: { path: ["state"], equals: state2 } }))
  };
  const prisma = context.prisma;
  const [sessions, activeReservations, activeOnlineOrders, settings] = await Promise.all([
    prisma.paymentSession.findMany({
      where: reservationWhere,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip,
      take,
      include: {
        paymentProvider: { select: { code: true } },
        paymentCollection: { include: { cart: { select: { id: true, customerName: true } } } }
      }
    }),
    prisma.paymentSession.count({ where: reservationWhere }),
    prisma.restaurantOrder.count({ where: { orderSource: "online", status: { in: ["open", "sent_to_kitchen", "in_progress", "ready", "dispatched"] } } }),
    prisma.storeSettings.findUnique({ where: { id: 1 }, select: { hours: true } })
  ]);
  const totalCount = activeReservations;
  const rawCapacityLimit = settings?.hours?._ordering?.maxActiveOnlineOrders;
  const capacityLimitConfigured = rawCapacityLimit != null && rawCapacityLimit !== 0;
  const parsedCapacityLimit = Number(rawCapacityLimit);
  const capacityLimitValid = !capacityLimitConfigured || Number.isInteger(parsedCapacityLimit) && parsedCapacityLimit >= 1 && parsedCapacityLimit <= 1e3;
  const capacityLimit = capacityLimitConfigured && capacityLimitValid ? parsedCapacityLimit : 0;
  const items = sessions.flatMap((session) => {
    const cart = session.paymentCollection?.cart;
    if (!cart?.id) return [];
    const state2 = String(session.data?.state || "unknown");
    const providerCode = String(session.paymentProvider?.code || session.data?.providerCode || "");
    const manual = providerCode === "pp_system_default" || providerCode.startsWith("pp_manual");
    const hasProviderReference = Boolean(session.data?.paymentIntentId || session.data?.orderId);
    const hasImmutableQuote = session.data?.checkoutQuote?.version === 1;
    return [{
      id: session.id,
      cartId: cart.id,
      customerName: cart.customerName || "",
      amount: Number(session.amount || 0),
      createdAt: session.createdAt,
      state: state2,
      providerCode,
      canRecover: hasImmutableQuote,
      requiresManualReview: !hasImmutableQuote,
      canCancel: !["finalizing", "cancelling"].includes(state2) && (manual || hasImmutableQuote && hasProviderReference)
    }];
  });
  return {
    items,
    totalCount,
    skip,
    take,
    hasMore: skip + sessions.length < totalCount,
    activeReservations,
    activeOnlineOrders,
    capacityUsed: activeReservations + activeOnlineOrders,
    capacityLimit,
    capacityLimitConfigured,
    capacityLimitValid,
    capacityAtLimit: capacityLimit > 0 && activeReservations + activeOnlineOrders >= capacityLimit
  };
}
async function recoverCheckoutPayment(_root, { paymentSessionId }, context) {
  if (!permissions.canManagePayments({ session: context.session }) || !permissions.canManageOrders({ session: context.session })) throw new Error("Order and payment management are required for checkout recovery");
  const session = await context.sudo().query.PaymentSession.findOne({ where: { id: paymentSessionId }, query: "id paymentCollection { cart { id } }" });
  if (!session?.paymentCollection?.cart?.id) throw new Error("Checkout cart is missing");
  return completeActiveCart(null, { cartId: session.paymentCollection.cart.id, paymentSessionId }, context);
}
async function cancelCheckoutPaymentSession(_root, { cartId, paymentSessionId }, context) {
  await assertCanAccessCart(context, cartId, "checkout");
  const cart = await context.sudo().query.Cart.findOne({ where: { id: cartId }, query: "id order { id } paymentCollection { id paymentSessions { id isSelected data paymentProvider { id code getPaymentStatusFunction } } }" });
  if (cart?.order?.id) throw new Error("Placed orders require the order correction workflow");
  const session = cart?.paymentCollection?.paymentSessions?.find((row) => row.id === paymentSessionId);
  if (!session) throw new Error("Payment session does not belong to this cart");
  if (!session.isSelected && session.data?.state === "cancelled") return { success: true, error: null };
  const manual = session.paymentProvider?.code === "pp_system_default" || session.paymentProvider?.code?.startsWith("pp_manual");
  const reference = session.data?.paymentIntentId || session.data?.orderId;
  if (!manual && !reference) throw new Error("Provider outcome is uncertain; recover the original initiation before cancellation");
  await context.prisma.$transaction(async (tx) => {
    const current = await tx.paymentSession.findUnique({ where: { id: session.id } });
    if (current?.data?.state === "finalizing") throw new Error("Checkout capture is in flight; retry order completion to reconcile it first");
    await tx.paymentSession.update({ where: { id: session.id }, data: { data: { ...current.data, state: "cancelling" } } });
  }, { isolationLevel: "Serializable" });
  let outcome;
  try {
    outcome = manual ? { status: "cancelled" } : await cancelPayment({ provider: session.paymentProvider, paymentId: reference, idempotencyKey: `cancel:${session.id}` });
  } catch (error) {
    const current = await context.prisma.paymentSession.findUnique({ where: { id: session.id } });
    await context.prisma.paymentSession.update({ where: { id: session.id }, data: { data: { ...current.data, state: "unknown" } } });
    throw error;
  }
  if (!["cancelled", "abandoned"].includes(outcome.status)) {
    const current = await context.prisma.paymentSession.findUnique({ where: { id: session.id } });
    await context.prisma.paymentSession.update({ where: { id: session.id }, data: { data: { ...current.data, state: "ready" } } });
    throw new Error("Payment is authorized or paid; reconcile the original checkout instead of changing its quote");
  }
  await context.prisma.$transaction(async (tx) => {
    const currentCart = await tx.cart.findUnique({ where: { id: cartId } });
    if (currentCart?.orderId) throw new Error("Checkout completed concurrently; use the order correction workflow");
    const current = await tx.paymentSession.findUnique({ where: { id: session.id } });
    await tx.paymentSession.update({ where: { id: session.id }, data: { isSelected: false, isInitiated: false, data: { ...current.data, state: "cancelled", cancellation: outcome.status } } });
  }, { isolationLevel: "Serializable" });
  return { success: true, error: null };
}

// features/keystone/mutations/businessDay.ts
init_access();
init_audit();
var import_node_crypto11 = require("node:crypto");
var entityType = "BusinessDay";
function authorize4(context, write = false) {
  if (!(write ? permissions.canManagePayments(context) : permissions.canReadPayments(context) || permissions.canManagePayments(context))) throw new Error("Not authorized");
}
function fingerprint(value) {
  return (0, import_node_crypto11.createHash)("sha256").update(JSON.stringify(value)).digest("hex");
}
async function eventsFor(tx, id) {
  return tx.auditEvent.findMany({ where: { entityType, entityId: id }, orderBy: { occurredAt: "asc" } });
}
function state(events) {
  const open = events.find((e) => e.eventType === "business_day.opened");
  const close = events.find((e) => e.eventType === "business_day.closed");
  return { open, close, movements: events.filter((e) => e.eventType === "business_day.cash_movement"), settlements: events.filter((e) => e.eventType === "business_day.settlement") };
}
async function snapshot(tx, events, end) {
  const { open, movements } = state(events);
  if (!open) throw new Error("Business day not found");
  const start = new Date(open.after.startAt);
  const history = await tx.auditEvent.findMany({ where: { entityType, eventType: { in: ["business_day.opened", "business_day.closed"] } } });
  const starts = history.filter((e) => e.eventType === "business_day.opened").map((e) => new Date(e.after.startAt).getTime());
  const managedStart = new Date(Math.min(start.getTime(), ...starts));
  const priorCloses = history.filter((e) => e.eventType === "business_day.closed");
  const assignedPayments = new Set(priorCloses.flatMap((e) => e.after.paymentIds || []));
  const assignedRefunds = new Set(priorCloses.flatMap((e) => e.after.refundIds || []));
  const payments = (await tx.payment.findMany({ where: { processedAt: { gte: managedStart, lt: end }, status: { in: ["succeeded", "partially_refunded", "refunded"] } } })).filter((p2) => !assignedPayments.has(p2.id));
  const refunds = (await tx.refund.findMany({ where: { processedAt: { gte: managedStart, lt: end }, status: "succeeded" }, include: { payment: { select: { paymentMethod: true } } } })).filter((r) => !assignedRefunds.has(r.id));
  if ([...payments, ...refunds].some((p2) => p2.currencyCode !== open.after.currencyCode)) throw new Error("Mixed currency requires separate reconciliation");
  const tenders = tenderTotals(payments, refunds);
  const movementTotal = movements.reduce((sum, e) => sum + (e.after.direction === "in" ? e.after.amount : -e.after.amount), 0);
  return { managedStartAt: managedStart.toISOString(), carriedPaymentIds: payments.filter((p2) => new Date(p2.processedAt) < start).map((p2) => p2.id), carriedRefundIds: refunds.filter((r) => new Date(r.processedAt) < start).map((r) => r.id), startAt: start.toISOString(), endAt: end.toISOString(), currencyCode: open.after.currencyCode, timezone: open.after.timezone, cutoffMinutes: open.after.cutoffMinutes, openingFloat: open.after.openingFloat, tenders, movementTotal, expectedCash: open.after.openingFloat + (tenders.cash?.net || 0) + movementTotal, paymentIds: payments.map((p2) => p2.id), refundIds: refunds.map((r) => r.id) };
}
async function restaurantBusinessDays(_root, _args, context) {
  authorize4(context);
  return context.prisma.auditEvent.findMany({ where: { entityType, eventType: { in: ["business_day.opened", "business_day.closed"] } }, orderBy: { occurredAt: "desc" }, take: 100 });
}
async function restaurantBusinessDay(_root, { id }, context) {
  authorize4(context);
  return context.prisma.$transaction(async (tx) => {
    const events = await eventsFor(tx, id);
    const { open, close } = state(events);
    if (!open) throw new Error("Business day not found");
    return { id, events, closed: !!close, summary: close?.after || await snapshot(tx, events, /* @__PURE__ */ new Date()) };
  }, { isolationLevel: "Serializable" });
}
async function openRestaurantBusinessDay(_root, args, context) {
  authorize4(context, true);
  money2(args.openingFloat);
  if (!/^[\w-]{8,100}$/.test(args.idempotencyKey)) throw new Error("Stable request key required");
  return context.prisma.$transaction(async (tx) => {
    const key = `business-day-open:${args.idempotencyKey}`;
    const hash = fingerprint(args);
    const existing = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (existing) {
      if (existing.metadata?.fingerprint !== hash) throw new Error("Request key reused");
      return existing.entityId;
    }
    const settings = await tx.storeSettings.findUnique({ where: { id: 1 } });
    if (!settings) throw new Error("Store settings required");
    const cutoffMinutes = args.cutoffMinutes || 0;
    const now = /* @__PURE__ */ new Date();
    const id = businessDate(now, settings.timezone, cutoffMinutes);
    const all = await tx.auditEvent.findMany({ where: { entityType, eventType: { in: ["business_day.opened", "business_day.closed"] } } });
    const closed = new Set(all.filter((e) => e.eventType === "business_day.closed").map((e) => e.entityId));
    if (all.some((e) => e.eventType === "business_day.opened" && !closed.has(e.entityId))) throw new Error("Close the active business day first");
    if (all.some((e) => e.entityId === id)) throw new Error("This business date is already closed");
    const latestClose = all.filter((e) => e.eventType === "business_day.closed").sort((a, b) => new Date(b.after.endAt).getTime() - new Date(a.after.endAt).getTime())[0];
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, entityType, entityId: id, eventType: "business_day.opened", after: { openingFloat: args.openingFloat, timezone: settings.timezone, currencyCode: settings.currencyCode, cutoffMinutes, startAt: latestClose?.after.endAt || businessDayStart(id, settings.timezone, cutoffMinutes).toISOString() }, metadata: { fingerprint: hash } });
    return id;
  }, { isolationLevel: "Serializable" });
}
async function recordRestaurantCashMovement(_root, args, context) {
  authorize4(context, true);
  money2(args.amount);
  if (!["in", "out"].includes(args.direction) || !args.amount || args.reason.trim().length < 3 || args.reason.length > 500 || !/^[\w-]{8,100}$/.test(args.idempotencyKey)) throw new Error("Direction, positive amount, reason and stable key required");
  return context.prisma.$transaction(async (tx) => {
    const key = `cash-movement:${args.idempotencyKey}`;
    const hash = fingerprint(args);
    const prior = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (prior) {
      if (prior.metadata?.fingerprint !== hash) throw new Error("Request key reused");
      return prior;
    }
    const { open, close } = state(await eventsFor(tx, args.id));
    if (!open || close) throw new Error("An open business day is required");
    return appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "business_day.cash_movement", entityType, entityId: args.id, reason: args.reason, after: { direction: args.direction, amount: args.amount }, metadata: { fingerprint: hash } });
  }, { isolationLevel: "Serializable" });
}
async function closeRestaurantBusinessDay(_root, args, context) {
  authorize4(context, true);
  money2(args.countedCash);
  return context.prisma.$transaction(async (tx) => {
    const events = await eventsFor(tx, args.id);
    const { open, close } = state(events);
    if (!open) throw new Error("Business day not found");
    const hash = fingerprint(args);
    if (close) {
      if (close.metadata?.fingerprint !== hash) throw new Error("Closed day is immutable");
      return close.after;
    }
    const end = /* @__PURE__ */ new Date();
    const pending = await tx.payment.count({ where: { createdAt: { lt: end }, status: { in: ["processing", "authorized", "unknown"] } } });
    const pendingRefunds = await tx.refund.count({ where: { createdAt: { lt: end }, status: { in: ["processing", "unknown"] } } });
    if (pending || pendingRefunds) throw new Error("Reconcile pending/unknown payments and refunds before closing");
    const summary = await snapshot(tx, events, end);
    const variance = args.countedCash - summary.expectedCash;
    if (variance && args.reason.trim().length < 3) throw new Error("Explain the cash variance");
    const after = { ...summary, countedCash: args.countedCash, variance };
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: `business-day-close:${args.id}`, eventType: "business_day.closed", entityType, entityId: args.id, reason: args.reason, after, metadata: { fingerprint: hash } });
    return after;
  }, { isolationLevel: "Serializable" });
}
async function recordRestaurantSettlement(_root, args, context) {
  authorize4(context, true);
  [args.gross, args.fees, args.net].forEach(money2);
  if (!args.reference.trim() || args.reference.length > 200 || !args.method.trim() || args.gross - args.fees !== args.net || args.reason.trim().length < 3) throw new Error("Balanced settlement reference and explanation required");
  return context.prisma.$transaction(async (tx) => {
    const { close } = state(await eventsFor(tx, args.id));
    if (!close) throw new Error("Close the day before attaching settlement evidence");
    const hash = fingerprint(args);
    const key = `settlement:${fingerprint({ method: args.method, reference: args.reference })}`;
    const prior = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (prior) {
      if (prior.metadata?.fingerprint !== hash) throw new Error("Settlement reference reused");
      return prior;
    }
    return appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "business_day.settlement", entityType, entityId: args.id, reason: args.reason, after: { ...args, differenceFromRecordedTender: args.gross - (close.after.tenders[args.method]?.net || 0) }, metadata: { fingerprint: hash } });
  }, { isolationLevel: "Serializable" });
}

// features/keystone/mutations/index.ts
var import_schema = require("@graphql-tools/schema");

// features/keystone/mutations/redirectToInit.ts
async function redirectToInit(root, args, context) {
  const userCount = await context.sudo().query.User.count({});
  if (userCount === 0) {
    return true;
  }
  return false;
}
var redirectToInit_default = redirectToInit;

// features/keystone/mutations/updateActiveUser.ts
init_access();
async function updateActiveUser(root, { data }, context) {
  const profileContext = context;
  const session = context.session;
  if (!isSignedIn({ session })) {
    throw new Error("Not authenticated");
  }
  const existingUser = await profileContext.query.User.findOne({
    where: { id: session.itemId }
  });
  if (!existingUser) {
    throw new Error("User not found");
  }
  const allowed = /* @__PURE__ */ new Set(["email", "name", "phone", "password", "onboardingStatus"]);
  if (Object.keys(data || {}).some((key) => !allowed.has(key))) throw new Error("Unsupported profile field");
  return await profileContext.db.User.updateOne({
    where: { id: session.itemId },
    data
  });
}
var updateActiveUser_default = updateActiveUser;

// features/keystone/utils/paymentEvidence.ts
init_audit();
var cents3 = (value) => Math.max(0, Math.round(Number(value || 0)));
async function writeSaleEvidence(prisma, actorId, input) {
  const checkAllocation = await getActiveCheckAllocation(prisma, input.order.id);
  await appendAuditEventWithClient(prisma, actorId, {
    eventKey: `payment-succeeded:${input.payment.id}`,
    eventType: "payment.succeeded",
    entityType: "Payment",
    entityId: input.payment.id,
    after: {
      amount: input.payment.amount,
      method: input.payment.paymentMethod,
      remainingBalance: input.remainingBalance
    },
    metadata: { idempotencyKey: input.payment.idempotencyKey }
  });
  await issueReceiptWithClient(prisma, actorId, {
    kind: "sale",
    entityId: input.payment.id,
    orderId: input.order.id,
    paymentId: input.payment.id,
    amount: cents3(input.payment.amount),
    currencyCode: input.order.currencyCode || "USD",
    snapshot: {
      orderId: input.order.id,
      orderNumber: input.order.orderNumber,
      checkAllocation,
      tender: input.payment.paymentMethod,
      amount: cents3(input.payment.amount),
      remainingBalance: input.remainingBalance
    }
  });
}

// features/keystone/mutations/processPayment.ts
init_access();

// features/keystone/utils/refundLedger.ts
init_audit();
init_paymentState();
var cents4 = (value) => Math.max(0, Math.round(Number(value || 0)));
async function finalizeRefundWithClient(tx, input) {
  const { payment, providerResult, finalStatus, providerRefundId, actorId } = input;
  const reservation = { refund: await tx.refund.findUnique({ where: { id: input.refundId } }) };
  if (!reservation.refund) throw new Error("Refund reservation not found");
  const args = { reason: reservation.refund.reason, idempotencyKey: reservation.refund.idempotencyKey, managerApprovalId: input.managerApprovalId };
  const succeeded = finalStatus === "succeeded";
  if (providerRefundId) {
    const matches = await tx.refund.findMany({ where: { paymentId: payment.id, providerRefundId, status: "succeeded" } });
    const recorded = matches.find((row) => row.id !== input.refundId);
    if (recorded) {
      if (recorded.amount !== reservation.refund.amount) throw new Error("Provider refund identity has a conflicting amount");
      const reserve = reservation.refund.providerData?.giftValueReservation;
      if (reserve && !reservation.refund.providerData?.giftValueReleased) {
        const canonicalBurn = await tx.giftCardTransaction.findUnique({ where: { idempotencyKey: `issuance-refund:${recorded.idempotencyKey}` } });
        const restore = recorded.providerData?.giftValueReservation ? reserve.amount : Math.max(0, -Number(canonicalBurn?.amount || 0));
        const gift = await tx.giftCard.findUnique({ where: { id: reserve.giftCardId } });
        const balanceAfter = gift.balance + restore;
        const priorDisables = gift.metadata?.liabilityRefundDisables || [];
        const remainingDisables = priorDisables.filter((id) => id !== recorded.id);
        await tx.giftCard.update({ where: { id: gift.id }, data: { balance: balanceAfter, ...priorDisables.includes(recorded.id) ? { isDisabled: remainingDisables.length > 0 || gift.metadata?.disabledBeforeLiability === true, metadata: { ...gift.metadata, liabilityRefundDisables: remainingDisables } } : {} } });
        await tx.giftCardTransaction.create({ data: { idempotencyKey: `gift-refund-dedup:${input.refundId}`, type: "adjustment", amount: restore, balanceAfter, giftCardId: gift.id, orderId: payment.order.id } });
        await appendAuditEventWithClient(tx, actorId, { eventKey: `gift-shortfall-resolved:${recorded.id}`, eventType: "gift.refund_reservation_reconciled", entityType: "GiftCard", entityId: gift.id, after: { restoredDuplicateBurn: restore }, metadata: { canonicalRefundId: recorded.id, duplicateRefundId: input.refundId, note: "Original value reservation transferred; any duplicate-burn shortfall is resolved. Disabled cards still require operator review." } });
      }
      await tx.refund.update({ where: { id: input.refundId }, data: { status: "failed", providerData: { ...reservation.refund.providerData || {}, giftValueReleased: !!reserve, reconciledToRefundId: recorded.id, reason: "Provider refund already recorded" } } });
      return recorded;
    }
  }
  const currentRefund = await tx.refund.findUnique({ where: { id: reservation.refund.id } });
  if (currentRefund?.status === "succeeded") return currentRefund;
  const currentPayment = await tx.payment.findUnique({ where: { id: payment.id } });
  if (!currentPayment) throw new Error("Payment no longer exists");
  const refund = await tx.refund.update({
    where: { id: reservation.refund.id },
    data: {
      status: finalStatus,
      providerRefundId: providerRefundId || "",
      providerData: { ...currentRefund.providerData || {}, ...providerResult.data || providerResult, restaurantOrigin: providerResult.origin || "restaurant" },
      processedAt: succeeded ? /* @__PURE__ */ new Date() : null
    }
  });
  const valueReserve = currentRefund.providerData?.giftValueReservation;
  if (finalStatus === "failed" && valueReserve && !currentRefund.providerData?.giftValueReleased) {
    const gift = await tx.giftCard.findUnique({ where: { id: valueReserve.giftCardId } });
    const balanceAfter = gift.balance + valueReserve.amount;
    await tx.giftCard.update({ where: { id: gift.id }, data: { balance: balanceAfter } });
    await tx.giftCardTransaction.create({ data: { idempotencyKey: `gift-refund-release:${refund.id}`, type: "adjustment", amount: valueReserve.amount, balanceAfter, giftCardId: gift.id, orderId: currentPayment.orderId } });
    await tx.refund.update({ where: { id: refund.id }, data: { providerData: { ...refund.providerData, giftValueReleased: true } } });
  }
  if (succeeded) {
    if (payment.data?.purpose === "stored_value_issuance" && (!valueReserve || currentRefund.providerData?.giftValueReleased)) {
      const giftCard = await tx.giftCard.findUnique({ where: { id: payment.data.giftCardId } });
      if (!giftCard) throw new Error("Issued gift-card record is missing");
      const shortfall = Math.max(0, cents4(refund.amount) - cents4(giftCard.balance));
      const balanceAfter = Math.max(0, cents4(giftCard.balance) - cents4(refund.amount));
      await tx.giftCard.update({ where: { id: giftCard.id }, data: { balance: balanceAfter, ...shortfall ? { isDisabled: true, metadata: { ...giftCard.metadata, disabledBeforeLiability: giftCard.metadata?.disabledBeforeLiability ?? giftCard.isDisabled, liabilityRefundDisables: [...giftCard.metadata?.liabilityRefundDisables || [], refund.id] } } : {} } });
      await tx.giftCardTransaction.create({ data: { idempotencyKey: `issuance-refund:${args.idempotencyKey}`, type: "adjustment", amount: -Math.min(cents4(refund.amount), cents4(giftCard.balance)), balanceAfter, giftCardId: giftCard.id, orderId: payment.order.id } });
      if (shortfall) await appendAuditEventWithClient(tx, actorId, { eventKey: `gift-refund-shortfall:${refund.id}`, eventType: "gift.liability_shortfall", entityType: "GiftCard", entityId: giftCard.id, after: { amount: shortfall, currencyCode: payment.currencyCode }, metadata: { refundId: refund.id, paymentId: payment.id, reason: "Provider returned money after issued value was spent; operator review required" } });
    }
    if (payment.paymentMethod === "gift_card") {
      const giftCardId = payment.data?.giftCardId;
      if (!giftCardId) throw new Error("Gift card reference is missing from the original tender");
      const giftCard = await tx.giftCard.findUnique({ where: { id: giftCardId } });
      if (!giftCard) throw new Error("Gift card not found");
      const balanceAfter = cents4(giftCard.balance) + cents4(refund.amount);
      await tx.giftCard.update({ where: { id: giftCard.id }, data: { balance: balanceAfter } });
      await tx.giftCardTransaction.create({
        data: {
          idempotencyKey: `refund:${args.idempotencyKey}`,
          type: "refund",
          amount: cents4(refund.amount),
          balanceAfter,
          giftCardId: giftCard.id,
          orderId: payment.order.id
        }
      });
    }
    const refundRows = await tx.refund.findMany({ where: { paymentId: payment.id } });
    const nextRefunded = successfulRefundTotal(refundRows);
    if (nextRefunded > cents4(currentPayment.amount)) throw new Error("Refund ledger exceeds the original tender");
    const refundedTipAmount = refundedTipValue({ ...currentPayment, refundedAmount: nextRefunded }) - refundedTipValue(currentPayment);
    await tx.refund.update({ where: { id: refund.id }, data: { providerData: { ...currentRefund.providerData || {}, ...providerResult.data || providerResult, restaurantOrigin: providerResult.origin || "restaurant", refundedTipAmount } } });
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        refundedAmount: nextRefunded,
        status: nextRefunded >= cents4(payment.amount) ? "refunded" : "partially_refunded"
      }
    });
    await appendAuditEventWithClient(tx, actorId, {
      eventKey: `payment-refunded:${refund.id}`,
      eventType: "payment.refunded",
      entityType: "Refund",
      entityId: refund.id,
      reason: args.reason,
      after: { amount: refund.amount, paymentId: payment.id },
      approverId: reservation.refund.approvedById,
      metadata: { idempotencyKey: args.idempotencyKey, managerApprovalId: args.managerApprovalId }
    });
    await issueReceiptWithClient(tx, actorId, {
      kind: "refund",
      entityId: refund.id,
      orderId: payment.order.id,
      paymentId: payment.id,
      refundId: refund.id,
      amount: -cents4(refund.amount),
      currencyCode: payment.currencyCode || "USD",
      snapshot: {
        orderNumber: payment.order.orderNumber,
        checkAllocation: await getActiveCheckAllocation(tx, payment.order.id),
        originalPaymentId: payment.id,
        refundAmount: cents4(refund.amount),
        refundedTipAmount,
        reason: args.reason,
        providerRefundId: refund.providerRefundId,
        managerApprovalId: args.managerApprovalId
      }
    });
  }
  return refund;
}

// features/keystone/utils/providerRefunds.ts
function providerRefundObservation(resource) {
  const currencyCode2 = String(resource.currency || resource.amount?.currency_code || "").toUpperCase();
  let amount = resource.amount;
  if (typeof amount === "object") {
    const value = String(amount.value || "");
    if (!/^\d+(\.\d+)?$/.test(value)) throw new Error("Provider refund has an invalid decimal amount");
    const digits = new Intl.NumberFormat("en", { style: "currency", currency: currencyCode2 }).resolvedOptions().maximumFractionDigits ?? 2;
    const [whole, fraction = ""] = value.split(".");
    if (fraction.length > digits && Number(fraction.slice(digits)) !== 0) throw new Error("Provider refund precision exceeds the currency minor unit");
    amount = Number(BigInt(whole) * BigInt(10 ** digits) + BigInt(fraction.slice(0, digits).padEnd(digits, "0") || "0"));
  }
  if (!resource.id || !Number.isSafeInteger(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currencyCode2)) throw new Error("Provider refund identity, amount and currency are required");
  const status = ["succeeded", "COMPLETED", "completed"].includes(resource.status) ? "succeeded" : ["failed", "FAILED", "CANCELLED"].includes(resource.status) ? "failed" : "unknown";
  return { id: resource.id, amount, currencyCode: currencyCode2, status, requestKey: resource.metadata?.restaurantRefundKey, data: resource };
}
async function recordVerifiedProviderRefund(tx, input) {
  const payment = await tx.payment.findUnique({ where: { id: input.paymentId }, include: { order: true } });
  if (!payment?.order || payment.paymentProviderId !== input.providerId) throw new Error("Provider refund does not belong to this payment provider");
  if (payment.currencyCode.toUpperCase() !== input.refund.currencyCode) throw new Error("Provider refund currency differs from the original tender");
  const matches = await tx.refund.findMany({ where: { paymentId: payment.id, providerRefundId: input.refund.id } });
  let refund = matches[0];
  if (!refund && input.refund.requestKey) {
    const local = await tx.refund.findUnique({ where: { idempotencyKey: input.refund.requestKey } });
    if (local?.paymentId === payment.id) refund = local;
  }
  if (refund && Number(refund.amount) !== input.refund.amount) throw new Error("Provider refund identity changed amount");
  if (!refund) refund = await tx.refund.create({ data: {
    idempotencyKey: `external-refund:${input.providerCode}:${input.refund.id}`,
    providerRefundId: input.refund.id,
    amount: input.refund.amount,
    currencyCode: input.refund.currencyCode,
    status: "unknown",
    paymentId: payment.id,
    orderId: payment.order.id,
    reason: "Refund confirmed by provider; initiated outside Restaurant",
    requestedById: null,
    approvedById: null,
    providerData: { origin: "provider_external", resource: input.refund.data }
  } });
  return finalizeRefundWithClient(tx, { refundId: refund.id, payment, finalStatus: input.refund.status, providerRefundId: input.refund.id, providerResult: { origin: refund.approvedById ? "restaurant" : "provider_external", data: input.refund.data }, actorId: input.actorId });
}

// features/keystone/mutations/processPayment.ts
init_paymentState();
function cents5(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}
function providerCodeForMethod(method) {
  if (method === "cash") return "pp_system_default";
  if (["credit_card", "debit_card", "apple_pay", "google_pay"].includes(method)) {
    return "pp_stripe_stripe";
  }
  if (method === "paypal") return "pp_paypal_paypal";
  return null;
}
async function getProvider(context, code) {
  if (!code) return null;
  const providers = await context.sudo().query.PaymentProvider.findMany({
    where: { code: { equals: code }, isInstalled: { equals: true } },
    query: "id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata",
    take: 1
  });
  return providers[0] || null;
}
async function processPayment(_root, args, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    return { success: false, paymentId: null, clientSecret: null, amount: null, remainingBalance: null, error: "Not authorized to process payment" };
  }
  try {
    if (!args.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
    const providerCode = providerCodeForMethod(args.paymentMethod);
    if (!providerCode || args.paymentMethod === "gift_card") {
      throw new Error(args.paymentMethod === "gift_card" ? "Use the atomic gift-card redemption operation" : "Unsupported payment method");
    }
    const provider = await getProvider(context, providerCode);
    if (args.paymentMethod !== "cash" && (!provider || !isPaymentProviderConfigured(provider.code))) {
      throw new Error("The selected payment provider is not installed and configured");
    }
    const prisma = context.prisma;
    const priorPayment = await prisma.payment.findUnique({ where: { idempotencyKey: args.idempotencyKey } });
    if (priorPayment) {
      const requestedAmount = args.amount == null ? null : cents5(args.amount);
      if (priorPayment.orderId !== args.orderId || priorPayment.paymentMethod !== args.paymentMethod || requestedAmount !== null && cents5(priorPayment.amount) !== requestedAmount) {
        throw new Error("Idempotency key was already used with a different payment request");
      }
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `process-payment:${args.idempotencyKey.trim()}`,
      requestPath: "processPayment",
      requestParams: {
        orderId: args.orderId,
        paymentMethod: args.paymentMethod,
        amount: args.amount ?? null,
        tipAmount: args.tipAmount ?? 0
      }
    });
    const reservation = await prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findUnique({ where: { idempotencyKey: args.idempotencyKey } });
      if (existing) {
        const requestedAmount2 = args.amount == null ? null : cents5(args.amount);
        if (existing.orderId !== args.orderId || existing.paymentMethod !== args.paymentMethod || requestedAmount2 !== null && cents5(existing.amount) !== requestedAmount2) {
          throw new Error("Idempotency key was already used with a different payment request");
        }
        const order2 = await tx.restaurantOrder.findUnique({ where: { id: existing.orderId } });
        const payments = await tx.payment.findMany({
          where: {
            orderId: existing.orderId,
            status: { in: ["processing", "authorized", "succeeded", "partially_refunded", "refunded", "unknown"] }
          }
        });
        const reserved2 = payments.reduce((sum, payment2) => sum + reservedTenderValue(payment2), 0);
        return {
          payment: existing,
          order: order2,
          remainingBalance: Math.max(0, cents5(order2?.total) - reserved2),
          replay: true
        };
      }
      const order = await tx.restaurantOrder.findUnique({ where: { id: args.orderId } });
      if (!order) throw new Error("Order not found");
      if (["completed", "cancelled"].includes(order.status || "")) {
        throw new Error("Order cannot accept another tender");
      }
      const recoverable = await tx.payment.findFirst({
        where: {
          orderId: order.id,
          paymentMethod: args.paymentMethod,
          status: { in: ["processing", "authorized", "unknown"] }
        },
        orderBy: { createdAt: "desc" }
      });
      if (recoverable) {
        const reservedRows = await tx.payment.findMany({
          where: {
            orderId: order.id,
            status: { in: ["processing", "authorized", "succeeded", "partially_refunded", "refunded", "unknown"] }
          }
        });
        const reservedTotal = reservedRows.reduce((sum, payment2) => sum + reservedTenderValue(payment2), 0);
        return {
          payment: recoverable,
          order,
          remainingBalance: Math.max(0, cents5(order.total) - reservedTotal),
          replay: true
        };
      }
      const desiredTip = Math.max(cents5(order.tip), cents5(args.tipAmount));
      const total = Math.max(0, cents5(order.total) - cents5(order.tip) + desiredTip);
      const reservedPayments = await tx.payment.findMany({
        where: {
          orderId: order.id,
          status: { in: ["processing", "authorized", "succeeded", "partially_refunded", "refunded", "unknown"] }
        }
      });
      const reserved = reservedPayments.reduce((sum, payment2) => sum + reservedTenderValue(payment2), 0);
      const remainingBalance = total - reserved;
      if (remainingBalance <= 0) throw new Error("Order has no unreserved balance");
      const requestedAmount = cents5(args.amount);
      const amount = requestedAmount > 0 ? requestedAmount : remainingBalance;
      if (amount > remainingBalance) throw new Error("Tender amount exceeds the server-calculated remaining balance");
      const immediate = args.paymentMethod === "cash";
      const payment = await tx.payment.create({
        data: {
          idempotencyKey: args.idempotencyKey,
          reservedAt: /* @__PURE__ */ new Date(),
          amount,
          status: immediate ? "succeeded" : "processing",
          paymentMethod: args.paymentMethod,
          currencyCode: order.currencyCode || "USD",
          tipAmount: allocateTenderTip(desiredTip, total, amount, remainingBalance - amount, reservedPayments),
          paymentProviderId: provider?.id || null,
          processedAt: immediate ? /* @__PURE__ */ new Date() : null,
          orderId: order.id,
          processedById: context.session?.itemId || null,
          data: { providerCode }
        }
      });
      const remainingAfterTender = remainingBalance - amount;
      const nextOrder = await tx.restaurantOrder.update({
        where: { id: order.id },
        data: {
          tip: desiredTip,
          total,
          status: order.status
        }
      });
      if (immediate) {
        await writeSaleEvidence(tx, context.session?.itemId, {
          payment,
          order: nextOrder,
          remainingBalance: remainingAfterTender
        });
        if (remainingAfterTender === 0) {
          await finalizePaidOrderWithClient(tx, order.id, context.session?.itemId);
        }
      }
      return { payment, order: nextOrder, remainingBalance: remainingAfterTender, replay: false };
    }, { isolationLevel: "Serializable" });
    const existingData = reservation.payment?.data || {};
    const needsProviderRecovery = reservation.replay && args.paymentMethod !== "cash" && !reservation.payment.providerPaymentId && !existingData.clientSecret;
    if (reservation.replay && !needsProviderRecovery) {
      if (reservation.payment.status === "succeeded" && reservation.order?.id) await reconcileCompletedOrderOperations(reservation.order.id, context);
      await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
        paymentId: reservation.payment.id,
        orderId: reservation.order?.id || args.orderId
      }, 200);
      return {
        success: !["failed", "cancelled"].includes(reservation.payment.status),
        paymentId: reservation.payment.id,
        clientSecret: existingData.clientSecret || null,
        amount: cents5(reservation.payment.amount),
        remainingBalance: reservation.remainingBalance,
        error: reservation.payment.errorMessage || null
      };
    }
    if (args.paymentMethod === "cash") {
      if (reservation.remainingBalance === 0) {
        await reconcileCompletedOrderOperations(reservation.order.id, context);
      }
      await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
        paymentId: reservation.payment.id,
        orderId: reservation.order.id
      }, 200);
      return {
        success: true,
        paymentId: reservation.payment.id,
        clientSecret: null,
        amount: cents5(reservation.payment.amount),
        remainingBalance: reservation.remainingBalance,
        error: null
      };
    }
    try {
      const providerResult = await createPayment({
        provider,
        order: reservation.order,
        amount: cents5(reservation.payment.amount),
        currency: String(reservation.order.currencyCode || "USD").toLowerCase(),
        idempotencyKey: reservation.payment.idempotencyKey || args.idempotencyKey
      });
      const providerPaymentId = providerResult?.paymentIntentId || providerResult?.orderId || providerResult?.paymentId || null;
      const status = providerResult?.status === "succeeded" ? "succeeded" : providerResult?.status === "requires_capture" ? "authorized" : "processing";
      const data = { ...providerResult, providerCode };
      await prisma.$transaction(async (tx) => {
        const current = await tx.payment.findUnique({ where: { id: reservation.payment.id } });
        const effectiveStatus = nextPaymentStatus(current.status, status);
        const updated = await tx.payment.update({
          where: { id: reservation.payment.id },
          data: {
            providerPaymentId: providerPaymentId || "",
            data: { ...current.data || {}, ...data },
            status: effectiveStatus,
            processedAt: firstSettlementTime(current.processedAt, status)
          }
        });
        if (status === "succeeded") {
          await writeSaleEvidence(tx, context.session?.itemId, { ...reservation, payment: updated });
          if (reservation.remainingBalance === 0) {
            await finalizePaidOrderWithClient(tx, reservation.order.id, context.session?.itemId);
          }
        }
      }, { isolationLevel: "Serializable" });
      if (status === "succeeded" && reservation.remainingBalance === 0) {
        await reconcileCompletedOrderOperations(reservation.order.id, context);
      }
      await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
        paymentId: reservation.payment.id,
        orderId: reservation.order.id,
        providerPaymentId,
        status
      }, 200);
      return {
        success: true,
        paymentId: reservation.payment.id,
        clientSecret: providerResult?.clientSecret || null,
        amount: cents5(reservation.payment.amount),
        remainingBalance: reservation.remainingBalance,
        error: null
      };
    } catch (error) {
      await prisma.payment.updateMany({
        where: { id: reservation.payment.id, status: { in: ["processing", "authorized", "unknown"] } },
        data: { status: "unknown", errorMessage: "Provider outcome uncertain; reconcile this existing attempt before another tender" }
      });
      await updateIdempotencyAttempt(prisma, attempt.id, "provider_pending", {
        paymentId: reservation.payment.id,
        error: error instanceof Error ? error.message : "Provider initiation failed"
      }, 502);
      throw error;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return { success: false, paymentId: null, clientSecret: null, amount: null, remainingBalance: null, error: message };
  }
}
async function capturePaymentMutation(_root, args, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    return { success: false, status: null, error: "Not authorized to capture payment" };
  }
  try {
    const payments = await context.sudo().query.Payment.findMany({
      where: { providerPaymentId: { equals: args.paymentIntentId } },
      query: "id idempotencyKey amount status paymentMethod currencyCode providerPaymentId data order { id orderNumber total currencyCode status } paymentProvider { id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata }",
      take: 1
    });
    const payment = payments[0];
    if (!payment) throw new Error("Payment not found");
    if (["succeeded", "partially_refunded", "refunded"].includes(payment.status)) {
      if (payment.order?.id) await reconcileCompletedOrderOperations(payment.order.id, context);
      return { success: true, status: payment.status, error: null };
    }
    if (!payment.paymentProvider) throw new Error("Payment provider is missing");
    const captured = await capturePayment({
      provider: payment.paymentProvider,
      paymentId: payment.providerPaymentId || args.paymentIntentId,
      amount: cents5(payment.amount),
      idempotencyKey: `capture:${payment.idempotencyKey || payment.id}`
    });
    const didSucceed = ["succeeded", "captured"].includes(captured.status);
    if (didSucceed && Number(captured.amount) !== cents5(payment.amount)) throw new Error("Provider captured amount differs from the reserved tender; reconcile before further collection");
    const nextStatus = didSucceed ? "succeeded" : captured.status === "failed" ? "failed" : "unknown";
    const prisma = context.prisma;
    const persistedStatus = await prisma.$transaction(async (tx) => {
      const current = await tx.payment.findUnique({ where: { id: payment.id } });
      const updated = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: nextPaymentStatus(current.status, nextStatus),
          processedAt: firstSettlementTime(current.processedAt, nextStatus),
          data: { ...current.data || {}, capture: captured.data || captured, captureId: captured.data?.purchase_units?.[0]?.payments?.captures?.[0]?.id || current.data?.captureId || null, chargeId: captured.data?.latest_charge || current.data?.chargeId || null }
        }
      });
      if (didSucceed && payment.order?.id) {
        const order = await tx.restaurantOrder.findUnique({ where: { id: payment.order.id } });
        const succeeded = await tx.payment.findMany({ where: { orderId: order.id, status: { in: ["succeeded", "partially_refunded", "refunded"] } } });
        const paid = succeeded.reduce((sum, row) => sum + reservedTenderValue(row), 0);
        const remainingBalance = Math.max(0, cents5(order.total) - paid);
        await writeSaleEvidence(tx, context.session?.itemId, { payment: updated, order, remainingBalance });
        if (remainingBalance === 0) await finalizePaidOrderWithClient(tx, order.id, context.session?.itemId);
      }
      return updated.status;
    }, { isolationLevel: "Serializable" });
    if (didSucceed && payment.order?.id) await reconcileCompletedOrderOperations(payment.order.id, context);
    return { success: didSucceed, status: persistedStatus, error: didSucceed ? null : "Capture outcome is not final" };
  } catch (error) {
    return { success: false, status: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function cancelPaymentAttemptMutation(_root, { paymentId }, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    return { success: false, status: null, error: "Not authorized to cancel payment" };
  }
  try {
    const payment = await context.sudo().query.Payment.findOne({
      where: { id: paymentId },
      query: "id status paymentMethod providerPaymentId paymentProvider { id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata }"
    });
    if (!payment) throw new Error("Payment not found");
    if (payment.status === "cancelled") return { success: true, status: "cancelled", error: null };
    if (!["processing", "unknown"].includes(payment.status)) throw new Error("Only an unpaid card attempt can be cancelled");
    if (!payment.paymentProvider || !payment.providerPaymentId) throw new Error("Provider payment reference is missing");
    const outcome = await cancelPayment({ provider: payment.paymentProvider, paymentId: payment.providerPaymentId, idempotencyKey: `cancel:${payment.id}` });
    if (outcome.status !== "cancelled") return reconcilePaymentMutation(_root, { paymentId }, context);
    const prisma = context.prisma;
    const status = await prisma.$transaction(async (tx) => {
      const current = await tx.payment.findUnique({ where: { id: payment.id } });
      const updated = await tx.payment.update({ where: { id: payment.id }, data: { status: nextPaymentStatus(current.status, "cancelled") } });
      return updated.status;
    }, { isolationLevel: "Serializable" });
    return { success: status === "cancelled", status, error: null };
  } catch (error) {
    return { success: false, status: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function reconcilePaymentMutation(_root, { paymentId }, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    return { success: false, status: null, error: "Not authorized to reconcile payment" };
  }
  try {
    const payment = await context.sudo().query.Payment.findOne({
      where: { id: paymentId },
      query: "id idempotencyKey amount status paymentMethod currencyCode providerPaymentId data order { id orderNumber total currencyCode status } paymentProvider { id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata }"
    });
    if (!payment) throw new Error("Payment not found");
    if (["cash", "gift_card"].includes(payment.paymentMethod || "") && ["succeeded", "partially_refunded", "refunded"].includes(payment.status)) {
      if (payment.order?.id) await reconcileCompletedOrderOperations(payment.order.id, context);
      return { success: true, status: payment.status, error: null };
    }
    if (!payment.paymentProvider || !payment.providerPaymentId) throw new Error("Provider payment reference is missing");
    const providerStatus = await getPaymentStatus({
      provider: payment.paymentProvider,
      paymentId: payment.providerPaymentId
    });
    if (providerStatus.refundsComplete === false) throw new Error("Provider refund list is incomplete; preserve the existing ledger and reconcile the remaining pages");
    const succeeded = providerStatus.status === "succeeded";
    if (succeeded && Number(providerStatus.amount) !== cents5(payment.amount)) throw new Error("Provider captured amount differs from the reserved tender; reconciliation required");
    const status = succeeded ? "succeeded" : ["failed", "canceled", "cancelled"].includes(providerStatus.status) ? providerStatus.status === "failed" ? "failed" : "cancelled" : providerStatus.status === "requires_capture" ? "authorized" : "unknown";
    const prisma = context.prisma;
    const persistedStatus = await prisma.$transaction(async (tx) => {
      for (const resource of providerStatus.refunds || []) await recordVerifiedProviderRefund(tx, { paymentId: payment.id, providerId: payment.paymentProvider.id, providerCode: payment.paymentProvider.code, refund: providerRefundObservation(resource), actorId: context.session?.itemId });
      const current = await tx.payment.findUnique({ where: { id: payment.id } });
      const updated = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: nextPaymentStatus(current.status, status),
          processedAt: firstSettlementTime(current.processedAt, status),
          data: { ...current.data || {}, reconciliation: providerStatus.data || providerStatus }
        }
      });
      if (succeeded && payment.order?.id) {
        const order = await tx.restaurantOrder.findUnique({ where: { id: payment.order.id } });
        const paidRows = await tx.payment.findMany({ where: { orderId: order.id, status: { in: ["succeeded", "partially_refunded", "refunded"] } } });
        const paid = paidRows.reduce((sum, row) => sum + reservedTenderValue(row), 0);
        const remainingBalance = Math.max(0, cents5(order.total) - paid);
        await writeSaleEvidence(tx, context.session?.itemId, { payment: updated, order, remainingBalance });
        if (remainingBalance === 0) await finalizePaidOrderWithClient(tx, order.id, context.session?.itemId);
      }
      return updated.status;
    }, { isolationLevel: "Serializable" });
    if (succeeded && payment.order?.id) await reconcileCompletedOrderOperations(payment.order.id, context);
    return { success: succeeded, status: persistedStatus, error: succeeded ? null : "Provider payment is not yet successful" };
  } catch (error) {
    return { success: false, status: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function getPaymentStatus2(_root, args, context) {
  if (!(permissions.canReadPayments({ session: context.session }) || permissions.canManagePayments({ session: context.session }))) {
    return { status: null, amount: null, error: "Not authorized to check payment status" };
  }
  try {
    const payments = await context.sudo().query.Payment.findMany({
      where: { providerPaymentId: { equals: args.paymentIntentId } },
      query: "id amount status providerPaymentId paymentProvider { id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata }",
      take: 1
    });
    const payment = payments[0];
    if (!payment) throw new Error("Payment not found");
    if (!payment.paymentProvider || ["cash", "gift_card"].includes(payment.paymentMethod || "")) {
      return { status: payment.status, amount: cents5(payment.amount), error: null };
    }
    const status = await getPaymentStatus({
      provider: payment.paymentProvider,
      paymentId: payment.providerPaymentId || args.paymentIntentId
    });
    return { status: status.status, amount: status.amount ?? cents5(payment.amount), error: null };
  } catch (error) {
    return { status: null, amount: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/redeemGiftCard.ts
init_paymentState();
init_access();
init_audit();
function cents6(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? Math.max(0, Math.round(number)) : 0;
}
async function lookupGiftCard(_root, { code }, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    throw new Error("Not authorized to use gift-card tenders");
  }
  const normalized = code?.trim().toUpperCase();
  if (!normalized) throw new Error("Gift card code is required");
  const cards = await context.sudo().query.GiftCard.findMany({
    where: { code: { equals: normalized }, isDisabled: { equals: false } },
    query: "id code balance endsAt",
    take: 1
  });
  const card = cards[0];
  if (!card || card.endsAt && new Date(card.endsAt) <= /* @__PURE__ */ new Date()) return null;
  return card;
}
async function redeemGiftCard(_root, args, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    return { success: false, paymentId: null, amount: 0, remainingBalance: 0, error: "Not authorized" };
  }
  try {
    if (!args.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
    const code = args.code?.trim().toUpperCase();
    if (!code) throw new Error("Gift card code is required");
    const prisma = context.prisma;
    const priorTransaction = await prisma.giftCardTransaction.findUnique({
      where: { idempotencyKey: args.idempotencyKey }
    });
    if (priorTransaction) {
      const [priorPayment, priorCard] = await Promise.all([
        prisma.payment.findUnique({ where: { idempotencyKey: args.idempotencyKey } }),
        priorTransaction.giftCardId ? prisma.giftCard.findUnique({ where: { id: priorTransaction.giftCardId } }) : null
      ]);
      if (priorTransaction.orderId !== args.orderId || priorPayment?.orderId !== args.orderId || priorCard?.code !== code) {
        throw new Error("Idempotency key was already used with a different gift-card request");
      }
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `gift-card-redemption:${args.idempotencyKey.trim()}`,
      requestPath: "redeemGiftCard",
      requestParams: {
        orderId: args.orderId,
        code,
        tipAmount: args.tipAmount ?? 0
      }
    });
    const result2 = await prisma.$transaction(async (tx) => {
      const existingTransaction = await tx.giftCardTransaction.findUnique({
        where: { idempotencyKey: args.idempotencyKey }
      });
      if (existingTransaction) {
        const existingPayment = await tx.payment.findUnique({ where: { idempotencyKey: args.idempotencyKey } });
        const existingCard = existingTransaction.giftCardId ? await tx.giftCard.findUnique({ where: { id: existingTransaction.giftCardId } }) : null;
        if (existingTransaction.orderId !== args.orderId || existingPayment?.orderId !== args.orderId || existingCard?.code !== code) {
          throw new Error("Idempotency key was already used with a different gift-card request");
        }
        const order2 = await tx.restaurantOrder.findUnique({ where: { id: args.orderId } });
        const payments = await tx.payment.findMany({ where: { orderId: args.orderId, status: { in: ["succeeded", "partially_refunded", "refunded"] } } });
        const paid = payments.reduce((sum, payment2) => sum + reservedTenderValue(payment2), 0);
        return {
          payment: existingPayment,
          order: order2,
          amount: Math.abs(cents6(existingTransaction.amount)),
          remainingBalance: Math.max(0, cents6(order2?.total) - paid),
          replay: true
        };
      }
      const order = await tx.restaurantOrder.findUnique({ where: { id: args.orderId } });
      if (!order) throw new Error("Order not found");
      if (["completed", "cancelled"].includes(order.status || "")) throw new Error("Order cannot accept another tender");
      const desiredTip = Math.max(cents6(order.tip), cents6(args.tipAmount));
      const orderTotal = Math.max(0, cents6(order.total) - cents6(order.tip) + desiredTip);
      const reservedPayments = await tx.payment.findMany({
        where: { orderId: args.orderId, status: { in: ["processing", "authorized", "succeeded", "partially_refunded", "refunded", "unknown"] } }
      });
      const reserved = reservedPayments.reduce((sum, payment2) => sum + reservedTenderValue(payment2), 0);
      const remaining = orderTotal - reserved;
      if (remaining <= 0) throw new Error("Order has no remaining balance");
      const giftCard = await tx.giftCard.findUnique({ where: { code } });
      if (!giftCard || giftCard.isDisabled) throw new Error("Gift card not found or disabled");
      if (giftCard.metadata?.currencyCode && giftCard.metadata.currencyCode !== (order.currencyCode || "USD")) throw new Error("Gift card currency differs from this order");
      if (giftCard.endsAt && new Date(giftCard.endsAt) <= /* @__PURE__ */ new Date()) throw new Error("Gift card has expired");
      const amount = Math.min(cents6(giftCard.balance), remaining);
      if (amount <= 0) throw new Error("Gift card has no available balance");
      const balanceAfter = cents6(giftCard.balance) - amount;
      await tx.giftCard.update({ where: { id: giftCard.id }, data: { balance: balanceAfter } });
      const payment = await tx.payment.create({
        data: {
          idempotencyKey: args.idempotencyKey,
          reservedAt: /* @__PURE__ */ new Date(),
          amount,
          currencyCode: order.currencyCode || "USD",
          status: "succeeded",
          paymentMethod: "gift_card",
          tipAmount: allocateTenderTip(desiredTip, orderTotal, amount, remaining - amount, reservedPayments),
          processedAt: /* @__PURE__ */ new Date(),
          orderId: order.id,
          processedById: context.session?.itemId || null,
          data: { giftCardId: giftCard.id }
        }
      });
      await tx.giftCardTransaction.create({
        data: {
          idempotencyKey: args.idempotencyKey,
          type: "redeem",
          amount: -amount,
          balanceAfter,
          giftCardId: giftCard.id,
          orderId: order.id
        }
      });
      const updatedOrder = await tx.restaurantOrder.update({
        where: { id: order.id },
        data: {
          tip: desiredTip,
          total: orderTotal,
          status: order.status
        }
      });
      const remainingBalance = remaining - amount;
      await appendAuditEventWithClient(tx, context.session?.itemId, {
        eventKey: `gift-card-redeemed:${payment.id}`,
        eventType: "gift_card.redeemed",
        entityType: "Payment",
        entityId: payment.id,
        after: { amount, remainingBalance },
        metadata: { idempotencyKey: args.idempotencyKey }
      });
      await issueReceiptWithClient(tx, context.session?.itemId, {
        kind: "sale",
        entityId: payment.id,
        orderId: order.id,
        paymentId: payment.id,
        amount,
        currencyCode: order.currencyCode || "USD",
        snapshot: { orderId: order.id, tender: "gift_card", amount, remainingBalance }
      });
      if (remainingBalance === 0) {
        await finalizePaidOrderWithClient(tx, order.id, context.session?.itemId);
      }
      return { payment, order: updatedOrder, amount, remainingBalance, replay: false };
    }, { isolationLevel: "Serializable" });
    if (result2.remainingBalance === 0) await reconcileCompletedOrderOperations(args.orderId, context);
    await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
      paymentId: result2.payment?.id || null,
      orderId: args.orderId,
      amount: result2.amount,
      remainingBalance: result2.remainingBalance
    }, 200);
    return {
      success: true,
      paymentId: result2.payment?.id || null,
      amount: result2.amount,
      remainingBalance: result2.remainingBalance,
      error: null
    };
  } catch (error) {
    return {
      success: false,
      paymentId: null,
      amount: 0,
      remainingBalance: 0,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}

// features/keystone/utils/giftRefundReserve.ts
async function reserveGiftRefundValue(tx, payment, refund) {
  if (payment.data?.purpose !== "stored_value_issuance") return;
  const gift = await tx.giftCard.findUnique({ where: { id: payment.data.giftCardId } });
  if (!gift || gift.balance < refund.amount) throw new Error("Gift value has been spent or reserved; refund only the remaining balance");
  const balanceAfter = gift.balance - refund.amount;
  await tx.giftCard.update({ where: { id: gift.id }, data: { balance: balanceAfter } });
  await tx.giftCardTransaction.create({ data: { idempotencyKey: `gift-refund-reserve:${refund.id}`, type: "adjustment", amount: -refund.amount, balanceAfter, giftCardId: gift.id, orderId: payment.orderId } });
  await tx.refund.update({ where: { id: refund.id }, data: { providerData: { giftValueReservation: { giftCardId: gift.id, amount: refund.amount } } } });
}

// features/keystone/mutations/refundPayment.ts
init_access();

// features/keystone/utils/managerApproval.ts
init_access();
function normalizedRequest(input) {
  return canonicalIdempotencyParams({
    actionType: input.actionType,
    targetId: input.targetId,
    reason: input.reason.trim(),
    amount: input.amount ?? null
  });
}
function canRequestAction(context, actionType) {
  return actionType === "refund_payment" ? permissions.canManagePayments({ session: context.session }) : permissions.canManageOrders({ session: context.session });
}
async function expireStaleManagerApprovals(prisma) {
  const result2 = await prisma.managerApproval.updateMany({ where: { status: "pending", expiresAt: { lte: /* @__PURE__ */ new Date() } }, data: { status: "expired" } });
  return result2.count;
}
async function requestManagerApproval(_root, input, context) {
  const requesterId = context.session?.itemId;
  if (!requesterId || !canRequestAction(context, input.actionType)) {
    throw new Error("Not authorized to request this manager approval");
  }
  if (!input.targetId?.trim()) throw new Error("Approval target is required");
  if (!input.reason?.trim()) throw new Error("Approval reason is required");
  const requestPayload = normalizedRequest(input);
  await expireStaleManagerApprovals(context.prisma);
  return context.prisma.managerApproval.create({
    data: {
      actionType: input.actionType,
      targetId: input.targetId.trim(),
      reason: input.reason.trim(),
      amount: input.amount ?? null,
      requestPayload,
      requestFingerprint: idempotencyFingerprint(requestPayload),
      status: "pending",
      requestedById: requesterId,
      expiresAt: new Date(Date.now() + 15 * 60 * 1e3)
    }
  });
}
async function approveManagerApproval(_root, { approvalId }, context) {
  const approverId = context.session?.itemId;
  if (!approverId) throw new Error("Not authorized to approve manager actions");
  const prisma = context.prisma;
  const outcome = await prisma.$transaction(async (tx) => {
    const approval = await tx.managerApproval.findUnique({ where: { id: approvalId } });
    if (!approval) throw new Error("Manager approval request not found");
    if (!(canRequestAction(context, approval.actionType) && permissions.canManageStaff({ session: context.session }))) {
      throw new Error("Not authorized to approve this manager action");
    }
    if (approval.requestedById === approverId) {
      throw new Error("A manager cannot approve their own correction request");
    }
    if (approval.status !== "pending") throw new Error(`Manager approval is already ${approval.status}`);
    if (new Date(approval.expiresAt) <= /* @__PURE__ */ new Date()) {
      const expired = await tx.managerApproval.update({ where: { id: approval.id }, data: { status: "expired" } });
      return { expired };
    }
    const updated = await tx.managerApproval.updateMany({
      where: { id: approval.id, status: "pending", requestedById: { not: approverId } },
      data: { status: "approved", approvedById: approverId, approvedAt: /* @__PURE__ */ new Date() }
    });
    if (updated.count !== 1) throw new Error("Manager approval changed concurrently");
    return { approval: await tx.managerApproval.findUnique({ where: { id: approval.id } }) };
  }, { isolationLevel: "Serializable" });
  if (outcome.expired) throw new Error("Manager approval request has expired");
  return outcome.approval;
}
async function consumeManagerApproval(tx, input) {
  if (!input.approvalId) throw new Error("Independent manager approval is required");
  if (!input.actorId) throw new Error("Authenticated correction actor is required");
  const approval = await tx.managerApproval.findUnique({ where: { id: input.approvalId } });
  if (!approval) throw new Error("Manager approval request not found");
  const requestPayload = normalizedRequest(input);
  if (approval.requestFingerprint !== idempotencyFingerprint(approval.requestPayload || {}) || approval.requestFingerprint !== idempotencyFingerprint(requestPayload) || approval.requestedById !== input.actorId) {
    throw new Error("Manager approval does not match this correction request");
  }
  if (!approval.approvedById || approval.approvedById === input.actorId) {
    throw new Error("Correction requires approval by a different manager");
  }
  if (approval.status !== "approved") throw new Error(`Manager approval is ${approval.status}`);
  if (new Date(approval.expiresAt) <= /* @__PURE__ */ new Date()) throw new Error("Manager approval has expired");
  const consumed = await tx.managerApproval.updateMany({
    where: {
      id: approval.id,
      status: "approved",
      requestedById: input.actorId,
      approvedById: { not: input.actorId },
      expiresAt: { gt: /* @__PURE__ */ new Date() }
    },
    data: {
      status: "consumed",
      consumedAt: /* @__PURE__ */ new Date(),
      consumedEntityType: input.entityType,
      consumedEntityId: input.entityId
    }
  });
  if (consumed.count !== 1) throw new Error("Manager approval was already consumed or expired");
  return approval;
}

// features/keystone/mutations/refundPayment.ts
function cents7(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? Math.max(0, Math.round(number)) : 0;
}
async function refundPayment2(_root, args, context) {
  if (!permissions.canManagePayments({ session: context.session })) {
    return { success: false, refundId: null, status: null, error: "Not authorized to approve refunds" };
  }
  try {
    if (!args.managerApprovalId) throw new Error("Independent manager approval is required");
    if (!args.reason?.trim()) throw new Error("Refund reason is required");
    if (!args.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
    const prisma = context.prisma;
    const priorRefund = await prisma.refund.findUnique({ where: { idempotencyKey: args.idempotencyKey } });
    if (priorRefund) {
      const requestedAmount = args.amount == null ? null : cents7(args.amount);
      if (priorRefund.paymentId !== args.paymentId || priorRefund.reason !== args.reason.trim() || requestedAmount !== null && cents7(priorRefund.amount) !== requestedAmount) {
        throw new Error("Idempotency key was already used with a different refund request");
      }
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `refund:${args.idempotencyKey.trim()}`,
      requestPath: "refundPayment",
      requestParams: {
        paymentId: args.paymentId,
        amount: args.amount ?? null,
        reason: args.reason.trim(),
        managerApprovalId: args.managerApprovalId
      }
    });
    const reservation = await prisma.$transaction(async (tx) => {
      const existing = await tx.refund.findUnique({ where: { idempotencyKey: args.idempotencyKey } });
      if (existing) {
        const requestedAmount = args.amount == null ? null : cents7(args.amount);
        if (existing.paymentId !== args.paymentId || existing.reason !== args.reason.trim() || requestedAmount !== null && cents7(existing.amount) !== requestedAmount) {
          throw new Error("Idempotency key was already used with a different refund request");
        }
        return { refund: existing, replay: true };
      }
      const payment2 = await tx.payment.findUnique({ where: { id: args.paymentId } });
      if (!payment2 || !["succeeded", "partially_refunded"].includes(payment2.status)) {
        throw new Error("Only a successful payment can be refunded");
      }
      const pendingRefunds = await tx.refund.findMany({
        where: { paymentId: payment2.id, status: { in: ["processing", "succeeded", "unknown"] } }
      });
      const reserved = pendingRefunds.reduce((sum, refund2) => sum + cents7(refund2.amount), 0);
      const available = cents7(payment2.amount) - reserved;
      const amount = args.amount == null ? available : cents7(args.amount);
      if (amount <= 0 || amount > available) throw new Error("Refund amount exceeds the unrefunded payment balance");
      const refund = await tx.refund.create({
        data: {
          idempotencyKey: args.idempotencyKey,
          amount,
          currencyCode: payment2.currencyCode || "USD",
          status: "processing",
          reason: args.reason.trim(),
          paymentId: payment2.id,
          orderId: payment2.orderId,
          requestedById: context.session?.itemId || null,
          approvedById: null
        }
      });
      const approval = await consumeManagerApproval(tx, {
        approvalId: args.managerApprovalId,
        actorId: context.session?.itemId,
        actionType: "refund_payment",
        targetId: args.paymentId,
        reason: args.reason,
        amount: args.amount ?? null,
        entityType: "Refund",
        entityId: refund.id
      });
      const approvedRefund = await tx.refund.update({
        where: { id: refund.id },
        data: { approvedById: approval.approvedById }
      });
      await reserveGiftRefundValue(tx, payment2, approvedRefund);
      return { refund: approvedRefund, payment: payment2, replay: false };
    }, { isolationLevel: "Serializable" });
    if (reservation.replay && ["succeeded", "failed"].includes(reservation.refund.status)) {
      await updateIdempotencyAttempt(
        prisma,
        attempt.id,
        reservation.refund.status === "succeeded" ? "completed" : "failed",
        { refundId: reservation.refund.id, status: reservation.refund.status },
        reservation.refund.status === "succeeded" ? 200 : 422
      );
      return {
        success: reservation.refund.status === "succeeded",
        refundId: reservation.refund.id,
        status: reservation.refund.status,
        error: reservation.refund.status === "failed" ? "Previous refund attempt failed; use a new approved idempotency key to retry" : null
      };
    }
    const payment = await context.sudo().query.Payment.findOne({
      where: { id: args.paymentId },
      query: "id amount refundedAmount currencyCode paymentMethod providerPaymentId data order { id orderNumber } paymentProvider { id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata }"
    });
    if (!payment?.order?.id) throw new Error("Payment order is missing");
    const providerReference = (payment.paymentProvider?.code === "pp_stripe_stripe" ? payment.providerPaymentId : null) || payment.data?.captureId || payment.data?.chargeId || payment.providerPaymentId;
    let providerResult = { status: "succeeded", amount: reservation.refund.amount };
    if (!["cash", "gift_card"].includes(payment.paymentMethod || "")) {
      if (!payment.paymentProvider || !providerReference) throw new Error("Provider refund reference is missing");
      if (reservation.replay && reservation.refund.status === "unknown" && !reservation.refund.providerRefundId && payment.paymentProvider.code === "pp_stripe_stripe" && String(payment.providerPaymentId || "").startsWith("pi_")) {
        const observed = await getPaymentStatus({ provider: payment.paymentProvider, paymentId: payment.providerPaymentId });
        const made = (observed.refunds || []).find((row) => row.metadata?.restaurantRefundKey === args.idempotencyKey);
        if (made) reservation.refund.providerRefundId = made.id;
        else if (observed.refundsComplete === true) {
          const failed = await prisma.$transaction((tx) => finalizeRefundWithClient(tx, {
            refundId: reservation.refund.id,
            payment,
            providerResult: { status: "failed", reason: "The payment provider has no refund for this request" },
            finalStatus: "failed",
            providerRefundId: null,
            actorId: context.session?.itemId,
            managerApprovalId: args.managerApprovalId
          }), { isolationLevel: "Serializable" });
          await updateIdempotencyAttempt(prisma, attempt.id, "failed", { refundId: failed.id, status: failed.status }, 422);
          return { success: false, refundId: failed.id, status: failed.status, error: "The payment provider did not make this refund. Nothing was refunded; request it again." };
        }
      }
      if (reservation.replay && !reservation.refund.providerRefundId && reservation.refund.createdAt && Date.now() - new Date(reservation.refund.createdAt).getTime() > 60 * 60 * 1e3) {
        throw new Error("Uncertain refund has no provider reference and is outside the automatic replay window; reconcile with the provider before any replacement refund");
      }
      providerResult = await refundPayment({
        provider: payment.paymentProvider,
        paymentId: providerReference,
        amount: reservation.refund.amount,
        currency: payment.currencyCode || "USD",
        idempotencyKey: args.idempotencyKey,
        refundId: reservation.refund.providerRefundId || void 0
      });
    }
    const succeeded = ["succeeded", "refunded", "completed", "COMPLETED"].includes(providerResult.status);
    const finalStatus = succeeded ? "succeeded" : providerResult.status === "failed" ? "failed" : "unknown";
    const isLocalTender = ["cash", "gift_card"].includes(payment.paymentMethod || "");
    const providerRefundId = providerResult.id || providerResult.refundId || providerResult.data?.id || providerResult.data?.refundId || (isLocalTender ? `local:${reservation.refund.id}` : null);
    if (succeeded && !providerRefundId) {
      throw new Error("Provider reported a successful refund without a refund reference");
    }
    const final = await prisma.$transaction((tx) => finalizeRefundWithClient(tx, {
      refundId: reservation.refund.id,
      payment,
      providerResult,
      finalStatus,
      providerRefundId,
      actorId: context.session?.itemId,
      managerApprovalId: args.managerApprovalId
    }), { isolationLevel: "Serializable" });
    await updateIdempotencyAttempt(
      prisma,
      attempt.id,
      succeeded ? "completed" : finalStatus === "failed" ? "failed" : "provider_pending",
      { refundId: final.id, status: final.status, providerRefundId: final.providerRefundId },
      succeeded ? 200 : finalStatus === "failed" ? 422 : 202
    );
    return { success: succeeded, refundId: final.id, status: final.status, error: succeeded ? null : "Refund provider outcome is not final" };
  } catch (error) {
    const pending = args.idempotencyKey ? await context.prisma.refund.findUnique({ where: { idempotencyKey: args.idempotencyKey } }) : null;
    if (pending && ["processing", "unknown"].includes(pending.status)) {
      await context.prisma.refund.updateMany({ where: { id: pending.id, status: { in: ["processing", "unknown"] } }, data: { status: "unknown" } });
    }
    return { success: false, refundId: pending?.id || null, status: pending ? pending.status === "processing" ? "unknown" : pending.status : null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function reconcileRefundMutation(_root, { refundId }, context) {
  if (!permissions.canManagePayments({ session: context.session })) throw new Error("Payment management is required for refund recovery");
  const refund = await context.prisma.refund.findUnique({ where: { id: refundId } });
  if (!refund) throw new Error("Refund not found");
  const attempt = await context.prisma.idempotencyKey.findUnique({ where: { idempotencyKey: `refund:${refund.idempotencyKey}` } });
  if (!attempt?.requestParams?.managerApprovalId) throw new Error("Original refund approval evidence is missing");
  return refundPayment2(null, { paymentId: refund.paymentId, amount: attempt.requestParams.amount, reason: attempt.requestParams.reason, managerApprovalId: attempt.requestParams.managerApprovalId, idempotencyKey: refund.idempotencyKey }, context);
}

// features/keystone/mutations/splitCheck.ts
var import_crypto3 = __toESM(require("crypto"));
init_access();
init_audit();

// features/keystone/utils/orderItemFinancials.ts
function getOrderItemOriginalTotal(item) {
  return Math.max(0, Math.round(Number(item.price || 0))) * Math.max(0, Math.round(Number(item.quantity || 0)));
}
function getOrderItemEffectiveTotal(item) {
  if (item.isVoided) return 0;
  return Math.max(0, getOrderItemOriginalTotal(item) - Math.max(0, Math.round(Number(item.adjustmentTotal || 0))));
}
function getOrderItemsSubtotal(items) {
  return items.reduce((sum, item) => sum + getOrderItemEffectiveTotal(item), 0);
}

// features/keystone/mutations/splitCheck.ts
function splitKey(orderId, itemIds) {
  return import_crypto3.default.createHash("sha256").update(`split:${orderId}:${[...itemIds].sort().join(":")}`).digest("hex");
}
function buildSplitOrderNumber() {
  return `SPL-${Date.now().toString(36).toUpperCase()}-${import_crypto3.default.randomBytes(3).toString("hex").toUpperCase()}`;
}
async function splitItemsWithClient(tx, orderId, itemIds, key, actorId) {
  const existing = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: key } });
  if (existing?.metadata?.newOrderId) {
    return { originalOrderId: orderId, newOrderId: existing.metadata.newOrderId, replay: true };
  }
  await assertNoActiveCheckAllocation(tx, orderId);
  const order = await tx.restaurantOrder.findUnique({
    where: { id: orderId },
    include: { tables: true, orderItems: true }
  });
  if (!order) throw new Error("Order not found");
  if (["completed", "cancelled", "dispatched"].includes(order.status || "")) throw new Error("Closed checks cannot be split");
  const reservedPayments = await tx.payment.count({
    where: { orderId: order.id, status: { in: ["processing", "authorized", "succeeded", "unknown", "partially_refunded"] } }
  });
  if (reservedPayments) throw new Error("A check with reserved or successful tenders cannot be split");
  const selected = order.orderItems.filter((item) => itemIds.includes(item.id));
  if (selected.length !== itemIds.length) throw new Error("One or more selected items do not belong to this check");
  if (selected.length === order.orderItems.length) throw new Error("At least one item must remain on the original check");
  const originalSubtotalBefore = getOrderItemsSubtotal(order.orderItems);
  const movedSubtotal = getOrderItemsSubtotal(selected);
  const remainingItems = order.orderItems.filter((item) => !itemIds.includes(item.id));
  const remainingSubtotal = getOrderItemsSubtotal(remainingItems);
  const ratio = originalSubtotalBefore > 0 ? movedSubtotal / originalSubtotalBefore : 0;
  const movedTip = Math.round(Number(order.tip || 0) * ratio);
  const movedDiscount = Math.round(Number(order.discount || 0) * ratio);
  const remainingTip = Number(order.tip || 0) - movedTip;
  const remainingDiscount = Number(order.discount || 0) - movedDiscount;
  const policy = await getOrderPricingPolicy(tx, order.id);
  const movedTax = Math.round(Number(order.tax || 0) * ratio);
  const remainingTax = Number(order.tax || 0) - movedTax;
  const deliveryCharge = recordedDeliveryCharge(order);
  const movedDeliveryCharge = Math.round(deliveryCharge * ratio);
  const movedTotal = movedSubtotal + movedTax + movedDeliveryCharge + movedTip - movedDiscount;
  const remainingTotal = remainingSubtotal + remainingTax + deliveryCharge - movedDeliveryCharge + remainingTip - remainingDiscount;
  if (movedTotal < 0 || remainingTotal < 0 || movedTotal + remainingTotal !== Number(order.total)) throw new Error("Check totals must reconcile before splitting");
  const newOrder = await tx.restaurantOrder.create({
    data: {
      orderNumber: buildSplitOrderNumber(),
      orderType: order.orderType,
      orderSource: order.orderSource,
      status: order.status,
      guestCount: 1,
      specialInstructions: order.specialInstructions || "",
      subtotal: movedSubtotal,
      tax: movedTax,
      tip: movedTip,
      discount: movedDiscount,
      total: movedTotal,
      currencyCode: order.currencyCode,
      customerId: order.customerId,
      serverId: order.serverId,
      createdById: actorId || order.createdById,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      deliveryAddress2: order.deliveryAddress2,
      deliveryCity: order.deliveryCity,
      deliveryState: order.deliveryState,
      deliveryZip: order.deliveryZip,
      deliveryCountryCode: order.deliveryCountryCode,
      tables: order.tables.length ? { connect: order.tables.map((table) => ({ id: table.id })) } : void 0
    }
  });
  await freezeOrderPricingPolicy(tx, newOrder.id, policy, actorId);
  await copyPhysicalParty(tx, order, newOrder, actorId);
  await moveServiceItems(tx, order.id, newOrder.id, selected);
  await tx.restaurantOrder.update({
    where: { id: order.id },
    data: {
      subtotal: remainingSubtotal,
      tax: remainingTax,
      tip: remainingTip,
      discount: remainingDiscount,
      total: remainingTotal
    }
  });
  await tx.orderAdjustment.create({
    data: {
      idempotencyKey: key,
      type: "split",
      amount: movedTotal,
      reason: "Item split",
      metadata: { newOrderId: newOrder.id, itemIds, originalOrderId: order.id, movedDeliveryCharge, remainingDeliveryCharge: deliveryCharge - movedDeliveryCharge },
      orderId: order.id,
      actorId: actorId || null,
      approvedById: actorId || null
    }
  });
  return { originalOrderId: order.id, newOrderId: newOrder.id, replay: false };
}
async function splitCheckByItem(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) {
    return { success: false, newOrderIds: [], error: "Not authorized to split check" };
  }
  try {
    const itemIds = Array.from(new Set(args.itemIds || []));
    if (!itemIds.length) throw new Error("Must select at least one item to split");
    const key = splitKey(args.orderId, itemIds);
    const prisma = context.prisma;
    const result2 = await serviceTransaction(prisma, async (tx) => {
      return splitItemsWithClient(tx, args.orderId, itemIds, key, context.session?.itemId);
    });
    if (!result2.replay) {
      await appendAuditEvent(context, {
        eventType: "check.split_by_item",
        entityType: "RestaurantOrder",
        entityId: args.orderId,
        after: { newOrderId: result2.newOrderId, itemIds },
        metadata: { idempotencyKey: key }
      }).catch((error) => console.error("Split audit event failed:", error));
    }
    await Promise.all([syncKitchenTicketsForOrder(result2.originalOrderId, context), syncKitchenTicketsForOrder(result2.newOrderId, context)]);
    return { success: true, newOrderIds: [result2.newOrderId], error: null };
  } catch (error) {
    return { success: false, newOrderIds: [], error: error instanceof Error ? error.message : "Unknown error" };
  }
}
function financialTotals(order) {
  return { subtotal: Number(order.subtotal || 0), tax: Number(order.tax || 0), tip: Number(order.tip || 0), discount: Number(order.discount || 0), deliveryCharge: recordedDeliveryCharge(order), total: Number(order.total || 0) };
}
function monetaryFields(totals) {
  const { deliveryCharge: _deliveryCharge, ...fields } = totals;
  return fields;
}
function copyCheckIdentity(order, actorId) {
  return {
    orderType: order.orderType,
    orderSource: order.orderSource,
    status: order.status,
    guestCount: 1,
    currencyCode: order.currencyCode,
    customerId: order.customerId,
    serverId: order.serverId,
    createdById: actorId || order.createdById,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    deliveryAddress2: order.deliveryAddress2,
    deliveryCity: order.deliveryCity,
    deliveryState: order.deliveryState,
    deliveryZip: order.deliveryZip,
    deliveryCountryCode: order.deliveryCountryCode,
    tables: order.tables.length ? { connect: order.tables.map((table) => ({ id: table.id })) } : void 0
  };
}
function requestKey2(value) {
  if (!/^[\w-]{8,100}$/.test(value || "")) throw new Error("A stable split request key is required");
  return value;
}
async function splitCheckByGuest(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) return { success: false, newOrderIds: [], error: "Not authorized to split check" };
  try {
    const groupId = `equal-check-group:${args.orderId}:${requestKey2(args.idempotencyKey)}`;
    const ids = await serviceTransaction(context.prisma, async (tx) => {
      const replay = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: groupId } });
      if (replay) {
        if (replay.metadata.guestCount !== args.guestCount) throw new Error("Split key was reused for a different guest count");
        if (await tx.orderAdjustment.findUnique({ where: { idempotencyKey: `equal-check-recombined:${groupId}` } })) throw new Error("These checks were recombined; start a new split request");
        return replay.metadata.memberOrderIds;
      }
      await assertNoActiveCheckAllocation(tx, args.orderId);
      const order = await tx.restaurantOrder.findUnique({ where: { id: args.orderId }, include: { tables: true, payments: true, orderItems: true, courses: true } });
      if (!order || order.status !== "served" || order.orderSource === "gift_card" || !order.orderItems.length) throw new Error("Independent equal checks require a served food order");
      const activeCourseIds = new Set(order.orderItems.filter((item) => !item.isVoided).map((item) => item.courseId));
      if (order.onHold || order.courses.some((course) => activeCourseIds.has(course.id) && (course.onHold || course.status === "pending")) || (await tx.kitchenTicket.findMany({ where: { orderId: order.id } })).some((ticket) => !["served", "cancelled"].includes(ticket.status))) throw new Error("Finish all service before allocating equal checks");
      if (order.payments.some((payment) => ["processing", "authorized", "succeeded", "unknown", "partially_refunded"].includes(payment.status))) throw new Error("Resolve all tenders before allocating equal checks");
      const originalTotals = financialTotals(order), allocations = allocateEqualCheckCharges(originalTotals, args.guestCount);
      const policy = await getOrderPricingPolicy(tx, order.id);
      const memberOrderIds = [order.id];
      for (let index = 1; index < allocations.length; index++) {
        const child = await tx.restaurantOrder.create({ data: { ...copyCheckIdentity(order, context.session?.itemId), orderNumber: buildSplitOrderNumber(), ...monetaryFields(allocations[index]), specialInstructions: `Independent check ${index + 1}/${allocations.length} for ${order.orderNumber}. Food production remains on the original check.` } });
        await freezeOrderPricingPolicy(tx, child.id, policy, context.session?.itemId);
        await copyPhysicalParty(tx, order, child, context.session?.itemId);
        memberOrderIds.push(child.id);
      }
      await tx.restaurantOrder.update({ where: { id: order.id }, data: monetaryFields(allocations[0]) });
      const sourceItems = order.orderItems.map((item) => ({ id: item.id, name: item.itemNameSnapshot, quantity: item.quantity, unitPrice: item.price, seatNumber: item.seatNumber, courseNumber: item.courseNumber, isVoided: Boolean(item.isVoided), adjustmentTotal: Number(item.adjustmentTotal || 0), modifiers: item.modifiersSnapshot }));
      await tx.orderAdjustment.create({ data: { idempotencyKey: groupId, type: "split", amount: originalTotals.total, reason: "Independent equal checks", orderId: order.id, actorId: context.session?.itemId, metadata: { kind: "equal_group", guestCount: args.guestCount, sourceOrderId: order.id, sourceOrderNumber: order.orderNumber, memberOrderIds, originalTotals, allocations, sourceItems } } });
      for (const id of memberOrderIds) await tx.orderAdjustment.create({ data: { idempotencyKey: `equal-check-member:${id}:${groupId}`, type: "split", amount: allocations[memberOrderIds.indexOf(id)].total, reason: "Independent check allocation", orderId: id, actorId: context.session?.itemId, metadata: { kind: "equal_member", groupId } } });
      return memberOrderIds;
    });
    return { success: true, newOrderIds: ids, error: null };
  } catch (error) {
    return { success: false, newOrderIds: [], error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function recombineEqualChecks(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) return { success: false, newOrderIds: [], error: "Not authorized to recombine checks" };
  try {
    const id = await serviceTransaction(context.prisma, async (tx) => {
      const allocation = await getActiveCheckAllocation(tx, args.orderId);
      if (!allocation) {
        const priorMember = await tx.orderAdjustment.findFirst({ where: { orderId: args.orderId, idempotencyKey: { startsWith: "equal-check-member:" } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
        const priorGroup = priorMember?.metadata?.groupId ? await tx.orderAdjustment.findUnique({ where: { idempotencyKey: priorMember.metadata.groupId } }) : null;
        return priorGroup?.metadata?.sourceOrderId || args.orderId;
      }
      const group = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: allocation.groupId } });
      const orders = await tx.restaurantOrder.findMany({ where: { id: { in: allocation.memberOrderIds } }, include: { payments: true, orderItems: true } });
      if (orders.length !== allocation.memberOrderIds.length || orders.some((order) => order.status !== "served")) throw new Error("All allocated checks must remain served and open for payment before recombining");
      if (orders.some((order) => order.payments.some((payment) => ["processing", "authorized", "unknown"].includes(payment.status) || ["succeeded", "partially_refunded", "refunded"].includes(payment.status) && Number(payment.amount) > Number(payment.refundedAmount || 0)))) throw new Error("Refund captured value and resolve all tenders before recombining checks");
      for (const order of orders) {
        const recorded = group.metadata.allocations[allocation.memberOrderIds.indexOf(order.id)], current = financialTotals(order);
        if (["subtotal", "tax", "discount", "deliveryCharge"].some((field) => current[field] !== recorded[field]) || current.total - recorded.total !== current.tip - recorded.tip) throw new Error("Allocated charges changed; review the financial ledger before recombining");
        if (order.id !== allocation.sourceOrderId && order.orderItems.length) throw new Error("An allocated child unexpectedly owns production items");
      }
      const tip = orders.reduce((sum, order) => sum + Number(order.tip || 0), 0), total = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
      await tx.restaurantOrder.update({ where: { id: allocation.sourceOrderId }, data: { ...monetaryFields(allocation.originalTotals), tip, total } });
      for (const child of orders.filter((order) => order.id !== allocation.sourceOrderId)) await tx.restaurantOrder.update({ where: { id: child.id }, data: { status: "cancelled", subtotal: 0, tax: 0, tip: 0, discount: 0, total: 0, tables: { set: [] } } });
      await tx.orderAdjustment.create({ data: { idempotencyKey: `equal-check-recombined:${allocation.groupId}`, type: "split", amount: total, reason: "Independent equal checks recombined", orderId: allocation.sourceOrderId, actorId: context.session?.itemId, metadata: { groupId: allocation.groupId, memberOrderIds: allocation.memberOrderIds, total, tip } } });
      return allocation.sourceOrderId;
    });
    return { success: true, newOrderIds: [id], error: null };
  } catch (error) {
    return { success: false, newOrderIds: [], error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function splitCheckBySeat(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) return { success: false, newOrderIds: [], error: "Not authorized to split check" };
  try {
    const key = `seat-check-group:${args.orderId}:${requestKey2(args.idempotencyKey)}`;
    const ids = await serviceTransaction(context.prisma, async (tx) => {
      const replay = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: key } });
      if (replay) return replay.metadata.memberOrderIds;
      await assertNoActiveCheckAllocation(tx, args.orderId);
      const order = await tx.restaurantOrder.findUnique({ where: { id: args.orderId }, include: { orderItems: true } });
      if (!order || !order.orderItems.length) throw new Error("Check not found");
      const seats = /* @__PURE__ */ new Map();
      for (const item of order.orderItems) {
        if (!Number.isInteger(item.seatNumber) || item.seatNumber < 1 || item.seatNumber > 100) throw new Error("Assign every item to a valid seat before splitting");
        seats.set(item.seatNumber, [...seats.get(item.seatNumber) || [], item.id]);
      }
      if (seats.size < 2 || seats.size > 20) throw new Error("Seat splitting requires two to twenty occupied seats");
      const memberOrderIds = [order.id];
      for (const [seat, itemIds] of [...seats.entries()].sort((a, b) => a[0] - b[0]).slice(1)) {
        const result2 = await splitItemsWithClient(tx, order.id, itemIds, `${key}:seat:${seat}`, context.session?.itemId);
        memberOrderIds.push(result2.newOrderId);
      }
      await tx.orderAdjustment.create({ data: { idempotencyKey: key, type: "split", amount: Number(order.total || 0), reason: "Checks split by assigned seat", orderId: order.id, actorId: context.session?.itemId, metadata: { memberOrderIds, seats: [...seats.keys()].sort((a, b) => a - b) } } });
      return memberOrderIds;
    });
    await Promise.all(ids.map((id) => syncKitchenTicketsForOrder(id, context)));
    return { success: true, newOrderIds: ids, error: null };
  } catch (error) {
    return { success: false, newOrderIds: [], error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function moveServiceItems(tx, sourceId, targetId, items) {
  const ids = items.map((item) => item.id);
  const courseMap = /* @__PURE__ */ new Map();
  for (const item of items) {
    let targetCourseId = null;
    if (item.courseId) {
      if (!courseMap.has(item.courseId)) {
        const source = await tx.orderCourse.findUnique({ where: { id: item.courseId } });
        if (!source || source.orderId !== sourceId) throw new Error("Item course does not belong to the source check");
        const course = await tx.orderCourse.create({ data: {
          orderId: targetId,
          courseNumber: source.courseNumber,
          courseType: source.courseType,
          status: source.status,
          fireTime: source.fireTime,
          autoFireAt: source.autoFireAt,
          onHold: source.onHold,
          allItemsReady: source.allItemsReady
        } });
        courseMap.set(item.courseId, course.id);
      }
      targetCourseId = courseMap.get(item.courseId);
    }
    await tx.orderItem.update({ where: { id: item.id }, data: { orderId: targetId, courseId: targetCourseId, originalOrderIdSnapshot: item.originalOrderIdSnapshot || sourceId } });
  }
  const tickets = await tx.kitchenTicket.findMany({ where: { orderId: sourceId }, include: { orderItems: { select: { id: true } } } });
  for (const ticket of tickets) {
    const work = Array.isArray(ticket.items) ? ticket.items : [];
    const moved = work.filter((item) => ids.includes(item.id));
    if (!moved.length) continue;
    const remaining = work.filter((item) => !ids.includes(item.id));
    await tx.kitchenTicket.create({ data: {
      orderId: targetId,
      stationId: ticket.stationId,
      status: ticket.status,
      items: moved,
      priority: ticket.priority,
      ticketType: ticket.ticketType,
      firedAt: ticket.firedAt,
      completedAt: ticket.completedAt,
      servedAt: ticket.servedAt,
      recalledAt: ticket.recalledAt,
      orderItems: { connect: moved.map((item) => ({ id: item.id })) }
    } });
    await tx.kitchenTicket.update({ where: { id: ticket.id }, data: {
      items: remaining,
      status: remaining.length ? ticket.status : "cancelled",
      orderItems: { set: remaining.map((item) => ({ id: item.id })) }
    } });
  }
}
async function mergeChecks(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) return { success: false, newOrderIds: [], error: "Not authorized to merge checks" };
  try {
    if (args.orderId === args.sourceOrderId) throw new Error("Select two different checks");
    await serviceTransaction(context.prisma, async (tx) => {
      const key = `merge:${args.sourceOrderId}:${args.orderId}`;
      if (await tx.orderAdjustment.findUnique({ where: { idempotencyKey: key } })) return;
      await assertNoActiveCheckAllocation(tx, args.orderId);
      await assertNoActiveCheckAllocation(tx, args.sourceOrderId);
      const orders = await tx.restaurantOrder.findMany({ where: { id: { in: [args.orderId, args.sourceOrderId] } }, include: { orderItems: true, payments: true, tables: true } });
      const target = orders.find((order) => order.id === args.orderId), source = orders.find((order) => order.id === args.sourceOrderId);
      if (!target || !source || [target, source].some((order) => ["completed", "cancelled"].includes(order.status))) throw new Error("Both checks must be active");
      if (target.currencyCode !== source.currencyCode || target.orderType !== source.orderType) throw new Error("Checks must share currency and service type");
      if ([target, source].some((order) => order.payments.some((payment) => ["processing", "authorized", "succeeded", "unknown", "partially_refunded"].includes(payment.status)))) throw new Error("Resolve tenders before merging checks");
      if ([target, source].some((order) => order.status === "dispatched")) throw new Error("Dispatched delivery checks cannot be merged");
      if (target.orderType === "delivery" && ["customerId", "customerEmail", "customerPhone", "deliveryAddress", "deliveryAddress2", "deliveryCity", "deliveryState", "deliveryZip", "deliveryCountryCode"].some((field) => String(target[field] || "").trim().toLowerCase() !== String(source[field] || "").trim().toLowerCase())) throw new Error("Delivery checks must share recipient and destination");
      const targetPolicy = await getOrderPricingPolicy(tx, target.id), sourcePolicy = await getOrderPricingPolicy(tx, source.id);
      if (["taxRate", "currencyCode", "deliveryFee", "deliveryMinimum", "pickupDiscount", "serviceCharge", "taxBasis", "voluntaryTip"].some((field) => targetPolicy[field] !== sourcePolicy[field])) throw new Error("Checks have different recorded pricing policies and cannot be merged");
      await moveServiceItems(tx, source.id, target.id, source.orderItems);
      const sums = {};
      for (const field of ["subtotal", "tax", "tip", "discount", "total"]) sums[field] = Number(target[field] || 0) + Number(source[field] || 0);
      const tableIds = [...new Set([...target.tables, ...source.tables].map((table) => table.id))];
      const physicalGuests = await mergePhysicalParties(tx, target, source, context.session?.itemId);
      const status = [target.status, source.status].includes("open") ? "open" : [target.status, source.status].includes("sent_to_kitchen") ? "sent_to_kitchen" : [target.status, source.status].includes("in_progress") ? "in_progress" : [target.status, source.status].includes("ready") ? "ready" : "served";
      await tx.restaurantOrder.update({ where: { id: target.id }, data: { ...sums, status, guestCount: Math.max(1, physicalGuests), tables: { set: tableIds.map((id) => ({ id })) } } });
      await tx.restaurantOrder.update({ where: { id: source.id }, data: { status: "cancelled", subtotal: 0, tax: 0, tip: 0, discount: 0, total: 0, tables: { set: [] } } });
      await tx.orderAdjustment.create({ data: { idempotencyKey: key, type: "split", amount: Number(source.total || 0), reason: "Checks merged", orderId: target.id, actorId: context.session?.itemId, metadata: { sourceOrderId: source.id, targetOrderId: target.id, movedItemIds: source.orderItems.map((item) => item.id), sourceTotals: { subtotal: source.subtotal, tax: source.tax, tip: source.tip, discount: source.discount, total: source.total } } } });
    });
    await syncKitchenTicketsForOrder(args.orderId, context);
    return { success: true, newOrderIds: [args.orderId], error: null };
  } catch (error) {
    return { success: false, newOrderIds: [], error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/voidComp.ts
var import_crypto4 = __toESM(require("crypto"));
init_paymentState();
init_access();
init_audit();
function operationKey(type, targetId, reason, amount, supplied) {
  if (supplied?.trim()) return supplied.trim();
  return import_crypto4.default.createHash("sha256").update(`${type}:${targetId}:${reason.trim()}:${amount ?? "full"}`).digest("hex");
}
function authorize5(context, approvalId) {
  if (!permissions.canManageOrders({ session: context.session })) throw new Error("Not authorized to request order corrections");
  if (!approvalId) throw new Error("Independent manager approval is required for this correction");
}
async function adjustOrderItem(type, args, context) {
  try {
    authorize5(context, args.managerApprovalId);
    if (!args.reason?.trim()) throw new Error("Reason is required");
    const settings = await getStoreDeliverySettings(context);
    const key = operationKey(type, args.orderItemId, args.reason, args.compAmount, args.idempotencyKey);
    const prisma = context.prisma;
    const priorAdjustment = await prisma.orderAdjustment.findUnique({ where: { idempotencyKey: key } });
    if (priorAdjustment && (priorAdjustment.orderItemId !== args.orderItemId || priorAdjustment.type !== type || priorAdjustment.reason !== args.reason.trim())) {
      throw new Error("Idempotency key was already used with a different order-item correction");
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `order-adjustment:${key}`,
      requestPath: type === "void" ? "voidOrderItem" : "compOrderItem",
      requestParams: {
        orderItemId: args.orderItemId,
        reason: args.reason.trim(),
        compAmount: args.compAmount ?? null,
        managerApprovalId: args.managerApprovalId
      }
    });
    const result2 = await prisma.$transaction(async (tx) => {
      const existing = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: key } });
      if (existing) {
        if (existing.orderItemId !== args.orderItemId || existing.type !== type || existing.reason !== args.reason.trim()) {
          throw new Error("Idempotency key was already used with a different order-item correction");
        }
        return { adjustment: existing, orderId: existing.orderId, replay: true };
      }
      const item = await tx.orderItem.findUnique({ where: { id: args.orderItemId } });
      if (!item?.orderId) throw new Error("Order item not found");
      const order = await tx.restaurantOrder.findUnique({ where: { id: item.orderId }, include: { payments: true } });
      const isPostServiceComp = assertServiceItemCorrectionAllowed(order, type);
      await assertNoActiveCheckAllocation(tx, order.id);
      if (["completed", "cancelled"].includes(order.status || "")) {
        throw new Error("Closed checks require a refund/correction receipt instead of an item edit");
      }
      const originalTotal = Math.max(0, Number(item.price || 0) * Number(item.quantity || 0));
      const alreadyAdjusted = Math.max(0, Number(item.adjustmentTotal || 0));
      const available = Math.max(0, originalTotal - alreadyAdjusted);
      const amount = type === "void" ? available : args.compAmount == null ? available : Math.max(0, Math.min(Math.round(args.compAmount), available));
      if (amount <= 0) throw new Error("No remaining item value can be adjusted");
      const adjustment = await tx.orderAdjustment.create({
        data: {
          idempotencyKey: key,
          type,
          amount,
          reason: args.reason.trim(),
          metadata: { originalTotal, previousAdjustmentTotal: alreadyAdjusted, managerApprovalId: args.managerApprovalId },
          orderId: order.id,
          orderItemId: item.id,
          actorId: context.session?.itemId || null,
          approvedById: null
        }
      });
      const approval = await consumeManagerApproval(tx, {
        approvalId: args.managerApprovalId,
        actorId: context.session?.itemId,
        actionType: type === "void" ? "void_item" : "comp_item",
        targetId: args.orderItemId,
        reason: args.reason,
        amount: args.compAmount ?? null,
        entityType: "OrderAdjustment",
        entityId: adjustment.id
      });
      await tx.orderItem.update({
        where: { id: item.id },
        data: type === "void" ? {
          isVoided: true,
          voidedAt: /* @__PURE__ */ new Date(),
          voidReason: args.reason.trim(),
          voidedById: context.session?.itemId || null,
          approvedById: approval.approvedById
        } : {
          adjustmentTotal: alreadyAdjusted + amount,
          approvedById: approval.approvedById
        }
      });
      const approvedAdjustment = await tx.orderAdjustment.update({
        where: { id: adjustment.id },
        data: { approvedById: approval.approvedById }
      });
      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
      const subtotal = getOrderItemsSubtotal(items);
      const pricingPolicy = await getOrderPricingPolicy(tx, order.id, settings);
      const { tax } = calculateRestaurantTotals({
        subtotal,
        orderType: order.orderType,
        taxRate: pricingPolicy.taxRate,
        currencyCode: pricingPolicy.currencyCode
      });
      const total = Math.max(0, subtotal + tax + Number(order.tip || 0) - Number(order.discount || 0) + recordedDeliveryCharge(order));
      if (isPostServiceComp) assertCorrectedBalanceCoversCapturedPayments(order, total);
      await tx.restaurantOrder.update({ where: { id: order.id }, data: { subtotal, tax, total } });
      if (isPostServiceComp) {
        const priorSaleReceipt = await tx.receipt.findFirst({ where: { orderId: order.id, kind: "sale" }, orderBy: { issuedAt: "desc" } });
        await issueReceiptWithClient(tx, context.session?.itemId, {
          kind: "correction",
          entityId: adjustment.id,
          orderId: order.id,
          amount: total - Number(order.total || 0),
          currencyCode: order.currencyCode || settings?.currencyCode || "USD",
          correctsReceiptId: priorSaleReceipt?.id || null,
          snapshot: { type: "post_service_comp", itemId: item.id, reason: args.reason.trim(), approvedAdjustment: amount, balanceBefore: Number(order.total || 0), balanceAfter: total, preparedProductionPreserved: true }
        });
      }
      await appendAuditEventWithClient(tx, context.session?.itemId, {
        eventKey: `order-adjustment:${adjustment.id}`,
        eventType: `order_item.${type}`,
        entityType: "OrderItem",
        entityId: args.orderItemId,
        reason: args.reason,
        after: { adjustedAmount: amount },
        approverId: approval.approvedById,
        metadata: { adjustmentId: adjustment.id, idempotencyKey: key, managerApprovalId: args.managerApprovalId }
      });
      return { adjustment: approvedAdjustment, orderId: order.id, replay: false };
    }, { isolationLevel: "Serializable" });
    if (!result2.replay) await syncKitchenTicketsForOrder(result2.orderId, context);
    await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
      adjustmentId: result2.adjustment.id,
      orderId: result2.orderId,
      adjustedAmount: result2.adjustment.amount
    }, 200);
    return { success: true, requiresManagerApproval: false, adjustedAmount: result2.adjustment.amount, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return {
      success: false,
      requiresManagerApproval: message.toLowerCase().includes("manager approval"),
      adjustedAmount: null,
      error: message
    };
  }
}
function voidOrderItem(_root, args, context) {
  return adjustOrderItem("void", args, context);
}
function compOrderItem(_root, args, context) {
  return adjustOrderItem("comp", args, context);
}
async function voidOrder(_root, args, context) {
  try {
    authorize5(context, args.managerApprovalId);
    if (!args.reason?.trim()) throw new Error("Reason is required");
    const key = operationKey("void-order", args.orderId, args.reason, null, args.idempotencyKey);
    const prisma = context.prisma;
    const priorAdjustment = await prisma.orderAdjustment.findUnique({ where: { idempotencyKey: key } });
    if (priorAdjustment && (priorAdjustment.orderId !== args.orderId || priorAdjustment.orderItemId || priorAdjustment.reason !== args.reason.trim() || !priorAdjustment.metadata?.wholeOrder)) {
      throw new Error("Idempotency key was already used with a different order correction");
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `order-adjustment:${key}`,
      requestPath: "voidOrder",
      requestParams: { orderId: args.orderId, reason: args.reason.trim(), managerApprovalId: args.managerApprovalId }
    });
    const result2 = await prisma.$transaction(async (tx) => {
      const existing = await tx.orderAdjustment.findUnique({ where: { idempotencyKey: key } });
      if (existing) {
        if (existing.orderId !== args.orderId || existing.orderItemId || existing.reason !== args.reason.trim() || !existing.metadata?.wholeOrder) {
          throw new Error("Idempotency key was already used with a different order correction");
        }
        return { adjustment: existing, replay: true };
      }
      const order = await tx.restaurantOrder.findUnique({ where: { id: args.orderId }, include: { payments: true } });
      if (!order) throw new Error("Order not found");
      if (["completed", "cancelled"].includes(order.status)) throw new Error("Terminal orders require the correction/refund workflow");
      await assertNoActiveCheckAllocation(tx, order.id);
      if (order.payments.some((payment) => ["processing", "authorized", "unknown"].includes(payment.status) || ["succeeded", "partially_refunded", "refunded"].includes(payment.status) && reservedTenderValue(payment) > 0)) throw new Error("Resolve reserved tenders and refund remaining captured value before cancellation");
      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
      const amount = getOrderItemsSubtotal(items);
      const adjustment = await tx.orderAdjustment.create({
        data: {
          idempotencyKey: key,
          type: "void",
          amount,
          reason: args.reason.trim(),
          metadata: {
            wholeOrder: true,
            originalSubtotal: order.subtotal,
            originalTax: order.tax,
            originalTotal: order.total,
            managerApprovalId: args.managerApprovalId
          },
          orderId: order.id,
          actorId: context.session?.itemId || null,
          approvedById: null
        }
      });
      const approval = await consumeManagerApproval(tx, {
        approvalId: args.managerApprovalId,
        actorId: context.session?.itemId,
        actionType: "void_order",
        targetId: args.orderId,
        reason: args.reason,
        amount: null,
        entityType: "OrderAdjustment",
        entityId: adjustment.id
      });
      for (const item of items.filter((candidate) => !candidate.isVoided)) {
        await tx.orderItem.update({
          where: { id: item.id },
          data: {
            isVoided: true,
            voidedAt: /* @__PURE__ */ new Date(),
            voidReason: args.reason.trim(),
            voidedById: context.session?.itemId || null,
            approvedById: approval.approvedById
          }
        });
      }
      const approvedAdjustment = await tx.orderAdjustment.update({
        where: { id: adjustment.id },
        data: { approvedById: approval.approvedById }
      });
      await transferPhysicalPartyOnCancellation(tx, order, context.session?.itemId);
      await tx.restaurantOrder.update({ where: { id: order.id }, data: { status: "cancelled" } });
      await appendAuditEventWithClient(tx, context.session?.itemId, {
        eventKey: `order-adjustment:${adjustment.id}`,
        eventType: "order.voided",
        entityType: "RestaurantOrder",
        entityId: args.orderId,
        reason: args.reason,
        after: { status: "cancelled", adjustedAmount: amount },
        approverId: approval.approvedById,
        metadata: { adjustmentId: adjustment.id, idempotencyKey: key, managerApprovalId: args.managerApprovalId }
      });
      return { adjustment: approvedAdjustment, replay: false };
    }, { isolationLevel: "Serializable" });
    await reconcileCompletedOrderOperations(args.orderId, context);
    await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
      adjustmentId: result2.adjustment.id,
      orderId: args.orderId,
      adjustedAmount: result2.adjustment.amount
    }, 200);
    return { success: true, requiresManagerApproval: false, adjustedAmount: result2.adjustment.amount, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return { success: false, requiresManagerApproval: message.toLowerCase().includes("manager approval"), adjustedAmount: null, error: message };
  }
}

// features/keystone/mutations/initiatePaymentSession.ts
var import_crypto5 = __toESM(require("crypto"));

// features/keystone/mutations/storefrontPublic.ts
var import_node_crypto13 = __toESM(require("node:crypto"));

// features/keystone/utils/throttleClient.ts
var import_node_net2 = require("node:net");

// features/keystone/security/internalIdentity.ts
var import_node_crypto12 = require("node:crypto");
var INTERNAL_IDENTITY_MAX_AGE_MS = 9e4;
function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && (0, import_node_crypto12.timingSafeEqual)(leftBuffer, rightBuffer);
}
function verifiedInternalIdentity(headers, socketAddress, secret, now) {
  const loopback = /^(?:127\.|::1$|::ffff:127\.)/.test(String(socketAddress || ""));
  if (!loopback || secret.length < 32) return null;
  const identity = String(headers["x-openfront-client-identity"] || "");
  const timestamp30 = String(headers["x-openfront-client-timestamp"] || "");
  const signature = String(headers["x-openfront-client-signature"] || "");
  if (!/^[a-f0-9]{64}$/.test(identity) || !/^\d{10}$/.test(timestamp30) || !/^[a-f0-9]{64}$/.test(signature)) return null;
  const age = Math.abs(now - Number(timestamp30) * 1e3);
  if (!Number.isFinite(age) || age > INTERNAL_IDENTITY_MAX_AGE_MS) return null;
  const expected = (0, import_node_crypto12.createHmac)("sha256", secret).update(`${timestamp30}:${identity}`).digest("hex");
  return safeEqual(signature, expected) ? `forwarded:${identity}` : null;
}

// features/keystone/utils/throttleClient.ts
function railwayEdgeClientIp(req) {
  if (!process.env.RAILWAY_ENVIRONMENT) return null;
  const peer = String(req?.socket?.remoteAddress || "").trim().replace(/^::ffff:/, "");
  if (!peer || /^(?:127\.|::1$)/.test(peer)) return null;
  const raw = req?.headers?.["x-real-ip"];
  const value = String(Array.isArray(raw) ? raw[0] ?? "" : raw ?? "").trim().replace(/^::ffff:/, "");
  if (!value || value.length > 64 || value.includes(",") || (0, import_node_net2.isIP)(value) === 0) return null;
  return value.toLowerCase();
}
function throttleClient(req, secret = String(process.env.SESSION_SECRET || ""), now = Date.now()) {
  const headers = req?.headers || {};
  const socket = req?.socket?.remoteAddress;
  const internal = verifiedInternalIdentity(headers, socket, secret, now);
  if (internal) return internal;
  const edge = railwayEdgeClientIp(req);
  if (edge) return edge;
  return socket || "unknown";
}

// features/keystone/mutations/storefrontPublic.ts
var import_stripe2 = __toESM(require("stripe"));
var import_graphql4 = require("graphql");
init_audit();
init_restaurantNotifications();

// features/keystone/utils/serviceSeating.ts
function reservationIntervalsOverlap(start, duration, otherStart, otherDuration) {
  return start.getTime() < otherStart.getTime() + otherDuration * 6e4 && otherStart.getTime() < start.getTime() + duration * 6e4;
}
async function assertReservationWindow(tx, tableId, party, start, duration, excludeId) {
  if (!Number.isFinite(start.getTime()) || !Number.isInteger(duration) || duration < 15 || duration > 1440) throw new Error("Invalid reservation interval (15\u20131440 minutes required)");
  if (!tableId) return;
  const table = await tx.table.findUnique({ where: { id: tableId } });
  if (!table || table.capacity < party) throw new Error("Assigned table is missing or too small");
  const reservations = await tx.reservation.findMany({ where: { assignedTableId: tableId, status: { in: ["pending", "confirmed", "seated"] }, reservationDate: { lt: new Date(start.getTime() + duration * 6e4) } }, take: 1e4 });
  if (reservations.length >= 1e4) throw new Error("Reservation history requires operator review before allocating this table");
  if (reservations.some((reservation) => reservation.id !== excludeId && reservationIntervalsOverlap(start, duration, new Date(reservation.reservationDate), Number(reservation.duration || 90)))) throw new Error("Table already has an overlapping reservation");
}
async function assertSeatAvailable(tx, tableId, party, reservationId) {
  const table = await tx.table.findUnique({ where: { id: tableId } });
  if (!table || table.capacity < party || !["available", "reserved"].includes(table.status)) throw new Error("Table is unavailable or too small");
  const [checks, reservations, waitlist] = await Promise.all([
    tx.restaurantOrder.count({ where: { tables: { some: { id: tableId } }, status: { in: ACTIVE_SERVICE_STATUSES } } }),
    tx.reservation.count({ where: { assignedTableId: tableId, status: "seated", ...reservationId ? { id: { not: reservationId } } : {} } }),
    tx.waitlistEntry.count({ where: { tableId, status: "seated" } })
  ]);
  if (checks || reservations || waitlist) throw new Error("Table is already allocated to active service");
}
async function releaseTableIfUnused(tx, tableId, status = "cleaning") {
  const [checks, reservations, waitlist] = await Promise.all([
    tx.restaurantOrder.count({ where: { tables: { some: { id: tableId } }, status: { in: ACTIVE_SERVICE_STATUSES } } }),
    tx.reservation.count({ where: { assignedTableId: tableId, status: "seated" } }),
    tx.waitlistEntry.count({ where: { tableId, status: "seated" } })
  ]);
  if (!checks && !reservations && !waitlist) await tx.table.update({ where: { id: tableId }, data: { status } });
}

// features/lib/storefront-promo.ts
function normalizePromoCode(code) {
  return String(code ?? "").trim().toUpperCase();
}
function priceWithPromo(discount, input) {
  const now = input.now ?? /* @__PURE__ */ new Date();
  const invalid = { ok: false, message: "That code isn't valid." };
  if (!discount || discount.isDisabled) return invalid;
  if (new Date(discount.startsAt) > now) return invalid;
  if (discount.endsAt && new Date(discount.endsAt) <= now) return { ok: false, message: "That code has expired." };
  if (discount.usageLimit != null && discount.usageCount >= discount.usageLimit) return { ok: false, message: "That code has been fully used." };
  const rule = discount.discountRule;
  if (!rule || !["percentage", "fixed"].includes(rule.type) || rule.allocation && rule.allocation !== "total") return invalid;
  if (input.pickupDiscount > 0 && !discount.stackable) return { ok: false, message: "That code can't be combined with the pickup discount." };
  const raw = rule.type === "percentage" ? Math.round(input.subtotal * (Math.min(100, Math.max(0, rule.value)) / 100)) : Math.max(0, rule.value);
  const amount = Math.max(0, Math.min(raw, input.subtotal - input.pickupDiscount));
  if (amount <= 0) return { ok: false, message: "That code doesn't apply to this order." };
  return { ok: true, amount };
}

// features/keystone/mutations/storefrontPublic.ts
var UserError = class extends Error {
};
function guarded(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      if (error instanceof UserError || isRateLimited(error)) return { success: false, message: error.message };
      throw error;
    }
  };
}
var RESERVATION_DURATION = 90;
var MAX_ADVANCE_DAYS = 60;
var GIFT_MIN = 1e3;
var GIFT_MAX = 5e4;
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var RATE_LIMIT_MESSAGE = "Too many attempts. Please wait a minute and try again.";
function rateLimited() {
  return new import_graphql4.GraphQLError(RATE_LIMIT_MESSAGE, { extensions: { code: "RATE_LIMITED" } });
}
function isRateLimited(error) {
  return error instanceof import_graphql4.GraphQLError && error.extensions?.code === "RATE_LIMITED";
}
var hits = /* @__PURE__ */ new Map();
function throttle(context, bucket, limit, windowMs = 6e4) {
  const client = throttleClient(context.req);
  const key = `${bucket}:${client}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) throw rateLimited();
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5e3) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  }
}
async function sendGuestEmailNow(context, eventKey) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return;
  try {
    const [{ deliverSystemNotificationNow: deliverSystemNotificationNow2 }, { smtpNotificationTransport: smtpNotificationTransport2 }] = await Promise.all([
      Promise.resolve().then(() => (init_restaurantNotifications(), restaurantNotifications_exports)),
      Promise.resolve().then(() => (init_smtp(), smtp_exports))
    ]);
    await deliverSystemNotificationNow2(context.sudo(), eventKey, smtpNotificationTransport2);
  } catch {
  }
}
async function venue(context) {
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "name timezone hours currencyCode" });
  if (!settings?.timezone || !settings?.hours) throw new UserError("Reservations are not available right now.");
  return settings;
}
async function dayData(prisma, date, timezone) {
  const from = new Date(Date.parse(`${addDays(date, -1)}T00:00:00Z`) - 36 * 36e5);
  const to = new Date(Date.parse(`${addDays(date, 2)}T00:00:00Z`) + 36 * 36e5);
  const [tables, reservations] = await Promise.all([
    prisma.table.findMany({ select: { id: true, capacity: true, status: true } }),
    prisma.reservation.findMany({
      where: { status: { in: ["pending", "confirmed", "seated"] }, reservationDate: { gte: from, lt: to } },
      select: { assignedTableId: true, reservationDate: true, duration: true },
      take: 5e3
    })
  ]);
  return { tables, reservations };
}
function checkDate(date, timezone) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new UserError("Choose a valid date.");
  const today = venueDateString(/* @__PURE__ */ new Date(), timezone);
  if (date < today || date > addDays(today, MAX_ADVANCE_DAYS)) throw new UserError("Choose a date within the next two months.");
}
async function reservationAvailabilityRaw(_root, { date, partySize }, context) {
  const settings = await venue(context);
  checkDate(date, settings.timezone);
  const prisma = context.prisma;
  const { tables, reservations } = await dayData(prisma, date, settings.timezone);
  const maxParty = tables.reduce((max, t) => Math.max(max, t.capacity), 0);
  if (!Number.isInteger(partySize) || partySize < 1) throw new UserError("Choose a party size.");
  if (partySize > maxParty) return { slots: [], maxParty, duration: RESERVATION_DURATION, timezone: settings.timezone };
  const slots = reservationSlots({ date, hours: settings.hours, timezone: settings.timezone, partySize, duration: RESERVATION_DURATION, tables, reservations });
  return { slots: slots.map(({ time, startsAt }) => ({ time, startsAt })), maxParty, duration: RESERVATION_DURATION, timezone: settings.timezone };
}
async function createGuestReservationRaw(_root, args, context) {
  throttle(context, "reserve", 8);
  const settings = await venue(context);
  const name = args.name?.trim(), email = args.email?.trim().toLowerCase(), phone = args.phone?.trim();
  if (!name) throw new UserError("Please enter your name.");
  if (!EMAIL.test(email || "")) throw new UserError("Please enter a valid email.");
  if (!phone || phone.replace(/\D/g, "").length < 7) throw new UserError("Please enter a phone number.");
  checkDate(args.date, settings.timezone);
  const start = new Date(args.startsAt);
  const prisma = context.prisma;
  const created = await serviceTransaction(prisma, async (tx) => {
    const { tables, reservations } = await dayData(tx, args.date, settings.timezone);
    const slots = reservationSlots({ date: args.date, hours: settings.hours, timezone: settings.timezone, partySize: args.partySize, duration: RESERVATION_DURATION, tables, reservations });
    if (!Number.isFinite(start.getTime()) || !slots.some((s) => s.startsAt === start.toISOString())) throw new UserError("That time was just taken. Please choose another.");
    const table = pickTable(tables, reservations, start, RESERVATION_DURATION, args.partySize);
    if (!table) throw new UserError("That time was just taken. Please choose another.");
    await assertReservationWindow(tx, table.id, args.partySize, start, RESERVATION_DURATION);
    const reservation = await tx.reservation.create({
      data: { customerName: name.slice(0, 120), customerEmail: email, customerPhone: phone.slice(0, 40), reservationDate: start, partySize: args.partySize, duration: RESERVATION_DURATION, status: "confirmed", specialRequests: (args.notes || "").trim().slice(0, 500), assignedTableId: table.id }
    });
    const code = reservationCode(reservation.id);
    const storeName = settings.name?.trim() || "the restaurant";
    const when = new Intl.DateTimeFormat("en-US", { timeZone: settings.timezone, dateStyle: "full", timeStyle: "short" }).format(start);
    await appendAuditEventWithClient(tx, null, { eventKey: `guest.reservation_created:${reservation.id}`, eventType: "guest.reservation_created", entityType: "Reservation", entityId: reservation.id, metadata: { email, code } });
    await enqueueRestaurantNotification(tx, null, {
      eventKey: `reservation-confirmation:${reservation.id}`,
      entityType: "Reservation",
      entityId: reservation.id,
      to: email,
      subject: `Your table at ${storeName} is confirmed`,
      text: `Hi ${name},

Your table for ${args.partySize} at ${storeName} is confirmed for ${when}.
Confirmation code: ${code}

Need to change it? Call us and quote your code.`
    });
    return { reservation, code };
  });
  await sendGuestEmailNow(context, `reservation-confirmation:${created.reservation.id}`);
  return { success: true, code: created.code, startsAt: start.toISOString(), partySize: args.partySize, name, timezone: settings.timezone };
}
async function lookupGiftCardBalance(_root, { code }, context) {
  throttle(context, "gift-balance", 10);
  const normalized = code?.trim().toUpperCase();
  if (!normalized || !/^[A-Z0-9-]{8,64}$/.test(normalized)) return null;
  const card = (await context.sudo().query.GiftCard.findMany({ where: { code: { equals: normalized }, isDisabled: { equals: false } }, query: "balance value endsAt", take: 1 }))[0];
  if (!card || card.endsAt && new Date(card.endsAt) <= /* @__PURE__ */ new Date()) return null;
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "currencyCode" });
  return { balance: card.balance, value: card.value, currencyCode: settings?.currencyCode || "USD" };
}
function stripeClient() {
  if (!isPaymentProviderConfigured("pp_stripe")) throw new UserError("Gift cards aren't available online right now.");
  return new import_stripe2.default(process.env.STRIPE_SECRET_KEY);
}
function giftOrderNumber(paymentIntentId) {
  const digest = import_node_crypto13.default.createHash("sha256").update(`gift-order:${paymentIntentId}`).digest("hex").toUpperCase();
  return `GC-${digest.slice(0, 8)}-${digest.slice(8, 14)}`;
}
function giftCode(paymentIntentId) {
  const digest = import_node_crypto13.default.createHash("sha256").update(`gift:${paymentIntentId}`).digest("hex").toUpperCase();
  return `GC-${digest.slice(0, 4)}-${digest.slice(4, 8)}-${digest.slice(8, 12)}`;
}
async function startGiftCardPurchaseRaw(_root, args, context) {
  throttle(context, "gift-buy", 6);
  const stripe = stripeClient();
  const email = args.purchaserEmail?.trim().toLowerCase();
  const recipientEmail = (args.recipientEmail || "").trim().toLowerCase();
  if (!Number.isSafeInteger(args.amount) || args.amount < GIFT_MIN || args.amount > GIFT_MAX) throw new UserError("Choose an amount between 10 and 500.");
  if (!EMAIL.test(email || "")) throw new UserError("Please enter your email.");
  if (recipientEmail && !EMAIL.test(recipientEmail)) throw new UserError("Please enter a valid recipient email.");
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "currencyCode" });
  const currency = (settings?.currencyCode || "USD").toLowerCase();
  const intent = await stripe.paymentIntents.create({
    amount: args.amount,
    currency,
    automatic_payment_methods: { enabled: true },
    receipt_email: email,
    metadata: { purpose: "gift_card", purchaserEmail: email, recipientEmail, recipientName: (args.recipientName || "").trim().slice(0, 120), message: (args.message || "").trim().slice(0, 300) }
  });
  return { clientSecret: intent.client_secret, paymentIntentId: intent.id, amount: args.amount, currencyCode: currency.toUpperCase() };
}
async function completeGiftCardPurchaseRaw(_root, { paymentIntentId }, context) {
  throttle(context, "gift-complete", 20);
  return issuePaidGiftCard(paymentIntentId, context);
}
async function issuePaidGiftCard(paymentIntentId, context) {
  const stripe = stripeClient();
  if (!/^pi_[A-Za-z0-9_]+$/.test(paymentIntentId || "")) throw new UserError("Payment not found.");
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (intent.metadata?.purpose !== "gift_card") throw new UserError("Payment not found.");
  if (intent.status !== "succeeded") return { status: intent.status === "processing" ? "processing" : "pending", code: null, amount: intent.amount, currencyCode: intent.currency.toUpperCase(), recipientEmail: intent.metadata.recipientEmail || "" };
  const amount = intent.amount_received, currencyCode2 = intent.currency.toUpperCase(), code = giftCode(intent.id);
  const key = `gift-purchase:${intent.id}`;
  const prisma = context.prisma;
  const card = await serviceTransaction(prisma, async (tx) => {
    const existing = await tx.giftCardTransaction.findUnique({ where: { idempotencyKey: key }, include: { giftCard: true } });
    if (existing) return existing.giftCard;
    const order = await tx.restaurantOrder.create({ data: { orderNumber: giftOrderNumber(intent.id), orderType: "takeout", orderSource: "gift_card", status: "completed", subtotal: amount, tax: 0, tip: 0, discount: 0, total: amount, currencyCode: currencyCode2, guestCount: 1, customerEmail: intent.metadata.purchaserEmail || "" } });
    const giftCard = await tx.giftCard.create({ data: { code, value: amount, balance: amount, isDisabled: false, orderId: order.id, metadata: { fundingMethod: "stripe", liability: true, currencyCode: currencyCode2, paymentIntentId: intent.id, purchaserEmail: intent.metadata.purchaserEmail || "", recipientName: intent.metadata.recipientName || "" } } });
    const provider = await tx.paymentProvider.findFirst({ where: { code: "pp_stripe_stripe" }, select: { id: true } });
    const tender = await tx.payment.create({ data: { idempotencyKey: key, orderId: order.id, amount, paymentMethod: "credit_card", status: "succeeded", currencyCode: currencyCode2, reservedAt: /* @__PURE__ */ new Date(), processedAt: /* @__PURE__ */ new Date(), providerPaymentId: intent.id, paymentProviderId: provider?.id || null, data: { giftCardId: giftCard.id, purpose: "stored_value_issuance", paymentIntentId: intent.id } } });
    await tx.giftCardTransaction.create({ data: { idempotencyKey: key, type: "issue", amount, balanceAfter: amount, giftCardId: giftCard.id, orderId: order.id } });
    await appendAuditEventWithClient(tx, null, { eventKey: key, eventType: "gift_card.issued", entityType: "GiftCard", entityId: giftCard.id, after: { amount, currencyCode: currencyCode2 }, metadata: { paymentId: tender.id, orderId: order.id, fundingMethod: "stripe" } });
    await issueReceiptWithClient(tx, null, { kind: "sale", entityId: tender.id, paymentId: tender.id, orderId: order.id, amount, currencyCode: currencyCode2, snapshot: { purpose: "stored_value_issuance", giftCardId: giftCard.id, amount, currencyCode: currencyCode2, tender: "card" } });
    const store = await tx.storeSettings.findUnique({ where: { id: "1" } });
    const money3 = new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode2 }).format(amount / 100);
    const recipient = intent.metadata.recipientEmail || "";
    const note = intent.metadata.message ? `

"${intent.metadata.message}"` : "";
    if (recipient) await enqueueRestaurantNotification(tx, null, { eventKey: `gift-delivery:${giftCard.id}`, entityType: "GiftCard", entityId: giftCard.id, to: recipient, subject: `You've received a ${money3} gift card for ${store?.name || "our restaurant"}`, text: `${intent.metadata.recipientName ? `Hi ${intent.metadata.recipientName},

` : ""}You've been given a ${money3} gift card for ${store?.name || "our restaurant"}.${note}

Your code: ${code}

Show it when you visit.` });
    if (intent.metadata.purchaserEmail) await enqueueRestaurantNotification(tx, null, { eventKey: `gift-receipt:${giftCard.id}`, entityType: "GiftCard", entityId: giftCard.id, to: intent.metadata.purchaserEmail, subject: `Your ${money3} gift card`, text: `Thank you for your purchase.

Gift card code: ${code}
Value: ${money3}${recipient ? `
Sent to: ${recipient}` : ""}` });
    return giftCard;
  });
  await sendGuestEmailNow(context, `gift-delivery:${card.id}`);
  await sendGuestEmailNow(context, `gift-receipt:${card.id}`);
  return { status: "issued", code: card.code, amount: card.value, currencyCode: currencyCode2, recipientEmail: intent.metadata.recipientEmail || "" };
}
async function lookupGuestOrder(_root, { orderNumber, email }, context) {
  throttle(context, "order-lookup", 10);
  const number = orderNumber?.trim().toUpperCase().replace(/^#/, "");
  const address = email?.trim().toLowerCase();
  if (!number || !EMAIL.test(address || "")) return null;
  const order = (await context.sudo().query.RestaurantOrder.findMany({ where: { orderNumber: { equals: number } }, query: "id secretKey customerEmail customer { id }", take: 1 }))[0];
  if (!order || String(order.customerEmail || "").trim().toLowerCase() !== address) return null;
  let secretKey = order.secretKey || "";
  if (!secretKey) {
    secretKey = import_node_crypto13.default.randomBytes(32).toString("hex");
    await context.prisma.restaurantOrder.update({ where: { id: order.id }, data: { secretKey } });
  }
  return { id: order.id, secretKey };
}
async function currentPromo(prisma, cartId) {
  const events = await prisma.auditEvent.findMany({ where: { entityType: "Cart", entityId: cartId, eventType: { in: ["cart.promo_applied", "cart.promo_removed"] } }, orderBy: { occurredAt: "desc" }, take: 1 });
  const latest = events[0];
  return latest?.eventType === "cart.promo_applied" ? String(latest.metadata?.code || "") : null;
}
async function resolveCartPromo(prisma, cartId, subtotal, pickupDiscount) {
  const code = await currentPromo(prisma, cartId);
  if (!code) return null;
  const discount = await prisma.discount.findFirst({ where: { code }, include: { discountRule: true } });
  const priced = priceWithPromo(discount, { subtotal, pickupDiscount });
  return priced.ok ? { code, discountId: discount.id, amount: priced.amount } : null;
}
async function applyPromoCode(_root, { cartId, code }, context) {
  await assertCanAccessCart(context, cartId, "write");
  throttle(context, "promo", 12);
  const normalized = normalizePromoCode(code);
  if (!normalized) return { success: false, message: "Enter a code.", code: null, amount: 0 };
  const prisma = context.prisma;
  const cart = await context.sudo().query.Cart.findOne({ where: { id: cartId }, query: "id orderType order { id } subtotal paymentCollection { paymentSessions { isSelected data } }" });
  if (!cart || cart.order?.id) throw new UserError("Cart not found");
  if (cart.paymentCollection?.paymentSessions?.some((s) => s.isSelected && s.data?.checkoutQuote && ["initializing", "provider_pending", "ready", "unknown", "finalizing", "cancelling"].includes(s.data?.state))) {
    return { success: false, message: "Cancel the unpaid checkout to change your code.", code: null, amount: 0 };
  }
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "pickupDiscount" });
  const subtotal = Number(cart.subtotal || 0);
  const pickupDiscount = cart.orderType === "pickup" ? Math.round(subtotal * (Number(settings?.pickupDiscount || 0) / 100)) : 0;
  const discount = await prisma.discount.findFirst({ where: { code: normalized }, include: { discountRule: true } });
  const priced = priceWithPromo(discount, { subtotal, pickupDiscount });
  if (!priced.ok) return { success: false, message: priced.message, code: null, amount: 0 };
  await appendAuditEventWithClient(prisma, null, { eventType: "cart.promo_applied", entityType: "Cart", entityId: cartId, metadata: { code: normalized, discountId: discount.id } });
  return { success: true, message: null, code: normalized, amount: priced.amount };
}
async function removePromoCode(_root, { cartId }, context) {
  await assertCanAccessCart(context, cartId, "write");
  const prisma = context.prisma;
  const cart = await context.sudo().query.Cart.findOne({ where: { id: cartId }, query: "id paymentCollection { paymentSessions { isSelected data } }" });
  if (cart?.paymentCollection?.paymentSessions?.some((s) => s.isSelected && s.data?.checkoutQuote && ["initializing", "provider_pending", "ready", "unknown", "finalizing", "cancelling"].includes(s.data?.state))) {
    return { success: false, message: "Cancel the unpaid checkout to change your code.", code: null, amount: 0 };
  }
  if (await currentPromo(prisma, cartId)) await appendAuditEventWithClient(prisma, null, { eventType: "cart.promo_removed", entityType: "Cart", entityId: cartId });
  return { success: true, message: null, code: null, amount: 0 };
}
async function cartPromo(_root, { cartId }, context) {
  await assertCanAccessCart(context, cartId, "read");
  const cart = await context.sudo().query.Cart.findOne({ where: { id: cartId }, query: "subtotal orderType" });
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "pickupDiscount" });
  const subtotal = Number(cart?.subtotal || 0);
  const pickupDiscount = cart?.orderType === "pickup" ? Math.round(subtotal * (Number(settings?.pickupDiscount || 0) / 100)) : 0;
  const promo = await resolveCartPromo(context.prisma, cartId, subtotal, pickupDiscount);
  return promo ? { code: promo.code, amount: promo.amount } : null;
}
var reservationAvailability = guarded(reservationAvailabilityRaw);
var createGuestReservation = guarded(createGuestReservationRaw);
var startGiftCardPurchase = guarded(startGiftCardPurchaseRaw);
var completeGiftCardPurchase = guarded(completeGiftCardPurchaseRaw);

// features/keystone/mutations/initiatePaymentSession.ts
function sessionKey(input) {
  return import_crypto5.default.createHash("sha256").update(JSON.stringify(input)).digest("hex");
}
var SESSION_QUERY = `
  id
  data
  amount
  isInitiated
  isSelected
  paymentProvider { id code }
`;
async function initiatePaymentSession(_root, { cartId, paymentProviderId }, context) {
  await assertCanAccessCart(context, cartId, "checkout");
  const sudo = context.sudo();
  let cart = await sudo.query.Cart.findOne({
    where: { id: cartId },
    query: `
      id updatedAt orderType email customerName customerPhone deliveryAddress deliveryAddress2 deliveryCity deliveryState deliveryCountryCode deliveryZip tipPercent scheduledFor user { id }
      order { id }
      paymentCollection {
        id amount
        paymentSessions { id idempotencyKey isSelected isInitiated amount data paymentProvider { id code } }
      }
      items {
        id quantity specialInstructions
        menuItem { id }
        modifiers { id }
      }
    `
  });
  if (!cart) throw new Error("Cart not found");
  if (cart.order?.id) throw shopperError("Completed carts cannot start another payment", "CART_COMPLETED");
  if (!cart.items?.length) throw shopperError("Cart is empty", "CART_EMPTY");
  const activeAttempt = cart.paymentCollection?.paymentSessions?.find(
    (session) => session.isSelected && session.data?.checkoutQuote && ["initializing", "provider_pending", "ready", "unknown", "finalizing", "cancelling"].includes(session.data?.state)
  );
  if (activeAttempt) {
    if (activeAttempt.paymentProvider?.code !== paymentProviderId) throw new Error("Resolve the existing payment attempt before changing provider");
    if (activeAttempt.isInitiated) return sudo.query.PaymentSession.findOne({ where: { id: activeAttempt.id }, query: SESSION_QUERY });
  }
  const provider = await sudo.query.PaymentProvider.findOne({
    where: { code: paymentProviderId },
    query: `
      id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction
      getPaymentStatusFunction generatePaymentLinkFunction credentials
    `
  });
  if (!provider?.isInstalled || !isPaymentProviderConfigured(provider.code)) {
    throw new Error(`Payment provider ${paymentProviderId} is not installed and configured`);
  }
  if (!activeAttempt?.data?.checkoutQuote && cart.scheduledFor) {
    const hoursSettings = await sudo.query.StoreSettings.findOne({ where: { id: "1" }, query: "timezone hours estimatedPickup estimatedDelivery" });
    const check = checkScheduledTime(hoursSettings, cart.orderType, cart.scheduledFor);
    if (!check.ok) throw shopperError(check.message, "SCHEDULED_TIME_UNAVAILABLE");
  }
  const validatedItems = activeAttempt?.data?.checkoutQuote?.items || await Promise.all(
    cart.items.map((item) => validateCartItemInput(context, {
      menuItemId: item.menuItem?.id,
      quantity: item.quantity,
      modifierIds: (item.modifiers || []).map((modifier) => modifier.id),
      specialInstructions: item.specialInstructions
    }, { at: cart.scheduledFor || null, orderType: cart.orderType, weekly: "pay" }))
  );
  const subtotal = validatedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const settings = await getStoreDeliverySettings(context);
  const currency = activeAttempt?.data?.checkoutQuote?.currencyCode || settings?.currencyCode || "USD";
  if (!activeAttempt?.data?.checkoutQuote) assertDeliveryAddressComplete({
    orderType: cart.orderType,
    deliveryAddress: cart.deliveryAddress,
    deliveryCity: cart.deliveryCity,
    deliveryCountryCode: cart.deliveryCountryCode,
    deliveryZip: cart.deliveryZip
  });
  if (!activeAttempt?.data?.checkoutQuote) assertDeliveryAddressEligible({
    orderType: cart.orderType,
    storeSettings: settings,
    deliveryCountryCode: cart.deliveryCountryCode,
    deliveryZip: cart.deliveryZip
  });
  const basePricing = calculateRestaurantTotals({ subtotal, orderType: cart.orderType, pickupDiscountPercent: settings?.pickupDiscount });
  const promo = activeAttempt?.data?.checkoutQuote ? null : await resolveCartPromo(context.prisma, cartId, subtotal, basePricing.pickupDiscount);
  const pricing = activeAttempt?.data?.checkoutQuote?.pricing || calculateRestaurantTotals({
    promoDiscount: promo?.amount,
    subtotal,
    orderType: cart.orderType,
    tipPercent: cart.tipPercent,
    deliveryFee: settings?.deliveryFee,
    deliveryMinimum: settings?.deliveryMinimum,
    pickupDiscountPercent: settings?.pickupDiscount,
    taxRate: settings?.taxRate,
    currencyCode: currency
  });
  if (pricing.deliveryMinimumNotMet) {
    throw shopperError(`Delivery orders require a minimum subtotal of ${settings?.deliveryMinimum || "0.00"}.`, "DELIVERY_MINIMUM_NOT_MET");
  }
  const amount = pricing.total;
  const { paymentCollection: _collection, ...quotedCart } = cart;
  const checkoutQuote = activeAttempt?.data?.checkoutQuote || { version: 1, pricingPolicy: { taxRate: settings?.taxRate || 0, currencyCode: currency, deliveryFee: settings?.deliveryFee, deliveryMinimum: settings?.deliveryMinimum, pickupDiscount: settings?.pickupDiscount }, cart: quotedCart, cartSignature: checkoutCartSignature(cart), items: validatedItems, pricing: { ...pricing, subtotal }, promo: promo ? { code: promo.code, discountId: promo.discountId, amount: pricing.promoDiscount } : null, currencyCode: currency, createdAt: (/* @__PURE__ */ new Date()).toISOString() };
  const idempotencyKey = activeAttempt?.idempotencyKey || sessionKey({
    cartId,
    cartUpdatedAt: cart.updatedAt,
    provider: provider.code,
    amount,
    items: validatedItems.map((item) => ({
      menuItemId: item.menuItem.id,
      quantity: item.quantity,
      modifierIds: item.modifiers.map((modifier) => modifier.id).sort(),
      specialInstructions: item.specialInstructions
    }))
  });
  const reserved = await claimCheckoutSession(context.prisma, { cart, providerId: provider.id, providerCode: provider.code, checkoutQuote, fingerprint: idempotencyKey });
  const paymentSession = reserved.session;
  const reservedQuote = paymentSession.data.checkoutQuote;
  if (paymentSession.isInitiated) return sudo.query.PaymentSession.findOne({ where: { id: paymentSession.id }, query: SESSION_QUERY });
  try {
    await snapshotCheckoutRecipes(context, paymentSession.id, reservedQuote.items);
  } catch (error) {
    await context.prisma.$transaction(async (tx) => {
      const current = await tx.paymentSession.findUnique({ where: { id: paymentSession.id } });
      if (current?.data?.state === "initializing") await tx.paymentSession.update({ where: { id: current.id }, data: { isSelected: false, data: { ...current.data, state: "failed", error: "Production recipe validation failed before provider initiation" } } });
    }, { isolationLevel: "Serializable" });
    throw error;
  }
  const shouldInitiate = await context.prisma.$transaction(async (tx) => {
    const current = await tx.paymentSession.findUnique({ where: { id: paymentSession.id } });
    if (!current?.isSelected || ["cancelled", "cancelling"].includes(current.data?.state)) throw new Error("Checkout was cancelled before payment initiation");
    if (current.isInitiated) return false;
    await tx.paymentSession.update({ where: { id: current.id }, data: { data: { ...current.data, state: "provider_pending" } } });
    return true;
  }, { isolationLevel: "Serializable" });
  if (!shouldInitiate) return sudo.query.PaymentSession.findOne({ where: { id: paymentSession.id }, query: SESSION_QUERY });
  const isManual = provider.code === "pp_system_default" || provider.code.startsWith("pp_manual");
  try {
    const providerData = isManual ? { providerCode: provider.code, status: "pending" } : await createPayment({ provider, cart: { ...reservedQuote.cart, subtotal: reservedQuote.pricing.subtotal }, amount: reservedQuote.pricing.total, currency: reservedQuote.currencyCode.toLowerCase(), idempotencyKey: paymentSession.idempotencyKey });
    await context.prisma.$transaction(async (tx) => {
      const current = await tx.paymentSession.findUnique({ where: { id: paymentSession.id } });
      if (!current?.isSelected || ["cancelled", "cancelling"].includes(current.data?.state)) throw new Error("Checkout was cancelled during initiation");
      if (!current.isInitiated) await tx.paymentSession.update({ where: { id: current.id }, data: { isInitiated: true, data: { ...providerData, providerCode: provider.code, state: "ready", checkoutQuote: reservedQuote } } });
    }, { isolationLevel: "Serializable" });
    return sudo.query.PaymentSession.findOne({ where: { id: paymentSession.id }, query: SESSION_QUERY });
  } catch (error) {
    const current = await context.prisma.paymentSession.findUnique({ where: { id: paymentSession.id } });
    if (!current?.isInitiated && current?.isSelected && current.data?.state === "provider_pending") await context.prisma.paymentSession.update({ where: { id: paymentSession.id }, data: { data: { ...current.data, state: "unknown", error: "Provider initiation outcome is uncertain; retry the original attempt" } } });
    throw error;
  }
}

// features/keystone/mutations/activeCart.ts
async function activeCart(root, { cartId }, context) {
  const sudoContext = context.sudo();
  if (!cartId) {
    throw new Error("Cart ID is required");
  }
  try {
    await assertCanAccessCart(context, cartId, "read");
  } catch (error) {
    if (error instanceof Error && (error.message === "Cart not found" || error.message === "Access denied")) {
      return null;
    }
    throw error;
  }
  const cart = await sudoContext.query.Cart.findOne({
    where: { id: cartId },
    query: `
      id
      orderType
      subtotal
      email
      customerName
      customerPhone
      deliveryAddress
      deliveryAddress2
      deliveryCity
      deliveryState
      deliveryZip
      deliveryCountryCode
      tipPercent
      scheduledFor
      items {
        id
        thumbnail
        quantity
        specialInstructions
        menuItem {
          id
          name
          price
          thumbnail
        }
        modifiers {
          id
          name
          priceAdjustment
        }
      }
      paymentCollection {
        id
        paymentSessions {
          id
          isSelected
          isInitiated
          amount
          data
          paymentProvider {
            id
            code
          }
        }
      }
      order {
        id
      }
    `
  });
  if (!cart) {
    return null;
  }
  const settings = await sudoContext.query.StoreSettings.findOne({
    where: { id: "1" },
    query: `currencyCode deliveryFee deliveryMinimum pickupDiscount taxRate`
  });
  const currencyCode2 = settings?.currencyCode || "USD";
  const totals = calculateRestaurantTotals({
    subtotal: cart.subtotal || 0,
    orderType: cart.orderType,
    tipPercent: cart.tipPercent,
    deliveryFee: settings?.deliveryFee,
    deliveryMinimum: settings?.deliveryMinimum,
    pickupDiscountPercent: settings?.pickupDiscount,
    taxRate: settings?.taxRate,
    currencyCode: currencyCode2
  });
  return {
    ...cart,
    ...totals,
    currencyCode: currencyCode2
  };
}

// features/keystone/mutations/createActiveCart.ts
var ALLOWED_ORDER_TYPES = /* @__PURE__ */ new Set(["pickup", "delivery"]);
async function createActiveCart(_root, { orderType = "pickup" }, context) {
  if (context.session?.apiKeyId) throw new Error("Customer session required");
  const normalizedOrderType = ALLOWED_ORDER_TYPES.has(orderType || "") ? orderType : "pickup";
  const userId = context.session?.itemId;
  const cart = await context.sudo().query.Cart.createOne({
    data: {
      orderType: normalizedOrderType,
      tipPercent: "0",
      user: userId ? { connect: { id: userId } } : void 0
    },
    query: "id orderType tipPercent"
  });
  return { ...cart, accessProof: createCartProof(cart.id) };
}

// features/keystone/utils/cartMutationTransaction.ts
async function cartMutationTransaction(context, operation) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await context.transaction(operation, { isolationLevel: "Serializable" });
    } catch (error) {
      if (error?.code !== "P2034" || attempt >= 2) throw error;
    }
  }
}
async function touchMutableCart(context, cartId) {
  await context.prisma.cart.update({ where: { id: cartId }, data: { updatedAt: /* @__PURE__ */ new Date() } });
}

// features/keystone/mutations/addActiveCartItem.ts
async function addActiveCartItem(_root, {
  cartId,
  input
}, context) {
  await assertCanAccessCart(context, cartId, "write");
  const sudo = context.sudo();
  const cart = await sudo.query.Cart.findOne({
    where: { id: cartId },
    query: "id orderType scheduledFor order { id }"
  });
  if (cart?.order?.id) throw shopperError("Completed carts cannot be changed", "CART_COMPLETED");
  await touchMutableCart(context, cartId);
  const validated = await validateCartItemInput(context, input, { at: cart?.scheduledFor || null, allowLater: true, orderType: cart?.orderType, weekly: "basket" });
  await sudo.query.CartItem.createOne({
    data: {
      cart: { connect: { id: cartId } },
      menuItem: { connect: { id: validated.menuItem.id } },
      quantity: validated.quantity,
      modifiers: validated.modifiers.length ? { connect: validated.modifiers.map((modifier) => ({ id: modifier.id })) } : void 0,
      specialInstructions: validated.specialInstructions
    },
    query: "id"
  });
  return sudo.db.Cart.findOne({ where: { id: cartId } });
}
function addActiveCartItemTransactional(...args) {
  return cartMutationTransaction(args[2], (tx) => addActiveCartItem(args[0], args[1], tx));
}

// features/keystone/mutations/updateActiveCart.ts
init_access();
var ALLOWED_TIP_PERCENTS = /* @__PURE__ */ new Set(["0", "15", "18", "20", "25"]);
var ALLOWED_ORDER_TYPES2 = /* @__PURE__ */ new Set(["pickup", "delivery"]);
function boundedText(value, field, maximum) {
  if (value == null) return void 0;
  if (typeof value !== "string") throw shopperError(`${field} must be text`, "INVALID_CART_INPUT");
  const normalized = value.trim();
  if (normalized.length > maximum) throw shopperError(`${field} cannot exceed ${maximum} characters`, "INVALID_CART_INPUT");
  return normalized;
}
async function updateActiveCart(_root, { cartId, data }, context) {
  await assertCanAccessCart(context, cartId, "write");
  const sudo = context.sudo();
  const cart = await sudo.query.Cart.findOne({
    where: { id: cartId },
    query: `
      id
      orderType
      deliveryAddress
      deliveryAddress2
      deliveryCity
      deliveryState
      deliveryCountryCode
      deliveryZip
      scheduledFor
      user { id }
      order { id }
    `
  });
  if (!cart) throw new Error("Cart not found");
  if (cart.order?.id) throw shopperError("Completed carts cannot be changed", "CART_COMPLETED");
  await touchMutableCart(context, cartId);
  const deliveryInput = Object.fromEntries(
    Object.entries({
      deliveryAddress: data.deliveryAddress,
      deliveryAddress2: data.deliveryAddress2,
      deliveryCity: data.deliveryCity,
      deliveryState: data.deliveryState,
      deliveryZip: data.deliveryZip,
      deliveryCountryCode: data.deliveryCountryCode
    }).filter(([, value]) => value !== void 0)
  );
  const normalizedDelivery = normalizeDeliveryFields(deliveryInput);
  const nextOrderType = data.orderType ?? cart.orderType ?? "pickup";
  if (!ALLOWED_ORDER_TYPES2.has(nextOrderType)) throw shopperError("Invalid order type", "INVALID_ORDER_TYPE");
  if (data.tipPercent != null && !ALLOWED_TIP_PERCENTS.has(data.tipPercent)) {
    throw shopperError("Invalid tip percentage", "INVALID_TIP");
  }
  const storeSettings = await getStoreDeliverySettings(context);
  assertDeliveryModeAllowed({ orderType: nextOrderType, storeSettings });
  const isUpdatingDeliveryAddress = Object.values(normalizedDelivery).some(
    (value) => value !== void 0
  );
  if (isUpdatingDeliveryAddress) {
    const delivery = {
      orderType: nextOrderType,
      deliveryAddress: normalizedDelivery.deliveryAddress ?? cart.deliveryAddress,
      deliveryCity: normalizedDelivery.deliveryCity ?? cart.deliveryCity,
      deliveryCountryCode: normalizedDelivery.deliveryCountryCode ?? cart.deliveryCountryCode,
      deliveryZip: normalizedDelivery.deliveryZip ?? cart.deliveryZip
    };
    assertDeliveryAddressComplete(delivery);
    assertDeliveryAddressEligible({
      ...delivery,
      storeSettings
    });
  }
  let scheduledFor;
  if (data.scheduledFor !== void 0 || data.orderType && data.orderType !== cart.orderType && cart.scheduledFor) {
    const requested = data.scheduledFor !== void 0 ? data.scheduledFor : cart.scheduledFor;
    if (!requested) scheduledFor = null;
    else {
      const hoursSettings = await sudo.query.StoreSettings.findOne({ where: { id: "1" }, query: "timezone hours estimatedPickup estimatedDelivery" });
      const check = checkScheduledTime(hoursSettings, nextOrderType, requested);
      if (!check.ok) {
        if (data.scheduledFor !== void 0) throw shopperError(check.message, "SCHEDULED_TIME_UNAVAILABLE");
        scheduledFor = null;
      } else scheduledFor = new Date(requested);
    }
  }
  let userId;
  if (data.userId) {
    const canAssignAnotherUser = permissions.canManageOrders({ session: context.session });
    if (!canAssignAnotherUser && data.userId !== context.session?.itemId) {
      throw new Error("Cart owner must match the authenticated customer");
    }
    const user = await sudo.query.User.findOne({ where: { id: data.userId }, query: "id" });
    if (!user) throw new Error("Customer not found");
    userId = user.id;
  }
  const updateData = {
    orderType: nextOrderType,
    email: boundedText(data.email, "Email", 320),
    customerName: boundedText(data.customerName, "Customer name", 160),
    customerPhone: boundedText(data.customerPhone, "Phone", 64),
    ...normalizedDelivery,
    tipPercent: data.tipPercent ?? void 0,
    scheduledFor,
    user: userId ? { connect: { id: userId } } : void 0
  };
  return sudo.db.Cart.updateOne({
    where: { id: cartId },
    data: updateData
  });
}
function updateActiveCartTransactional(...args) {
  return cartMutationTransaction(args[2], (tx) => updateActiveCart(args[0], args[1], tx));
}

// features/keystone/mutations/updateCartItemQuantity.ts
async function updateCartItemQuantity(root, { cartItemId, quantity: quantity2 }, context) {
  const sudoContext = context.sudo();
  const cartItem = await assertCanAccessCartItem(context, cartItemId, "write");
  const cart = await sudoContext.query.Cart.findOne({
    where: { id: cartItem.cart.id },
    query: "id order { id }"
  });
  if (cart?.order?.id) throw shopperError("Completed carts cannot be changed", "CART_COMPLETED");
  await touchMutableCart(context, cartItem.cart.id);
  await sudoContext.db.CartItem.updateOne({
    where: { id: cartItemId },
    data: { quantity: normalizeCartQuantity(quantity2) }
  });
  return await sudoContext.db.Cart.findOne({
    where: { id: cartItem.cart.id }
  });
}
function updateCartItemQuantityTransactional(...args) {
  return cartMutationTransaction(args[2], (tx) => updateCartItemQuantity(args[0], args[1], tx));
}

// features/keystone/mutations/removeCartItem.ts
async function removeCartItem(root, { cartItemId }, context) {
  const sudoContext = context.sudo();
  const cartItem = await assertCanAccessCartItem(context, cartItemId, "write");
  const cartId = cartItem.cart.id;
  const cart = await sudoContext.query.Cart.findOne({
    where: { id: cartId },
    query: "id order { id }"
  });
  if (cart?.order?.id) throw shopperError("Completed carts cannot be changed", "CART_COMPLETED");
  await touchMutableCart(context, cartId);
  await sudoContext.db.CartItem.deleteOne({
    where: { id: cartItemId }
  });
  return await sudoContext.db.Cart.findOne({
    where: { id: cartId }
  });
}
function removeCartItemTransactional(...args) {
  return cartMutationTransaction(args[2], (tx) => removeCartItem(args[0], args[1], tx));
}

// features/keystone/mutations/getCustomerOrder.ts
async function getCustomerOrder(root, { orderId, secretKey }, context) {
  const sudoContext = context.sudo();
  if (context.session?.apiKeyId) throw new Error("Customer session required");
  const sessionUserId = context.session?.itemId;
  const order = await sudoContext.query.RestaurantOrder.findOne({
    where: { id: orderId },
    query: `
      id
      orderNumber
      orderType
      orderSource
      status
      scheduledFor
      guestCount
      specialInstructions
      subtotal
      tax
      tip
      discount
      total
      customerName
      customerEmail
      customerPhone
      deliveryAddress
      deliveryAddress2
      deliveryCity
      deliveryState
      deliveryZip
      deliveryCountryCode
      secretKey
      createdAt
      updatedAt
      customer {
        id
      }
      orderItems {
        id
        thumbnail
        itemNameSnapshot
        itemThumbnailSnapshot
        menuItemIdSnapshot
        modifiersSnapshot
        quantity
        unitPrice
        totalPrice
        specialInstructions
        menuItem {
          id
          name
          price
          thumbnail
        }
        modifiers: appliedModifiers {
          id
          name
          priceAdjustment
        }
      }
      payments {
        id
        amount
        paymentMethod
        status
        createdAt
      }
    `
  });
  if (!order) {
    throw new Error("Order not found");
  }
  if (secretKey) {
    if (order.secretKey !== secretKey) {
      throw new Error("Invalid secret key");
    }
    const allocation = await getActiveCheckAllocation(context.prisma, order.id);
    return { ...order, checkAllocation: allocation ? { sourceOrderNumber: allocation.sourceOrderNumber, ordinal: allocation.ordinal, guestCount: allocation.guestCount, allocatedTotals: allocation.allocatedTotals } : null };
  }
  if (!sessionUserId) {
    throw new Error("Not authenticated");
  }
  if (order.customer?.id === sessionUserId) {
    const allocation = await getActiveCheckAllocation(context.prisma, order.id);
    return { ...order, checkAllocation: allocation ? { sourceOrderNumber: allocation.sourceOrderNumber, ordinal: allocation.ordinal, guestCount: allocation.guestCount, allocatedTotals: allocation.allocatedTotals } : null };
  }
  throw new Error("Order not found");
}

// features/keystone/mutations/getCustomerOrders.ts
async function getCustomerOrders(root, { limit = 10, offset = 0 }, context) {
  if (context.session?.apiKeyId) throw new Error("Customer session required");
  const sessionUserId = context.session?.itemId;
  if (!sessionUserId) {
    throw new Error("Not authenticated");
  }
  const sudoContext = context.sudo();
  const orders = await sudoContext.query.RestaurantOrder.findMany({
    where: {
      customer: { id: { equals: sessionUserId } }
    },
    orderBy: { createdAt: "desc" },
    take: Math.min(50, Math.max(1, Number(limit) || 10)),
    skip: Math.max(0, Number(offset) || 0),
    query: `
      id
      orderNumber
      orderType
      status
      total
      createdAt
      customerName
      orderItems {
        id
        quantity
        price
        itemNameSnapshot
        itemThumbnailSnapshot
        modifiersSnapshot
        menuItem {
          id
          name
        }
      }
    `
  });
  return orders;
}

// features/keystone/queries/activeCartPaymentProviders.ts
async function activeCartPaymentProviders(root, _args, context) {
  const providers = await context.sudo().query.PaymentProvider.findMany({
    where: {
      isInstalled: { equals: true }
    },
    query: `
      id
      name
      code
      isInstalled
    `
  });
  return providers.filter(
    (provider) => isPaymentProviderConfigured(provider.code || "")
  );
}

// features/keystone/mutations/tableManagement.ts
init_access();
init_audit();
async function moveTables(args, context) {
  if (!permissions.canManageTables({ session: context.session })) return { success: false, error: "Not authorized" };
  try {
    await serviceTransaction(context.prisma, async (tx) => {
      const order = await tx.restaurantOrder.findUnique({ where: { id: args.orderId }, include: { tables: true } });
      if (!order || !ACTIVE_SERVICE_STATUSES.includes(order.status)) throw new Error("Order is not an active check");
      const ids = [...new Set(args.tableIds)];
      if (!ids.length) throw new Error("Select at least one destination table");
      const current = order.tables.map((table) => table.id);
      if (args.fromTableId && !current.includes(args.fromTableId)) {
        if (ids.every((id) => current.includes(id))) return;
        throw new Error("Source table does not belong to this check");
      }
      const next = [.../* @__PURE__ */ new Set([...current.filter((id) => id !== args.fromTableId), ...ids])];
      await assertTablesAvailable(tx, next, order.guestCount || 1, order.id);
      await tx.restaurantOrder.update({ where: { id: order.id }, data: { tables: { set: next.map((id) => ({ id })) } } });
      await tx.table.updateMany({ where: { id: { in: next } }, data: { status: "occupied" } });
      if (args.fromTableId && !next.includes(args.fromTableId)) await releaseTableIfUnused(tx, args.fromTableId);
      await appendAuditEventWithClient(tx, context.session?.itemId, { eventType: args.fromTableId ? "service.table_transferred" : "service.tables_combined", entityType: "RestaurantOrder", entityId: order.id, before: { tableIds: current }, after: { tableIds: next } });
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function transferTable(_root, args, context) {
  if (args.fromTableId === args.toTableId) return { success: false, error: "Select a different destination table" };
  return moveTables({ orderId: args.orderId, fromTableId: args.fromTableId, tableIds: [args.toTableId] }, context);
}
async function combineTables(_root, args, context) {
  return moveTables(args, context);
}
async function deleteUnusedRestaurantTable(_root, args, context) {
  if (!permissions.canManageTables({ session: context.session })) return { success: false, error: "Not authorized" };
  try {
    await serviceTransaction(context.prisma, async (tx) => {
      const table = await tx.table.findUnique({ where: { id: args.tableId } });
      if (!table) return;
      const [orders, reservations, waitlist] = await Promise.all([
        tx.restaurantOrder.count({ where: { tables: { some: { id: args.tableId } } } }),
        tx.reservation.count({ where: { assignedTableId: args.tableId } }),
        tx.waitlistEntry.count({ where: { tableId: args.tableId } })
      ]);
      if (orders || reservations || waitlist || table.status !== "available") throw new Error("Only available tables with no service history may be deleted");
      await tx.table.delete({ where: { id: args.tableId } });
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function setRestaurantTableCapacity(_root, args, context) {
  if (!permissions.canManageTables({ session: context.session })) return { success: false, error: "Not authorized" };
  try {
    if (!Number.isSafeInteger(args.capacity) || args.capacity < 1 || args.capacity > 100) throw new Error("Table capacity must be between 1 and 100");
    await serviceTransaction(context.prisma, async (tx) => {
      const table = await tx.table.findUnique({ where: { id: args.tableId } });
      if (!table) throw new Error("Table not found");
      const reservations = await tx.reservation.findMany({ where: { assignedTableId: args.tableId, status: { in: ["pending", "confirmed", "seated"] } }, take: 1e4 });
      const waiting = await tx.waitlistEntry.findMany({ where: { tableId: args.tableId, status: "seated" }, take: 1e3 });
      if (reservations.length >= 1e4 || waiting.length >= 1e3 || [...reservations, ...waiting].some((party) => party.partySize > args.capacity)) throw new Error("Capacity cannot fall below an allocated party size");
      const orders = await tx.restaurantOrder.findMany({ where: { tables: { some: { id: args.tableId } }, status: { in: ACTIVE_SERVICE_STATUSES } }, include: { tables: true }, take: 1e3 });
      if (orders.length >= 1e3 || orders.some((order) => order.tables.reduce((sum, resource) => sum + (resource.id === args.tableId ? args.capacity : resource.capacity), 0) < Number(order.guestCount || 1))) throw new Error("Capacity cannot fall below the active check's party size");
      await tx.table.update({ where: { id: args.tableId }, data: { capacity: args.capacity } });
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/courseManagement.ts
init_access();
async function changeCourse(courseId, fire, context) {
  if (!permissions.canManageKitchen({ session: context.session }) && !permissions.canManageOrders({ session: context.session })) return { success: false, error: "Not authorized" };
  try {
    const orderId = await serviceTransaction(context.prisma, async (tx) => {
      const course = await tx.orderCourse.findUnique({ where: { id: courseId }, include: { order: true, orderItems: true } });
      if (!course?.order || ["completed", "cancelled", "dispatched", "served"].includes(course.order.status)) throw new Error("Course is not on an active check");
      if (fire && course.status === "fired" && !course.onHold) return course.orderId;
      if (!fire && course.status === "pending") return course.orderId;
      if (!fire && course.orderItems.some((item) => item.fulfilledAt || ["fulfilled", "ready"].includes(item.kitchenStatus))) throw new Error("Prepared work cannot be recalled as unprepared; use an approved correction");
      const now = /* @__PURE__ */ new Date();
      await tx.orderCourse.update({ where: { id: courseId }, data: { status: fire ? "fired" : "pending", onHold: false, fireTime: fire ? now : null } });
      await tx.orderItem.updateMany({ where: { courseId, isVoided: false }, data: {
        sentToKitchen: fire ? now : null,
        firedAt: fire ? now : null,
        kitchenStatus: fire ? "new" : "recalled",
        recalledAt: fire ? void 0 : now
      } });
      if (fire) await tx.restaurantOrder.updateMany({ where: { id: course.orderId, status: "open" }, data: { status: "sent_to_kitchen", onHold: false } });
      if (fire) await tx.restaurantOrder.updateMany({ where: { id: course.orderId, status: { not: "open" } }, data: { onHold: false } });
      await appendKitchenTicketEventWithClient(tx, context.session?.itemId, { eventType: fire ? "dispatch" : "recall", orderId: course.orderId, payload: { courseId, action: fire ? "fire" : "recall" } });
      return course.orderId;
    });
    await syncKitchenTicketsForOrder(orderId, context);
    await reconcileRestaurantOrderStatus(orderId, context);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function fireCourse(_root, args, context) {
  return changeCourse(args.courseId, true, context);
}
async function recallCourse(_root, args, context) {
  return changeCourse(args.courseId, false, context);
}

// features/keystone/mutations/kdsTickets.ts
init_access();
async function releaseScheduledOrders(_root, _args, context) {
  if (!permissions.canManageKitchen({ session: context.session })) return 0;
  const result2 = await releaseDueScheduledOrders(context.sudo());
  return result2.released;
}
async function syncKitchenTickets(_root, _args, context) {
  if (!permissions.canManageKitchen({ session: context.session })) {
    return { success: false, error: "Not authorized", created: 0, updated: 0 };
  }
  try {
    const result2 = await syncKitchenTicketsForActiveOrders(context);
    return { success: true, error: null, created: result2.created, updated: result2.updated };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error", created: 0, updated: 0 };
  }
}
async function updateKitchenTicketStatus(_root, args, context) {
  if (!permissions.canManageKitchen({ session: context.session })) {
    return { success: false, error: "Not authorized" };
  }
  try {
    const prisma = context.prisma;
    const actorId = context.session?.itemId;
    const result2 = await prisma.$transaction(async (tx) => {
      const ticket = await tx.kitchenTicket.findUnique({
        where: { id: args.ticketId },
        include: {
          order: { select: { id: true, status: true, onHold: true } },
          station: { select: { name: true } },
          orderItems: { select: { id: true } }
        }
      });
      if (!ticket) throw new Error("Ticket not found");
      if (ticket.status === args.status) return { orderId: ticket.orderId, replay: true };
      if (!ticket.order || ["completed", "cancelled", "dispatched", "served"].includes(ticket.order.status)) throw new Error("This order is no longer active in the kitchen");
      if (ticket.order.onHold) throw new Error("Release the order hold before preparing work");
      const transitions = { new: ["in_progress", "ready", "cancelled"], in_progress: ["ready", "cancelled"], ready: ["in_progress", "served", "cancelled"], served: [], cancelled: [] };
      if (!(transitions[ticket.status] || []).includes(args.status)) throw new Error("Invalid kitchen ticket transition");
      if (args.status === "served" && isExpediterStation(ticket.station?.name) && ticket.orderId) {
        const siblings = await tx.kitchenTicket.findMany({
          where: { orderId: ticket.orderId, status: { in: ["new", "in_progress"] }, id: { not: ticket.id } },
          include: { station: { select: { name: true } } }
        });
        const blockingPrep = siblings.filter((candidate) => !isExpediterStation(candidate.station?.name));
        if (blockingPrep.length) {
          const stations = blockingPrep.map((candidate) => candidate.station?.name).filter(Boolean).join(", ");
          throw new Error(stations ? `Prep stations still working: ${stations}` : "Prep tickets must be completed before expediter can bump served");
        }
      }
      const now = /* @__PURE__ */ new Date();
      const nowIso = now.toISOString();
      const terminalItems = (ticket.items || []).map(
        (item) => args.status === "served" && item.status !== "cancelled" ? { ...item, status: "fulfilled", fulfilledAt: item.fulfilledAt || nowIso } : args.status === "cancelled" ? { ...item, status: "cancelled" } : item
      );
      await tx.kitchenTicket.update({
        where: { id: ticket.id },
        data: {
          status: args.status,
          items: ["served", "cancelled"].includes(args.status) ? terminalItems : void 0,
          completedAt: args.status === "ready" ? now : args.status === "in_progress" ? null : void 0,
          servedAt: args.status === "served" ? now : void 0,
          recalledAt: args.status === "in_progress" && ticket.status === "ready" ? now : void 0
        }
      });
      const itemState = args.status === "served" ? "fulfilled" : args.status === "ready" ? "ready" : args.status === "cancelled" ? "voided" : args.status;
      await tx.orderItem.updateMany({
        where: {
          id: { in: ticket.orderItems.map((item) => item.id) },
          isVoided: false,
          ...!["served", "cancelled"].includes(args.status) ? { fulfilledAt: null } : {}
        },
        data: {
          kitchenStatus: itemState,
          kitchenStartedAt: args.status === "in_progress" ? now : void 0,
          kitchenReadyAt: args.status === "ready" ? now : void 0,
          fulfilledAt: args.status === "served" ? now : void 0,
          recalledAt: args.status === "in_progress" && ticket.status === "ready" ? now : void 0
        }
      });
      await appendKitchenTicketEventWithClient(tx, actorId, {
        eventType: args.status === "cancelled" ? "cancel" : args.status === "in_progress" && ticket.status === "ready" ? "recall" : "status",
        ticketId: ticket.id,
        orderId: ticket.orderId,
        payload: { from: ticket.status, to: args.status, orderItemIds: ticket.orderItems.map((item) => item.id) }
      });
      return { orderId: ticket.orderId, replay: false };
    }, { isolationLevel: "Serializable" });
    if (result2.orderId) await reconcileRestaurantOrderStatus(result2.orderId, context);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function fulfillKitchenTicketItem(_root, args, context) {
  if (!permissions.canManageKitchen({ session: context.session })) {
    return { success: false, error: "Not authorized" };
  }
  try {
    const prisma = context.prisma;
    const actorId = context.session?.itemId;
    const result2 = await prisma.$transaction(async (tx) => {
      const ticket = await tx.kitchenTicket.findUnique({
        where: { id: args.ticketId },
        include: { orderItems: { select: { id: true, isVoided: true } }, order: { select: { status: true, onHold: true } } }
      });
      if (!ticket) throw new Error("Ticket not found");
      if (!ticket.order || ["completed", "cancelled", "dispatched", "served"].includes(ticket.order.status) || ["served", "cancelled"].includes(ticket.status)) throw new Error("Terminal kitchen work cannot be changed");
      if (ticket.order.onHold) throw new Error("Release the order hold before preparing work");
      const currentItems = ticket.items || [];
      const selectedItem = currentItems.find((item) => item.id === args.itemId);
      const normalizedItem = ticket.orderItems.find((item) => item.id === args.itemId);
      if (!selectedItem || !normalizedItem) throw new Error("Ticket item not found");
      if (selectedItem.status === "cancelled" || normalizedItem.isVoided) throw new Error("Cancelled kitchen items cannot be fulfilled");
      const now = /* @__PURE__ */ new Date();
      const nowIso = now.toISOString();
      const items = currentItems.map(
        (item) => item.id === args.itemId ? { ...item, status: args.fulfilled ? "fulfilled" : "in_progress", fulfilledAt: args.fulfilled ? nowIso : null } : item
      );
      const activeItems = items.filter((item) => item.status !== "cancelled");
      const allFulfilled = activeItems.length > 0 && activeItems.every((item) => item.status === "fulfilled");
      await tx.kitchenTicket.update({
        where: { id: ticket.id },
        data: { items, status: allFulfilled ? "ready" : "in_progress", completedAt: allFulfilled ? now : null }
      });
      if (normalizedItem) {
        await tx.orderItem.update({
          where: { id: normalizedItem.id },
          data: {
            kitchenStatus: args.fulfilled ? "fulfilled" : "in_progress",
            fulfilledAt: args.fulfilled ? now : null,
            kitchenStartedAt: args.fulfilled ? void 0 : now
          }
        });
      }
      await appendKitchenTicketEventWithClient(tx, actorId, {
        eventType: "item_status",
        ticketId: ticket.id,
        orderId: ticket.orderId,
        orderItemId: args.itemId,
        payload: { fulfilled: args.fulfilled, at: nowIso }
      });
      return { orderId: ticket.orderId };
    }, { isolationLevel: "Serializable" });
    if (result2.orderId) await reconcileRestaurantOrderStatus(result2.orderId, context);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/handlePaymentProviderWebhook.ts
var import_crypto6 = __toESM(require("crypto"));
init_paymentState();
var REFUND_EVENTS = ["charge.refunded", "refund.created", "refund.updated", "refund.failed", "PAYMENT.CAPTURE.REFUNDED"];
function normalizeHeaders(headers) {
  const normalized = {};
  for (const [key, value] of Object.entries(headers || {})) {
    normalized[String(key).toLowerCase()] = Array.isArray(value) ? String(value[0] || "") : String(value ?? "");
  }
  return normalized;
}
async function markWebhookFailedUnlessTerminal(context, inboxId, error) {
  await context.prisma.paymentWebhookEvent.updateMany({
    where: { id: inboxId, status: { notIn: ["processed", "ignored"] } },
    data: { status: "failed", attempts: { increment: 1 }, error }
  });
}
function getCandidateProviderPaymentIds(type, resource) {
  const ids = /* @__PURE__ */ new Set();
  const add = (value) => {
    if (typeof value === "string" && value.trim()) ids.add(value.trim());
  };
  add(resource?.id);
  add(resource?.payment_intent);
  add(resource?.charge);
  add(resource?.supplementary_data?.related_ids?.order_id);
  add(resource?.supplementary_data?.related_ids?.capture_id);
  for (const link of resource?.links || []) {
    if (link.rel === "up" && typeof link.href === "string") {
      const capture = link.href.match(/\/v2\/payments\/captures\/([^/?#]+)/);
      if (capture) add(capture[1]);
    }
  }
  if (type.startsWith("PAYMENT.CAPTURE.")) {
    add(resource?.supplementary_data?.related_ids?.order_id);
    add(resource?.id);
  }
  return Array.from(ids);
}
async function findPaymentByProviderIds(providerPaymentIds, providerId, context) {
  const sudo = context.sudo();
  const matches = /* @__PURE__ */ new Map();
  const addMatches = (payments) => {
    for (const payment of payments) if (payment?.id) matches.set(payment.id, payment);
    if (matches.size > 1) throw new Error("Provider payment reference matches multiple local payments; manual reconciliation required");
  };
  for (const providerPaymentId of providerPaymentIds) {
    const payments = await sudo.query.Payment.findMany({
      where: { providerPaymentId: { equals: providerPaymentId }, paymentProvider: { id: { equals: providerId } } },
      query: "id status data order { id status orderSource }",
      take: 2
    });
    addMatches(payments);
  }
  const legacyMatches = await context.prisma.payment.findMany({
    where: { paymentProviderId: providerId, OR: providerPaymentIds.flatMap((id) => [{ data: { path: ["captureId"], equals: id } }, { data: { path: ["chargeId"], equals: id } }]) },
    include: { order: true },
    take: 2
  });
  addMatches(legacyMatches);
  return matches.values().next().value || null;
}
async function handlePaymentProviderWebhook(_root, {
  providerCode,
  event,
  headers,
  rawBody
}, context, offlineAdapters) {
  const readProviderStatus = offlineAdapters?.getPaymentStatus || getPaymentStatus;
  if (!providerCode || !/^[a-z0-9_-]+$/i.test(providerCode)) throw new Error("Invalid provider code");
  if (!event || typeof event !== "object") throw new Error("Webhook event payload is required");
  const normalizedHeaders = normalizeHeaders(headers);
  const providers = await context.sudo().query.PaymentProvider.findMany({
    where: { code: { equals: providerCode } },
    query: "id code isInstalled createPaymentFunction capturePaymentFunction refundPaymentFunction getPaymentStatusFunction generatePaymentLinkFunction handleWebhookFunction credentials metadata",
    take: 1
  });
  const provider = providers[0];
  if (!provider?.isInstalled) throw new Error(`Payment provider ${providerCode} not found or not installed`);
  if (!provider.handleWebhookFunction || provider.handleWebhookFunction === "manual") {
    throw new Error(`Provider ${providerCode} does not support authenticated webhook handling`);
  }
  const parsed = await handleWebhook({
    provider,
    event,
    headers: normalizedHeaders,
    rawBody: rawBody || void 0
  });
  if (!parsed?.isValid || !parsed?.type) throw new Error("Webhook verification failed");
  const type = String(parsed.type);
  const resource = parsed.resource || {};
  const providerEventId = String(parsed.event?.id || event?.id || "");
  const eventKey = `${providerCode}:${providerEventId || import_crypto6.default.createHash("sha256").update(rawBody || JSON.stringify(event)).digest("hex")}`;
  const existing = await context.sudo().query.PaymentWebhookEvent.findMany({
    where: { eventKey: { equals: eventKey } },
    query: "id status",
    take: 1
  });
  if (existing[0]?.status === "ignored" && webhookPaymentStatus(type) === null && !["charge.refunded", "refund.created", "refund.updated", "refund.failed", "PAYMENT.CAPTURE.REFUNDED"].includes(type)) {
    return { success: true, error: null };
  }
  let inbox = existing[0];
  if (!inbox) {
    inbox = await context.sudo().query.PaymentWebhookEvent.createOne({
      data: {
        eventKey,
        providerCode,
        providerEventId,
        eventType: type,
        status: "received",
        payload: event,
        rawBody: rawBody || JSON.stringify(event),
        attempts: 0
      },
      query: "id status"
    });
  }
  if (webhookPaymentStatus(type) === "succeeded" && resource?.metadata?.purpose === "gift_card") {
    const paymentIntentId = resource.object === "charge" ? resource.payment_intent : resource.id;
    try {
      await (offlineAdapters?.issuePaidGiftCard || issuePaidGiftCard)(paymentIntentId, context);
    } catch (error) {
      await markWebhookFailedUnlessTerminal(context, inbox.id, error instanceof Error ? error.message : "Gift card could not be issued");
      throw error;
    }
    await context.prisma.paymentWebhookEvent.update({ where: { id: inbox.id }, data: { status: "processed", attempts: { increment: 1 }, processedAt: /* @__PURE__ */ new Date(), error: "" } });
    return { success: true, error: null };
  }
  const candidateIds = getCandidateProviderPaymentIds(type, resource);
  let payment = null;
  try {
    payment = candidateIds.length ? await findPaymentByProviderIds(candidateIds, provider.id, context) : null;
    if (!payment && candidateIds.length && webhookPaymentStatus(type) === "succeeded") {
      const checkout = await context.prisma.paymentSession.findFirst({
        where: { paymentProviderId: provider.id, OR: candidateIds.flatMap((id) => [{ data: { path: ["paymentIntentId"], equals: id } }, { data: { path: ["orderId"], equals: id } }]) },
        include: { paymentCollection: { include: { cart: true } } }
      });
      const cartId = checkout?.paymentCollection?.cart?.id;
      const reference = checkout?.data?.paymentIntentId || checkout?.data?.orderId;
      if (cartId && checkout.data?.checkoutQuote && reference) {
        await completeVerifiedCheckout(context, { cartId, paymentSessionId: checkout.id, providerId: provider.id, providerPaymentId: reference });
        payment = await findPaymentByProviderIds(candidateIds, provider.id, context);
      }
    }
  } catch (error) {
    await markWebhookFailedUnlessTerminal(
      context,
      inbox.id,
      error instanceof Error ? error.message : "Provider payment correlation failed"
    );
    throw error;
  }
  if (!payment && webhookPaymentStatus(type) !== "succeeded" && !REFUND_EVENTS.includes(type)) {
    await context.prisma.paymentWebhookEvent.update({ where: { id: inbox.id }, data: { status: "ignored", attempts: { increment: 1 }, processedAt: /* @__PURE__ */ new Date(), error: "" } });
    return { success: true, error: null };
  }
  if (!payment) {
    await markWebhookFailedUnlessTerminal(context, inbox.id, "Awaiting payment correlation; retry this verified event");
    throw new Error("Payment correlation pending; retry webhook");
  }
  try {
    const refundEvent = ["charge.refunded", "refund.created", "refund.updated", "refund.failed", "PAYMENT.CAPTURE.REFUNDED"].includes(type);
    let refundResources = [];
    if (refundEvent) {
      if (type === "charge.refunded") {
        refundResources = resource.refunds?.data || [];
        if (resource.refunds?.has_more || !refundResources.length) {
          const providerId = resource.payment_intent;
          if (!providerId) throw new Error("Refund event lacks an intent for complete provider reconciliation");
          const observed = await readProviderStatus({ provider, paymentId: providerId });
          if (!observed.refundsComplete) throw new Error("Provider refund list is incomplete; reconcile before acknowledging this event");
          refundResources = observed.refunds || [];
        }
        if (!refundResources.length) throw new Error("Refund event has no complete refund records");
      } else refundResources = [resource];
    }
    const prisma = context.prisma;
    await prisma.$transaction(async (tx) => {
      const currentInbox = await tx.paymentWebhookEvent.findUnique({ where: { eventKey } });
      if (currentInbox?.status === "processed") return;
      if (refundEvent) for (const resource2 of refundResources) await recordVerifiedProviderRefund(tx, { paymentId: payment.id, providerId: provider.id, providerCode, refund: providerRefundObservation(resource2) });
      const currentPayment = await tx.payment.findUnique({ where: { id: payment.id } });
      const observation = webhookPaymentStatus(type);
      if (observation === "succeeded") {
        const received = providerRefundObservation({ ...resource, status: "succeeded", amount: typeof resource.amount === "object" ? resource.amount : resource.amount_received ?? resource.amount_captured ?? resource.amount });
        if (received.amount !== currentPayment.amount || received.currencyCode !== (currentPayment.currencyCode || "USD").toUpperCase()) throw new Error("Provider capture amount/currency differs from the reserved tender; reconciliation required");
      }
      const status = observation ? nextPaymentStatus(currentPayment.status, observation) : null;
      if (status) {
        const updatedPayment = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status,
            processedAt: firstSettlementTime(currentPayment.processedAt, status),
            errorMessage: status === "failed" ? resource.last_payment_error?.message || resource.status_details?.reason || "Payment failed" : "",
            data: {
              ...currentPayment.data || {},
              webhookType: type,
              webhookEventId: providerEventId,
              webhookResourceId: resource.id || null,
              chargeId: resource.latest_charge || currentPayment.data?.chargeId || null,
              captureId: resource.supplementary_data?.related_ids?.capture_id || (type === "PAYMENT.CAPTURE.COMPLETED" ? resource.id : null) || currentPayment.data?.captureId || null
            }
          }
        });
        if (status === "succeeded" && payment.order?.id) {
          const order = await tx.restaurantOrder.findUnique({ where: { id: payment.order.id } });
          const tenders = await tx.payment.findMany({ where: { orderId: order.id, status: { in: ["succeeded", "partially_refunded", "refunded"] } } });
          const paid = tenders.reduce((sum, tender) => sum + Math.max(0, Number(tender.amount || 0) - Number(tender.refundedAmount || 0)), 0);
          await writeSaleEvidence(tx, null, { payment: updatedPayment, order, remainingBalance: Math.max(0, Number(order.total || 0) - paid) });
        }
        if (status === "succeeded" && payment.order?.id && payment.order.orderSource === "online" && payment.order.status === "open") {
          await tx.restaurantOrder.updateMany({ where: { id: payment.order.id, status: "open" }, data: { status: "sent_to_kitchen" } });
        }
      }
      await tx.paymentWebhookEvent.update({
        where: { id: inbox.id },
        data: {
          paymentId: payment.id,
          status: status || refundEvent ? "processed" : "ignored",
          attempts: Number(currentInbox?.attempts || 0) + 1,
          processedAt: /* @__PURE__ */ new Date(),
          error: ""
        }
      });
    }, { isolationLevel: "Serializable" });
    if (webhookPaymentStatus(type) === "succeeded" && payment.order?.id && payment.order.orderSource === "pos") {
      await finalizePaidOrder(payment.order.id, context);
    }
    if (webhookPaymentStatus(type) === "succeeded" && payment.order?.id && payment.order.orderSource === "online") await syncKitchenTicketsForOrder(payment.order.id, context);
    return { success: true, error: null };
  } catch (error) {
    await markWebhookFailedUnlessTerminal(
      context,
      inbox.id,
      error instanceof Error ? error.message : "Unknown webhook processing error"
    );
    throw error;
  }
}

// features/keystone/mutations/retryVerifiedRefundWebhook.ts
init_access();
init_audit();

// features/lib/verified-refund-webhook.ts
var REFUND_CORRELATION_PENDING_ERROR = "Awaiting payment correlation; retry this verified event";
var VERIFIED_STRIPE_REFUND_EVENT_TYPES = [
  "charge.refunded",
  "refund.created",
  "refund.updated",
  "refund.failed"
];

// features/keystone/mutations/retryVerifiedRefundWebhook.ts
var SAFE_STRIPE_REFUND_EVENTS = new Set(VERIFIED_STRIPE_REFUND_EVENT_TYPES);
var MAX_REFUNDS_PER_EVENT = 100;
async function retryVerifiedRefundWebhook(_root, { eventId }, context) {
  if (!isSignedIn({ session: context.session }) || !permissions.canManagePayments({ session: context.session })) {
    throw new Error("Not authorized to retry a provider refund event");
  }
  if (typeof eventId !== "string" || !eventId.trim()) throw new Error("A webhook event id is required");
  const providers = await context.sudo().query.PaymentProvider.findMany({
    where: { code: { equals: "pp_stripe_stripe" } },
    query: "id code isInstalled handleWebhookFunction",
    take: 1
  });
  const provider = providers[0];
  if (!provider?.isInstalled || provider.code !== "pp_stripe_stripe" || provider.handleWebhookFunction !== "stripe") {
    throw new Error("Local refund-event recovery is unavailable for this provider configuration");
  }
  for (let attempt = 0; ; attempt++) {
    try {
      return await context.transaction(async (transactionContext) => {
        const tx = transactionContext.prisma;
        const inbox = await tx.paymentWebhookEvent.findUnique({ where: { id: eventId } });
        if (!inbox) throw new Error("Verified refund event was not found");
        if (inbox.status === "processed") {
          return { success: true, status: "processed", refundCount: 0, alreadyProcessed: true };
        }
        if (inbox.status !== "failed" || inbox.error !== REFUND_CORRELATION_PENDING_ERROR) {
          throw new Error("Only failed refund events awaiting payment correlation can be replayed");
        }
        if (inbox.providerCode !== provider.code || !SAFE_STRIPE_REFUND_EVENTS.has(inbox.eventType || "")) {
          throw new Error("This verified event is outside the local refund-recovery boundary");
        }
        const event = inbox.payload;
        if (!event || event.type !== inbox.eventType || !event.data?.object || typeof event.data.object !== "object") {
          throw new Error("Stored refund event payload is incomplete");
        }
        const resource = event.data.object;
        const paymentIntentId = resource.payment_intent;
        if (typeof paymentIntentId !== "string" || !paymentIntentId.trim()) {
          throw new Error("Refund event lacks a payment-intent correlation; manual provider reconciliation is required");
        }
        let resources;
        if (inbox.eventType === "charge.refunded") {
          const refundList = resource.refunds;
          if (refundList?.has_more !== false || !Array.isArray(refundList.data) || refundList.data.length === 0) {
            throw new Error("Refund event does not contain a complete refund list; provider reconciliation is required");
          }
          resources = refundList.data;
        } else {
          resources = [resource];
        }
        if (resources.length > MAX_REFUNDS_PER_EVENT) throw new Error("Refund event exceeds the local recovery limit");
        if (resources.some((refund) => refund.payment_intent && refund.payment_intent !== paymentIntentId)) {
          throw new Error("Refund resource does not match the event payment intent");
        }
        const observations = resources.map(providerRefundObservation);
        const payments = await tx.payment.findMany({
          where: { paymentProviderId: provider.id, providerPaymentId: paymentIntentId },
          include: { order: true },
          take: 2
        });
        if (payments.length !== 1 || !payments[0]?.order) {
          throw new Error(payments.length > 1 ? "Refund event matches multiple payments; retain it for manual review" : "Payment correlation pending; retain this event for manual review");
        }
        const payment = payments[0];
        if (payment.data?.purpose || payment.order.orderSource === "gift_card" || payment.paymentMethod === "gift_card") {
          throw new Error("Stored-value refund events require their dedicated provider-reconciliation workflow");
        }
        for (const refund of observations) {
          await recordVerifiedProviderRefund(tx, {
            paymentId: payment.id,
            providerId: provider.id,
            providerCode: provider.code,
            refund,
            actorId: context.session.itemId
          });
        }
        await appendAuditEventWithClient(tx, context.session.itemId, {
          eventKey: `payment-webhook-refund-replay:${inbox.id}`,
          eventType: "payment.webhook_refund_replayed",
          entityType: "PaymentWebhookEvent",
          entityId: inbox.id,
          after: { paymentId: payment.id, refundIds: observations.map((refund) => refund.id) },
          metadata: { providerCode: provider.code, providerEventId: inbox.providerEventId, eventType: inbox.eventType }
        });
        await tx.paymentWebhookEvent.update({
          where: { id: inbox.id },
          data: {
            paymentId: payment.id,
            status: "processed",
            attempts: Number(inbox.attempts || 0) + 1,
            processedAt: /* @__PURE__ */ new Date(),
            error: ""
          }
        });
        return { success: true, status: "processed", refundCount: observations.length, alreadyProcessed: false };
      }, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt < 2 && ["P2034", "P2002"].includes(error?.code)) continue;
      throw error;
    }
  }
}

// features/keystone/mutations/createPOSOrder.ts
var import_node_crypto14 = __toESM(require("node:crypto"));
init_audit();
init_access();
function getCourseType(courseNumber) {
  if (courseNumber === 1) return "appetizers";
  if (courseNumber === 2) return "mains";
  if (courseNumber === 3) return "desserts";
  return "mains";
}
async function createPOSOrder(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) {
    throw new Error("Not authorized to create POS orders");
  }
  if (!args.idempotencyKey || args.idempotencyKey.length > 200) throw new Error("A stable request key is required");
  const requestKey3 = `pos:${context.session?.itemId}:${args.idempotencyKey}`;
  const fingerprint2 = import_node_crypto14.default.createHash("sha256").update(JSON.stringify(args)).digest("hex");
  const existingAttempt = await context.prisma.auditEvent.findUnique({ where: { eventKey: requestKey3 } });
  if (existingAttempt) {
    if (existingAttempt.metadata?.fingerprint !== fingerprint2) throw new Error("Request key was already used for different order contents");
    await syncKitchenTicketsForOrder(existingAttempt.entityId, context);
    return context.prisma.restaurantOrder.findUnique({ where: { id: existingAttempt.entityId } });
  }
  if (!["dine_in", "takeout"].includes(args.orderType)) throw new Error("Invalid POS service type");
  const orderType = args.orderType || "dine_in";
  const items = (args.items || []).filter((item) => item?.menuItemId && Number(item.quantity) > 0);
  const tableIds = Array.from(new Set(args.tableIds || []));
  if (!items.length) throw new Error("Order must include at least one item");
  if (orderType === "dine_in" && !tableIds.length) {
    throw new Error("Dine-in orders require at least one table");
  }
  const sudo = context.sudo();
  let schedule = null;
  if (args.scheduledFor) {
    if (orderType !== "takeout") throw new Error("Only takeout orders can be scheduled for later");
    const hoursSettings = await sudo.query.StoreSettings.findOne({ where: { id: "1" }, query: "timezone hours estimatedPickup estimatedDelivery" });
    const check = checkScheduledTime(hoursSettings, "pickup", args.scheduledFor);
    if (!check.ok) throw new Error(check.message);
    schedule = { scheduledFor: new Date(args.scheduledFor), fireAt: check.fireAt };
  }
  const [storeSettings, validatedItems, tables] = await Promise.all([
    sudo.query.StoreSettings.findOne({ where: { id: "1" }, query: "currencyCode taxRate" }),
    Promise.all(
      items.map(async (item) => ({
        ...await validateCartItemInput(context, {
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          modifierIds: item.modifierIds || [],
          specialInstructions: item.specialInstructions
        }, schedule ? { at: schedule.scheduledFor, orderType: "pickup" } : {}),
        courseNumber: Math.max(1, Math.floor(Number(item.courseNumber || 1)))
      }))
    ),
    tableIds.length ? sudo.query.Table.findMany({ where: { id: { in: tableIds } }, query: "id status" }) : Promise.resolve([])
  ]);
  if (tables.length !== tableIds.length) throw new Error("One or more tables were not found");
  const subtotal = validatedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const currencyCode2 = storeSettings?.currencyCode || "USD";
  const { tax, total } = calculateRestaurantTotals({
    subtotal,
    orderType,
    taxRate: storeSettings?.taxRate,
    currencyCode: currencyCode2
  });
  const order = await serviceTransaction(context.prisma, async (tx) => {
    const prior = await tx.auditEvent.findUnique({ where: { eventKey: requestKey3 } });
    if (prior) {
      if (prior.metadata?.fingerprint !== fingerprint2) throw new Error("Request key was already used for different order contents");
      return tx.restaurantOrder.findUnique({ where: { id: prior.entityId } });
    }
    await assertTablesAvailable(tx, tableIds, Math.max(1, args.guestCount || 1), void 0, true);
    const order2 = await tx.restaurantOrder.create({ data: {
      orderNumber: `POS-${import_node_crypto14.default.createHash("sha256").update(requestKey3).digest("hex").slice(0, 24)}`,
      orderType,
      orderSource: "pos",
      status: "sent_to_kitchen",
      guestCount: Math.max(1, args.guestCount || 1),
      subtotal,
      tax,
      total,
      isUrgent: Boolean(args.isUrgent),
      specialInstructions: args.specialInstructions || "",
      currencyCode: currencyCode2,
      customerName: (args.customerName || "").trim().slice(0, 160),
      customerPhone: (args.customerPhone || "").trim().slice(0, 64),
      ...schedule ? { scheduledFor: schedule.scheduledFor, fireAt: schedule.fireAt, onHold: true, holdReason: SCHEDULED_HOLD_REASON } : {},
      tables: { connect: tableIds.map((id) => ({ id })) },
      serverId: context.session?.itemId,
      createdById: context.session?.itemId
    } });
    await freezeOrderPricingPolicy(tx, order2.id, storeSettings, context.session?.itemId);
    const courseMap = /* @__PURE__ */ new Map();
    const now = /* @__PURE__ */ new Date();
    for (const item of validatedItems) {
      if (!courseMap.has(item.courseNumber)) {
        const course = await tx.orderCourse.create({ data: {
          orderId: order2.id,
          courseNumber: item.courseNumber,
          courseType: getCourseType(item.courseNumber),
          status: "fired",
          fireTime: now
        } });
        courseMap.set(item.courseNumber, course.id);
      }
      await tx.orderItem.create({ data: {
        orderId: order2.id,
        originalOrderIdSnapshot: order2.id,
        courseId: courseMap.get(item.courseNumber),
        menuItemId: item.menuItem.id,
        appliedModifiers: { connect: item.modifiers.map((modifier) => ({ id: modifier.id })) },
        quantity: item.quantity,
        price: item.unitPrice,
        itemNameSnapshot: item.menuItem.name,
        itemThumbnailSnapshot: item.menuItem.thumbnail || "",
        kitchenStationSnapshot: item.menuItem.kitchenStation || "expo",
        menuItemIdSnapshot: item.menuItem.id,
        modifiersSnapshot: item.modifiers,
        specialInstructions: item.specialInstructions,
        courseNumber: item.courseNumber,
        sentToKitchen: now,
        firedAt: now
      } });
    }
    await tx.table.updateMany({ where: { id: { in: tableIds } }, data: { status: "occupied" } });
    await appendAuditEventWithClient(tx, context.session?.itemId, {
      eventKey: requestKey3,
      eventType: "pos.order_created",
      entityType: "RestaurantOrder",
      entityId: order2.id,
      metadata: { fingerprint: fingerprint2 }
    });
    return order2;
  });
  await syncKitchenTicketsForOrder(order.id, context);
  return order;
}

// features/keystone/mutations/addServiceFloorItem.ts
var import_node_crypto15 = __toESM(require("node:crypto"));
init_access();

// features/keystone/utils/serviceOrderTotals.ts
async function recalculateServiceOrder(tx, orderId, settings) {
  const order = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { orderItems: true } });
  if (!order) throw new Error("Order not found");
  const policy = await getOrderPricingPolicy(tx, orderId, settings);
  const subtotal = getOrderItemsSubtotal(order.orderItems);
  const { tax } = calculateRestaurantTotals({ subtotal, orderType: order.orderType || "dine_in", taxRate: policy.taxRate, currencyCode: order.currencyCode });
  return tx.restaurantOrder.update({ where: { id: orderId }, data: {
    subtotal,
    tax,
    total: Math.max(0, subtotal + tax + recordedDeliveryCharge(order) + Number(order.tip || 0) - Number(order.discount || 0))
  } });
}

// features/keystone/mutations/addServiceFloorItem.ts
init_audit();
async function addServiceFloorItem(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) throw new Error("Not authorized to manage service-floor checks");
  if (!args.tableId || !args.menuItemId) throw new Error("Table and menu item are required");
  if (!args.idempotencyKey || args.idempotencyKey.length > 200) throw new Error("A stable request key is required");
  const key = `service-add:${context.session?.itemId}:${args.idempotencyKey}`;
  const fingerprint2 = import_node_crypto15.default.createHash("sha256").update(JSON.stringify(args)).digest("hex");
  const existingAttempt = await context.prisma.auditEvent.findUnique({ where: { eventKey: key } });
  if (existingAttempt) {
    if (existingAttempt.metadata?.fingerprint !== fingerprint2) throw new Error("Request key was already used for different item contents");
    return context.prisma.restaurantOrder.findUnique({ where: { id: existingAttempt.entityId } });
  }
  const settings = await getStoreDeliverySettings(context);
  const item = await validateCartItemInput(context, args);
  const courseNumber = Math.max(1, Math.floor(Number(args.courseNumber || 1)));
  return serviceTransaction(context.prisma, async (tx) => {
    const prior = await tx.auditEvent.findUnique({ where: { eventKey: key } });
    if (prior) {
      if (prior.metadata?.fingerprint !== fingerprint2) throw new Error("Request key was already used for different item contents");
      return tx.restaurantOrder.findUnique({ where: { id: prior.entityId } });
    }
    let order = args.orderId ? await tx.restaurantOrder.findUnique({ where: { id: args.orderId }, include: { payments: true, tables: true } }) : null;
    if (args.orderId) {
      assertMutableServiceOrder(order);
      if (!order.tables.some((table) => table.id === args.tableId)) throw new Error("This check does not belong to the selected table");
    } else {
      await assertTablesAvailable(tx, [args.tableId], 1, void 0, true);
      order = await tx.restaurantOrder.create({ data: {
        orderNumber: `DIN-${import_node_crypto15.default.createHash("sha256").update(key).digest("hex").slice(0, 24)}`,
        orderType: "dine_in",
        orderSource: "pos",
        status: "open",
        guestCount: 1,
        subtotal: 0,
        tax: 0,
        total: 0,
        currencyCode: settings?.currencyCode || "USD",
        tables: { connect: [{ id: args.tableId }] },
        serverId: context.session?.itemId,
        createdById: context.session?.itemId
      } });
      await tx.table.update({ where: { id: args.tableId }, data: { status: "occupied" } });
    }
    let course = await tx.orderCourse.findFirst({ where: { orderId: order.id, courseNumber } });
    if (course && course.status !== "pending") throw new Error("Add new work to a pending course; dispatched courses cannot be silently changed");
    if (!course) course = await tx.orderCourse.create({ data: { orderId: order.id, courseNumber, courseType: courseNumber === 1 ? "appetizers" : courseNumber === 3 ? "desserts" : "mains", status: "pending" } });
    await tx.orderItem.create({ data: {
      orderId: order.id,
      originalOrderIdSnapshot: order.id,
      courseId: course.id,
      menuItemId: item.menuItem.id,
      appliedModifiers: { connect: item.modifiers.map((modifier) => ({ id: modifier.id })) },
      quantity: item.quantity,
      price: item.unitPrice,
      itemNameSnapshot: item.menuItem.name,
      itemThumbnailSnapshot: item.menuItem.thumbnail || "",
      kitchenStationSnapshot: item.menuItem.kitchenStation || "expo",
      menuItemIdSnapshot: item.menuItem.id,
      modifiersSnapshot: item.modifiers,
      courseNumber,
      seatNumber: args.seatNumber ?? null,
      specialInstructions: item.specialInstructions
    } });
    const updated = await recalculateServiceOrder(tx, order.id, settings);
    await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: key, eventType: "service.item_added", entityType: "RestaurantOrder", entityId: order.id, metadata: { fingerprint: fingerprint2 } });
    return updated;
  });
}

// features/keystone/mutations/updateServiceFloorItem.ts
init_access();
async function updateServiceFloorItem(_root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) throw new Error("Not authorized to manage service-floor checks");
  if (!args.orderItemId) throw new Error("Order item is required");
  if (args.voidReason?.trim()) {
    const result2 = await voidOrderItem(null, {
      orderItemId: args.orderItemId,
      reason: args.voidReason.trim(),
      managerApprovalId: args.managerApprovalId,
      idempotencyKey: `service-floor-void:${args.orderItemId}:${args.voidReason.trim()}:${args.managerApprovalId || "missing"}`
    }, context);
    if (!result2.success) throw new Error(result2.error || "Unable to void item");
    const item = await context.sudo().query.OrderItem.findOne({ where: { id: args.orderItemId }, query: "order { id orderNumber status subtotal tax total }" });
    return item.order;
  }
  const settings = await getStoreDeliverySettings(context);
  return serviceTransaction(context.prisma, async (tx) => {
    const item = await tx.orderItem.findUnique({ where: { id: args.orderItemId }, include: { order: { include: { payments: true } }, course: true } });
    if (!item?.order) throw new Error("Order item not found");
    assertMutableServiceOrder(item.order);
    if (item.isVoided || Number(item.adjustmentTotal || 0) > 0) throw new Error("Corrected lines are immutable; add a new line or use an approved correction");
    if (item.sentToKitchen || item.course && item.course.status !== "pending") throw new Error("Recall the course before editing dispatched work");
    const quantity2 = Number(args.quantity ?? item.quantity);
    if (!Number.isSafeInteger(quantity2) || quantity2 < 1) throw new Error("Quantity must be a positive integer");
    const courseNumber = Math.max(1, Math.floor(Number(args.courseNumber ?? item.courseNumber ?? 1)));
    let course = await tx.orderCourse.findFirst({ where: { orderId: item.orderId, courseNumber } });
    if (course && course.status !== "pending") throw new Error("Target course has already been dispatched");
    if (!course) course = await tx.orderCourse.create({ data: { orderId: item.orderId, courseNumber, courseType: courseNumber === 1 ? "appetizers" : courseNumber === 3 ? "desserts" : "mains", status: "pending" } });
    await tx.orderItem.update({ where: { id: item.id }, data: {
      quantity: quantity2,
      courseNumber,
      courseId: course.id,
      seatNumber: args.seatNumber ?? void 0,
      specialInstructions: args.specialInstructions ?? void 0
    } });
    return recalculateServiceOrder(tx, item.orderId, settings);
  });
}

// features/keystone/mutations/serviceFloorTable.ts
init_access();

// features/keystone/mutations/transitionRestaurantOrder.ts
init_access();
init_audit();
async function transitionRestaurantOrder(_root, { orderId, status, reason }, context) {
  if (!permissions.canManageOrders({ session: context.session })) throw new Error("Not authorized to transition orders");
  const updated = await serviceTransaction(context.prisma, async (tx) => {
    const order = await tx.restaurantOrder.findUnique({ where: { id: orderId }, include: { payments: true, orderItems: { select: { id: true, isVoided: true } }, courses: { where: { orderItems: { some: { isVoided: false } } } } } });
    if (!order) throw new Error("Order not found");
    const tickets = await tx.kitchenTicket.findMany({ where: { orderId }, include: { orderItems: { select: { id: true } } } });
    assertServiceTransition(order, status, tickets);
    if (order.orderType === "delivery" && (["dispatched", "served"].includes(status) || order.status === "dispatched") && (!reason?.trim() || reason.trim().length < 3)) throw new Error("Record the courier handoff or delivery confirmation reference");
    if (order.status === status) return order;
    if (["dispatched", "served"].includes(status)) {
      const readyTickets = await tx.kitchenTicket.findMany({ where: { orderId, status: "ready" }, include: { orderItems: { select: { id: true } } } });
      for (const ticket of readyTickets) {
        const now = /* @__PURE__ */ new Date();
        await tx.kitchenTicket.update({ where: { id: ticket.id }, data: { status: "served", servedAt: now, items: (ticket.items || []).map((item) => item.status === "cancelled" ? item : { ...item, status: "fulfilled", fulfilledAt: item.fulfilledAt || now.toISOString() }) } });
        await tx.orderItem.updateMany({ where: { id: { in: ticket.orderItems.map((item) => item.id) }, isVoided: false }, data: { kitchenStatus: "fulfilled", fulfilledAt: now } });
        await appendKitchenTicketEventWithClient(tx, context.session?.itemId, { eventType: "status", ticketId: ticket.id, orderId, payload: { from: "ready", to: "served", source: "operator_handoff", reason: reason || "" } });
      }
    }
    const result2 = await tx.restaurantOrder.update({ where: { id: orderId }, data: { status } });
    await appendAuditEventWithClient(tx, context.session?.itemId, {
      eventType: "order.status_transitioned",
      entityType: "RestaurantOrder",
      entityId: orderId,
      reason: reason || "",
      before: { status: order.status },
      after: { status }
    });
    return result2;
  });
  if (["completed", "cancelled"].includes(status)) await reconcileCompletedOrderOperations(orderId, context);
  else await syncKitchenTicketsForOrder(orderId, context);
  if (status === "ready") await sendReadyNotice(orderId, context);
  return updated;
}

// features/keystone/mutations/serviceFloorTable.ts
var ACTIVE_ORDER_STATUSES2 = ["open", "sent_to_kitchen", "in_progress", "ready", "served"];
async function updateServiceFloorTableStatus(root, args, context) {
  if (!permissions.canManageTables({ session: context.session })) {
    return { success: false, error: "Not authorized to manage tables" };
  }
  if (!args.tableId) return { success: false, error: "Table is required" };
  if (!["available", "occupied", "reserved", "cleaning"].includes(args.status)) {
    return { success: false, error: "Invalid table status" };
  }
  try {
    await serviceTransaction(context.prisma, async (tx) => {
      const table = await tx.table.findUnique({ where: { id: args.tableId } });
      if (!table) throw new Error("Table not found");
      const [checks, reservations, waitlist] = await Promise.all([
        tx.restaurantOrder.count({ where: { tables: { some: { id: args.tableId } }, status: { in: ACTIVE_ORDER_STATUSES2 } } }),
        tx.reservation.count({ where: { assignedTableId: args.tableId, status: "seated" } }),
        tx.waitlistEntry.count({ where: { tableId: args.tableId, status: "seated" } })
      ]);
      if (!(checks || reservations || waitlist) && args.status === "occupied") throw new Error("A table is occupied only while it has an active check or a seated party");
      if ((checks || reservations || waitlist) && args.status !== "occupied") throw new Error("Finish active checks and seated parties before releasing this table");
      await tx.table.update({ where: { id: args.tableId }, data: { status: args.status } });
    });
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}
async function updateServiceFloorCheckStatus(root, args, context) {
  if (!permissions.canManageOrders({ session: context.session })) {
    return { success: false, error: "Not authorized to manage checks" };
  }
  if (!args.orderId) return { success: false, error: "Order is required" };
  try {
    const sudo = context.sudo();
    const order = await sudo.query.RestaurantOrder.findOne({
      where: { id: args.orderId },
      query: "id status total payments { id amount status } tables { id } orderItems { id }"
    });
    if (!order) return { success: false, error: "Check not found" };
    if (args.action === "cancel_check") throw new Error("Use the approved order void workflow with a reason");
    if (args.action === "send_to_kitchen") {
      await serviceTransaction(context.prisma, async (tx) => {
        const current = await tx.restaurantOrder.findUnique({ where: { id: args.orderId }, include: { orderItems: true } });
        if (!current || !["open", "sent_to_kitchen", "in_progress", "ready"].includes(current.status)) throw new Error("This check can no longer send work");
        if (!current.orderItems.some((item) => !item.isVoided)) throw new Error("Add an active item before sending to kitchen");
        const now = /* @__PURE__ */ new Date();
        const courses = await tx.orderCourse.findMany({ where: { orderId: current.id, status: "pending", onHold: false } });
        await tx.orderCourse.updateMany({ where: { id: { in: courses.map((course) => course.id) } }, data: { status: "fired", fireTime: now } });
        await tx.orderItem.updateMany({ where: { orderId: current.id, courseId: { in: courses.map((course) => course.id) }, isVoided: false }, data: { sentToKitchen: now, firedAt: now, kitchenStatus: "new" } });
        await tx.restaurantOrder.updateMany({ where: { id: current.id, status: "open" }, data: { status: "sent_to_kitchen" } });
      });
      await syncKitchenTicketsForOrder(args.orderId, context);
    } else if (args.action === "mark_served" || args.action === "close_check") {
      await transitionRestaurantOrder(null, { orderId: args.orderId, status: args.action === "mark_served" ? "served" : "completed" }, context);
    } else throw new Error("Invalid check action");
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// features/keystone/mutations/waitlistManagement.ts
init_audit();
init_access();
function normalizePartySize(value) {
  return Math.max(1, Math.floor(Number(value || 1)));
}
function normalizeQuotedWait(value) {
  return Math.max(0, Math.floor(Number(value || 15)));
}
async function createWaitlistEntry(root, args, context) {
  if (!permissions.canManageKitchen({ session: context.session })) {
    return { success: false, error: "Not authorized to manage waitlist" };
  }
  const customerName = args.customerName?.trim();
  const phoneNumber = args.phoneNumber?.trim();
  if (!customerName) return { success: false, error: "Guest name is required" };
  if (!phoneNumber) return { success: false, error: "Phone number is required" };
  try {
    await context.sudo().db.WaitlistEntry.createOne({
      data: {
        customerName,
        phoneNumber,
        partySize: normalizePartySize(args.partySize),
        quotedWaitTime: normalizeQuotedWait(args.quotedWaitTime),
        notes: args.notes?.trim() || "",
        status: "waiting",
        addedBy: context.session?.itemId ? { connect: { id: context.session.itemId } } : void 0
      }
    });
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}
async function updateWaitlistStatus(root, args, context) {
  if (!permissions.canManageKitchen({ session: context.session })) {
    return { success: false, error: "Not authorized to manage waitlist" };
  }
  if (!args.entryId) return { success: false, error: "Waitlist entry is required" };
  try {
    await serviceTransaction(context.prisma, async (tx) => {
      const entry = await tx.waitlistEntry.findUnique({ where: { id: args.entryId } });
      if (!entry) throw new Error("Waitlist entry not found");
      const next = { notify: "notified", seat: "seated", complete: "completed", cancel: "cancelled", no_show: "no_show" };
      const status = next[args.action];
      if (!status) throw new Error("Invalid waitlist action");
      if (entry.status === status) return;
      if (["cancelled", "no_show", "completed"].includes(entry.status) || entry.status === "seated" && status !== "completed" || status === "completed" && entry.status !== "seated") throw new Error("Invalid waitlist lifecycle transition");
      const now = /* @__PURE__ */ new Date();
      if (status === "notified") {
        if (!args.contactConfirmed) throw new Error("Contact the guest first, then confirm manual contact");
        await appendAuditEventWithClient(tx, context.session?.itemId, { eventKey: `waitlist-contact:${entry.id}`, eventType: "waitlist.manual_contact", entityType: "WaitlistEntry", entityId: entry.id, after: { channel: "manual_phone", contactedAt: now.toISOString() } });
      }
      if (status === "seated") {
        if (!args.tableId) throw new Error("Select a table before seating");
        await assertSeatAvailable(tx, args.tableId, entry.partySize);
        await tx.table.update({ where: { id: args.tableId }, data: { status: "occupied" } });
      }
      await tx.waitlistEntry.update({ where: { id: entry.id }, data: {
        status,
        notifiedAt: status === "notified" ? now : void 0,
        seatedAt: status === "seated" ? now : void 0,
        tableId: status === "seated" ? args.tableId : void 0
      } });
      if (status === "completed" && entry.tableId) await releaseTableIfUnused(tx, entry.tableId);
    });
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

// features/keystone/mutations/reservationManagement.ts
init_access();
async function upsertReservation(_root, args, context) {
  if (!permissions.canManageTables({ session: context.session })) return { success: false, error: "Not authorized to manage reservations" };
  try {
    if (!args.customerName?.trim() || !args.customerPhone?.trim()) throw new Error("Guest name and phone are required");
    const partySize = Number(args.partySize), duration = Number(args.duration || 90), status = args.status || "confirmed";
    if (!Number.isInteger(partySize) || partySize < 1) throw new Error("Party size must be a positive integer");
    if (!["pending", "confirmed"].includes(status)) throw new Error("Use reservation lifecycle actions for seating or closing");
    const reservationDate = new Date(args.reservationDate);
    await serviceTransaction(context.prisma, async (tx) => {
      if (args.reservationId) {
        const current = await tx.reservation.findUnique({ where: { id: args.reservationId } });
        if (!current || !["pending", "confirmed"].includes(current.status)) throw new Error("Only unseated active reservations can be edited");
      }
      await assertReservationWindow(tx, args.assignedTableId, partySize, reservationDate, duration, args.reservationId || void 0);
      const data = { customerName: args.customerName.trim(), customerPhone: args.customerPhone.trim(), customerEmail: args.customerEmail?.trim() || "", reservationDate, partySize, duration, status, specialRequests: args.specialRequests?.trim() || "", assignedTableId: args.assignedTableId || null };
      if (args.reservationId) await tx.reservation.update({ where: { id: args.reservationId }, data });
      else await tx.reservation.create({ data });
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function updateReservationStatus(_root, args, context) {
  if (!permissions.canManageTables({ session: context.session })) return { success: false, error: "Not authorized to manage reservations" };
  try {
    await serviceTransaction(context.prisma, async (tx) => {
      const reservation = await tx.reservation.findUnique({ where: { id: args.reservationId } });
      if (!reservation) throw new Error("Reservation not found");
      const next = { pending: "pending", confirm: "confirmed", seat: "seated", complete: "completed", cancel: "cancelled", no_show: "no_show" };
      const status = next[args.action];
      if (!status) throw new Error("Invalid reservation action");
      if (reservation.status === status) return;
      const allowed = { pending: ["confirmed", "cancelled", "no_show", "seated"], confirmed: ["pending", "cancelled", "no_show", "seated"], seated: ["completed"] };
      if (!(allowed[reservation.status] || []).includes(status)) throw new Error("Invalid reservation lifecycle transition");
      let tableId = reservation.assignedTableId;
      if (status === "seated") {
        tableId = args.tableId || tableId;
        if (!tableId) throw new Error("Assign a table before seating");
        await assertReservationWindow(tx, tableId, reservation.partySize, new Date(reservation.reservationDate), reservation.duration || 90, reservation.id);
        await assertSeatAvailable(tx, tableId, reservation.partySize, reservation.id);
        await tx.table.update({ where: { id: tableId }, data: { status: "occupied" } });
      }
      await tx.reservation.update({ where: { id: reservation.id }, data: { status, assignedTableId: tableId } });
      if (tableId && ["completed", "cancelled", "no_show"].includes(status)) await releaseTableIfUnused(tx, tableId, status === "completed" ? "cleaning" : "available");
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/shiftManagement.ts
init_access();
init_audit();
var ROLES = ["server", "bartender", "host", "busser", "cook", "dishwasher", "manager"];
async function shiftTransaction(context, operation) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await context.prisma.$transaction(operation, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt < 3 && ["P2034", "P2002"].includes(error.code)) continue;
      throw error;
    }
  }
}
async function upsertShift(_root, args, context) {
  if (!permissions.canManageStaff({ session: context.session })) return { success: false, error: "Not authorized to manage shifts" };
  try {
    const startTime = new Date(args.startTime);
    const endTime = new Date(args.endTime);
    if (!Number.isFinite(startTime.getTime()) || !Number.isFinite(endTime.getTime()) || endTime <= startTime) throw new Error("Invalid shift window");
    if (!ROLES.includes(args.role)) throw new Error("Invalid shift role");
    if (args.hourlyRate != null && (!Number.isFinite(Number(args.hourlyRate)) || Number(args.hourlyRate) < 0)) throw new Error("Invalid hourly rate");
    await shiftTransaction(context, async (tx) => {
      const previous = args.shiftId ? await tx.shift.findUnique({ where: { id: args.shiftId } }) : null;
      if (args.shiftId && !previous) throw new Error("Shift not found");
      if (previous && previous.status !== "scheduled") throw new Error("Started or closed schedules cannot overwrite actual attendance");
      const staff = args.staffId ? await tx.user.findUnique({ where: { id: args.staffId } }) : null;
      if (args.staffId && !staff?.isActive) throw new Error("Active staff member required");
      if (args.staffId) {
        const overlap = await tx.shift.findFirst({ where: { staffId: args.staffId, ...args.shiftId ? { id: { not: args.shiftId } } : {}, status: { in: ["scheduled", "started"] }, startTime: { lt: endTime }, endTime: { gt: startTime } } });
        if (overlap) {
          if (!args.shiftId && overlap.startTime.getTime() === startTime.getTime() && overlap.endTime.getTime() === endTime.getTime() && overlap.role === args.role && String(overlap.hourlyRate || "") === String(args.hourlyRate || "")) return;
          throw new Error("Staff member has an overlapping shift");
        }
      }
      const data = { staffId: args.staffId || null, role: args.role, startTime, endTime, hourlyRate: args.hourlyRate || null };
      const shift = previous ? await tx.shift.update({ where: { id: previous.id }, data }) : await tx.shift.create({ data: { ...data, status: "scheduled" } });
      await appendAuditEventWithClient(tx, context.session.itemId, { eventType: previous ? "shift.rescheduled" : "shift.scheduled", entityType: "Shift", entityId: shift.id, after: { staffId: data.staffId, role: data.role, startTime: startTime.toISOString(), endTime: endTime.toISOString(), hourlyRate: data.hourlyRate } });
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
async function updateShiftStatus(_root, args, context) {
  if (!permissions.canManageStaff({ session: context.session })) return { success: false, error: "Not authorized to manage shifts" };
  try {
    await shiftTransaction(context, async (tx) => {
      const shift = await tx.shift.findUnique({ where: { id: args.shiftId } });
      if (!shift) throw new Error("Shift not found");
      const target = { start: "started", complete: "completed", no_show: "no_show", cancel: "called_out" };
      if (!target[args.action]) throw new Error("Invalid shift action");
      if (shift.status === target[args.action]) return;
      const now = /* @__PURE__ */ new Date();
      if (args.action === "start") {
        if (shift.status !== "scheduled" || !shift.staffId) throw new Error("Only assigned scheduled shifts can start");
        if (await tx.timeEntry.findFirst({ where: { staffId: shift.staffId, clockOut: null } })) throw new Error("Staff member already has open attendance");
        const staff = await tx.user.findUnique({ where: { id: shift.staffId } });
        if (!staff?.isActive) throw new Error("Active staff member required");
        const entry = await tx.timeEntry.create({ data: { staffId: shift.staffId, role: shift.role, hourlyRate: shift.hourlyRate || staff.hourlyRate, clockIn: now, breakMinutes: "0" } });
        await writeAttendanceState(tx, context.session.itemId, entry.id, { revision: 0 }, { shiftId: shift.id, attested: false, approved: false });
        await tx.shift.update({ where: { id: shift.id }, data: { status: "started", clockIn: now } });
      } else {
        if (args.action === "no_show" && shift.status !== "scheduled") throw new Error("Only scheduled shifts can be no-show");
        if (args.action === "complete" && shift.status !== "started") throw new Error("Only started shifts can complete");
        if (args.action === "cancel" && !["scheduled", "started"].includes(shift.status)) throw new Error("Shift is already closed");
        if (shift.status === "started") {
          let entry = await tx.timeEntry.findFirst({ where: { staffId: shift.staffId, clockOut: null } });
          if (!entry && shift.clockIn && shift.staffId) {
            entry = await tx.timeEntry.create({ data: { staffId: shift.staffId, role: shift.role, hourlyRate: shift.hourlyRate, clockIn: shift.clockIn, breakMinutes: "0", notes: "Imported original recorded start from legacy scheduled shift; employee attestation required" } });
            await writeAttendanceState(tx, context.session.itemId, entry.id, { revision: 0 }, { shiftId: shift.id });
          }
          if (!entry) throw new Error("Missing actual attendance; submit a time correction");
          const state2 = await readAttendanceState(tx, entry.id);
          if (state2.shiftId !== shift.id || state2.breakStartedAt) throw new Error("Resolve attendance or active break before closing this shift");
          validateTimeWindow(entry.clockIn, now, entry.breakMinutes || 0);
          await tx.timeEntry.update({ where: { id: entry.id }, data: { clockOut: now } });
          await writeAttendanceState(tx, context.session.itemId, entry.id, state2, { attested: false, approved: false });
        }
        await tx.shift.update({ where: { id: shift.id }, data: { status: target[args.action], ...shift.status === "started" ? { clockOut: now } : {} } });
      }
      await appendAuditEventWithClient(tx, context.session.itemId, { eventType: `shift.${args.action}`, entityType: "Shift", entityId: shift.id, reason: "Manager recorded scheduled-shift transition", before: { status: shift.status }, after: { status: target[args.action] } });
    });
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// features/keystone/mutations/tipManagement.ts
init_access();

// features/lib/tip-allocation.ts
var TIP_ROLE_WEIGHTS = {
  server: 60,
  bartender: 20,
  busser: 10,
  host: 10
};
var TIP_INELIGIBLE_ROLES = /* @__PURE__ */ new Set(["manager", "admin", "owner", "supervisor"]);
function isTipEligibleRole(role) {
  return Boolean(role && !TIP_INELIGIBLE_ROLES.has(role.toLowerCase()));
}
function allocateCents(total, entries, getWeight, getStableKey) {
  const totalWeight = entries.reduce((sum, entry) => sum + Math.max(0, getWeight(entry)), 0);
  if (totalWeight <= 0 || total <= 0) return entries.map((entry) => ({ entry, amount: 0 }));
  const allocations = entries.map((entry) => {
    const exact = Math.max(0, getWeight(entry)) / totalWeight * total;
    const floor = Math.floor(exact);
    return { entry, amount: floor, remainder: exact - floor, key: getStableKey(entry) };
  });
  let centsRemaining = total - allocations.reduce((sum, allocation) => sum + allocation.amount, 0);
  allocations.sort((a, b) => b.remainder - a.remainder || a.key.localeCompare(b.key)).forEach((allocation) => {
    if (centsRemaining > 0) {
      allocation.amount += 1;
      centsRemaining -= 1;
    }
  });
  return allocations.sort((a, b) => a.key.localeCompare(b.key)).map(({ entry, amount }) => ({ entry, amount }));
}
function aggregateEntries(entries) {
  const byStaff = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    const role = (entry.role || "").toLowerCase();
    if (!entry.staffId || !isTipEligibleRole(role) || entry.hoursWorked <= 0) continue;
    const key = `${entry.staffId}:${role}`;
    const existing = byStaff.get(key);
    byStaff.set(key, {
      staffId: entry.staffId,
      staffName: entry.staffName,
      role,
      hoursWorked: (existing?.hoursWorked || 0) + entry.hoursWorked
    });
  }
  return Array.from(byStaff.values());
}
function calculateTipDistributions(type, totalTipsCents, rawEntries) {
  const total = Math.max(0, Math.round(totalTipsCents));
  const entries = aggregateEntries(rawEntries);
  if (!entries.length || !total) return [];
  if (type === "house_pool") {
    return allocateCents(total, entries, (entry) => entry.hoursWorked, (entry) => entry.staffId).map(({ entry, amount }) => ({ ...entry, amount }));
  }
  const groups = Array.from(
    entries.reduce((map, entry) => {
      map.set(entry.role, [...map.get(entry.role) || [], entry]);
      return map;
    }, /* @__PURE__ */ new Map())
  ).map(([role, roleEntries]) => ({
    role,
    entries: roleEntries,
    weight: TIP_ROLE_WEIGHTS[role] || 0
  })).filter((group) => group.weight > 0);
  const groupAllocations = allocateCents(
    total,
    groups,
    (group) => group.weight,
    (group) => group.role
  );
  return groupAllocations.flatMap(
    ({ entry: group, amount: groupAmount }) => allocateCents(
      groupAmount,
      group.entries,
      (entry) => entry.hoursWorked,
      (entry) => entry.staffId
    ).map(({ entry, amount }) => ({ ...entry, amount }))
  );
}
function assertTipConservation(totalTipsCents, distributions) {
  const distributed = distributions.reduce((sum, distribution) => sum + distribution.amount, 0);
  if (distributed !== Math.round(totalTipsCents)) {
    throw new Error(`Tip allocation must conserve every cent (${distributed} of ${totalTipsCents})`);
  }
}

// features/keystone/mutations/tipManagement.ts
init_audit();
function dayKey2(value) {
  const day = value?.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") || (/* @__PURE__ */ new Date(`${day}T00:00:00Z`)).toISOString().slice(0, 10) !== day) throw new Error("Business date is invalid");
  return day;
}
async function calculateRestaurantTipPool(tx, args) {
  if (!["individual", "pool_by_role", "house_pool"].includes(args.tipPoolType)) throw new Error("Invalid tip pool type");
  const day = dayKey2(args.date);
  const settings = await tx.storeSettings.findUnique({ where: { id: 1 } });
  const businessDays = await tx.auditEvent.findMany({ where: { entityType: "BusinessDay", entityId: { lte: day }, eventType: "business_day.opened" }, orderBy: { entityId: "desc" }, take: 1 });
  const timezone = businessDays[0]?.after?.timezone || settings?.timezone || "America/New_York";
  const cutoff = businessDays[0]?.after?.cutoffMinutes || 0;
  const convert = (value) => {
    if (!Number.isFinite(Number(value)) || Number(value) < 0) throw new Error("Tip amounts must be nonnegative numbers");
    const result2 = toMinorUnits(value, settings?.currencyCode || "USD");
    if (!Number.isSafeInteger(result2)) throw new Error("Tip amount is too large");
    return result2;
  };
  const cashTips = convert(args.cashTips);
  const creditTips = convert(args.creditTips);
  const totalTips = cashTips + creditTips;
  if (!Number.isSafeInteger(totalTips) || totalTips <= 0) throw new Error("Tip pool must contain a positive amount");
  const midnight = (/* @__PURE__ */ new Date(`${day}T00:00:00Z`)).getTime();
  const entries = await tx.timeEntry.findMany({ where: { clockIn: { gte: new Date(midnight - 2 * 864e5), lt: new Date(midnight + 3 * 864e5) } }, include: { staff: { select: { id: true, name: true } } }, take: 10001 });
  if (entries.length > 1e4) throw new Error("Too many time entries; narrow the reconciliation scope");
  const window = await attendanceDateRange(tx, day, day);
  const eligible = [];
  for (const entry of entries) {
    if (new Date(entry.clockIn) < window.gte || new Date(entry.clockIn) >= window.lt || !isTipEligibleRole(entry.role) || !entry.staffId) continue;
    const state2 = await readAttendanceState(tx, entry.id);
    if (!entry.clockOut || !state2.attested || !state2.approved) throw new Error("All eligible time entries for this business day must be closed, employee-attested and manager-approved");
    eligible.push({ staffId: entry.staffId, staffName: entry.staff?.name || "", role: entry.role, hoursWorked: paidHours(entry), entryId: entry.id, revision: state2.revision });
  }
  let distributions;
  if (args.tipPoolType === "individual") {
    if (!args.individualStaffId) throw new Error("Select the employee receiving individual tips");
    const recipient = eligible.filter((row) => row.staffId === args.individualStaffId);
    if (!recipient.length) throw new Error("Individual recipient has no approved time for this business day");
    distributions = [{ ...recipient[0], hoursWorked: recipient.reduce((n, row) => n + row.hoursWorked, 0), amount: totalTips }];
  } else distributions = calculateTipDistributions(args.tipPoolType, totalTips, eligible);
  assertTipConservation(totalTips, distributions);
  return { day, timezone, cutoff, currencyCode: settings?.currencyCode || "USD", cashTips, creditTips, totalTips, distributions, timeEvidence: eligible.map((row) => ({ entryId: row.entryId, revision: row.revision, hoursWorked: row.hoursWorked })) };
}
async function previewRestaurantTipPool(_root, args, context) {
  if (!permissions.canManageStaff({ session: context.session })) throw new Error("Staff management permission required");
  return calculateRestaurantTipPool(context.prisma, args);
}
async function createTipPoolLedger(_root, args, context) {
  if (!permissions.canManageStaff({ session: context.session })) return { success: false, error: "Not authorized to manage tip pools" };
  try {
    const sourceNote = args.sourceNote?.trim();
    if (!sourceNote || sourceNote.length > 1e3) throw new Error("Record the source or reconciliation reference for the declared tips");
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        return await context.prisma.$transaction(async (tx) => {
          const result2 = await calculateRestaurantTipPool(tx, args);
          const fingerprint2 = idempotencyFingerprint({ ...args, date: result2.day });
          const date = /* @__PURE__ */ new Date(`${result2.day}T12:00:00Z`);
          const existing = await tx.tipPool.findMany({ where: { date: { gte: /* @__PURE__ */ new Date(`${result2.day}T00:00:00Z`), lt: new Date((/* @__PURE__ */ new Date(`${result2.day}T00:00:00Z`)).getTime() + 864e5) } }, take: 2 });
          if (existing.length) {
            let evidence2 = {};
            try {
              evidence2 = JSON.parse(existing[0].notes || "{}");
            } catch {
            }
            if (existing.length === 1 && evidence2.fingerprint === fingerprint2) return { success: true, error: null };
            throw new Error("A tip pool already accounts for this business day; reconcile it before creating another allocation");
          }
          const { day, timezone, cutoff, timeEvidence, currencyCode: currencyCode2 } = result2;
          const notes = JSON.stringify({ source: "manual_reconciled_declaration", sourceNote, day, timezone, cutoff, currencyCode: currencyCode2, timeEvidence, fingerprint: fingerprint2 });
          const pool = await tx.tipPool.create({ data: { date, tipPoolType: args.tipPoolType, cashTips: result2.cashTips, creditTips: result2.creditTips, totalTips: result2.totalTips, distributions: result2.distributions, notes, status: "calculated", createdById: context.session.itemId } });
          await appendAuditEventWithClient(tx, context.session.itemId, { eventKey: `tip-pool:calculated:${pool.id}`, eventType: "tip_pool.calculated", entityType: "TipPool", entityId: pool.id, reason: sourceNote, after: { totalTips: result2.totalTips, distributions: result2.distributions }, metadata: { day, timezone, cutoff, timeEvidence, fingerprint: fingerprint2 } });
          return { success: true, error: null };
        }, { isolationLevel: "Serializable" });
      } catch (error) {
        if (attempt < 3 && ["P2034", "P2002"].includes(error.code)) continue;
        throw error;
      }
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}
async function updateTipPoolStatus(_root, args, context) {
  if (!permissions.canManageStaff({ session: context.session })) return { success: false, error: "Not authorized to manage tip pools" };
  try {
    const payoutReference = args.payoutReference?.trim();
    if (!payoutReference || payoutReference.length > 500) throw new Error("A payout or payout-reversal reference is required");
    return await context.prisma.$transaction(async (tx) => {
      const pool = await tx.tipPool.findUnique({ where: { id: args.tipPoolId } });
      if (!pool) throw new Error("Tip pool not found");
      const distributed = args.action === "distribute";
      if (!distributed && args.action !== "reopen") throw new Error("Invalid tip pool action");
      const eventKey = `tip-pool:${args.action}:${pool.id}:${idempotencyFingerprint({ reference: args.payoutReference })}`;
      if (await tx.auditEvent.findUnique({ where: { eventKey } })) return { success: true, error: null };
      if (pool.status !== (distributed ? "calculated" : "distributed")) throw new Error("Tip pool state changed; refresh before recording acknowledgement");
      assertTipConservation(pool.totalTips, pool.distributions);
      await tx.tipPool.update({ where: { id: pool.id }, data: { status: distributed ? "distributed" : "calculated" } });
      await appendAuditEventWithClient(tx, context.session.itemId, { eventKey, eventType: distributed ? "tip_pool.payout_acknowledged" : "tip_pool.payout_reversal_acknowledged", entityType: "TipPool", entityId: pool.id, reason: payoutReference, before: { status: pool.status }, after: { status: distributed ? "distributed" : "calculated" }, metadata: { payoutReference, amount: pool.totalTips, distributions: pool.distributions } });
      return { success: true, error: null };
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// features/keystone/mutations/wasteManagement.ts
init_access();
init_audit();
function stockShortMessage(ingredient, removing, kind) {
  const onHand = Number(ingredient.currentStock || 0);
  const unit = ingredient.unit || "";
  const name = ingredient.name || "this ingredient";
  const has = onHand > 0 ? `Only ${onHand.toFixed(2).replace(/\.00$/, "")} ${unit} of ${name} is on hand` : `${name} has none on hand`;
  return kind === "waste" ? `${has}, so ${removing} ${unit} can't be written off. Count the stock or receive the delivery first.` : `${has}, so stock can't go down by ${removing} ${unit}. Count the stock instead if the shelf has a different amount.`;
}
function normalizeQuantity(value) {
  const quantity2 = Number(value);
  if (!Number.isFinite(quantity2) || quantity2 <= 0) {
    throw new Error("Waste quantity must be greater than zero");
  }
  return stockHundredths(quantity2) / 100;
}
async function recordWaste(_root, args, context) {
  if (!permissions.canManageInventory({ session: context.session })) {
    return { success: false, wasteLogId: null, error: "Not authorized to record inventory waste" };
  }
  try {
    const quantity2 = normalizeQuantity(args.quantity);
    if (!args.reason?.trim()) throw new Error("Waste reason is required");
    if (!args.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
    const prisma = context.prisma;
    const priorWaste = await prisma.wasteLog.findUnique({ where: { eventKey: args.idempotencyKey } });
    if (priorWaste && (priorWaste.ingredientId !== args.ingredientId || Number(priorWaste.quantity) !== quantity2 || priorWaste.reason !== args.reason.trim() || (priorWaste.notes || "") !== (args.notes || "").trim())) {
      throw new Error("Idempotency key was already used with a different waste request");
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `record-waste:${args.idempotencyKey.trim()}`,
      requestPath: "recordWaste",
      requestParams: {
        ingredientId: args.ingredientId,
        quantity: quantity2,
        reason: args.reason.trim(),
        notes: (args.notes || "").trim()
      }
    });
    const result2 = await prisma.$transaction(async (tx) => {
      const existing = await tx.wasteLog.findUnique({ where: { eventKey: args.idempotencyKey } });
      if (existing) {
        if (existing.ingredientId !== args.ingredientId || Number(existing.quantity) !== quantity2 || existing.reason !== args.reason.trim() || (existing.notes || "") !== (args.notes || "").trim()) {
          throw new Error("Idempotency key was already used with a different waste request");
        }
        return { wasteLog: existing, replay: true };
      }
      const ingredient = await tx.ingredient.findUnique({ where: { id: args.ingredientId } });
      if (!ingredient) throw new Error("Ingredient not found");
      const nextStock = Number(ingredient.currentStock || 0) - quantity2;
      if (nextStock < -1e-9) throw new Error(stockShortMessage(ingredient, quantity2, "waste"));
      const wasteLog = await tx.wasteLog.create({
        data: {
          eventKey: args.idempotencyKey,
          ingredientId: args.ingredientId,
          quantity: quantity2.toFixed(2),
          reason: args.reason.trim(),
          notes: (args.notes || "").trim(),
          loggedById: context.session?.itemId || null
        }
      });
      const movement = await tx.stockMovement.create({
        data: {
          eventKey: `waste:${wasteLog.id}`,
          referenceType: "WasteLog",
          referenceId: wasteLog.id,
          ingredientId: args.ingredientId,
          type: "waste",
          quantity: (-quantity2).toFixed(2),
          reason: args.reason.trim(),
          createdById: context.session?.itemId || null
        }
      });
      await allocateStockLots(tx, movement, ingredient, { purpose: "waste", actorId: context.session?.itemId });
      await tx.ingredient.update({
        where: { id: args.ingredientId },
        data: { currentStock: nextStock.toFixed(2) }
      });
      return { wasteLog, replay: false };
    }, { isolationLevel: "Serializable" });
    if (!result2.replay) {
      await appendAuditEvent(context, {
        eventType: "inventory.waste_recorded",
        entityType: "WasteLog",
        entityId: result2.wasteLog.id,
        reason: args.reason,
        after: { ingredientId: args.ingredientId, quantity: quantity2 },
        metadata: { idempotencyKey: args.idempotencyKey }
      }).catch((error) => console.error("Waste audit event failed:", error));
    }
    await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
      wasteLogId: result2.wasteLog.id
    }, 200);
    return { success: true, wasteLogId: result2.wasteLog.id, error: null };
  } catch (error) {
    return { success: false, wasteLogId: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function adjustInventory(_root, args, context) {
  if (!permissions.canManageInventory({ session: context.session })) {
    return { success: false, wasteLogId: null, error: "Not authorized to adjust inventory" };
  }
  try {
    const quantity2 = Number(args.quantity);
    if (!Number.isFinite(quantity2) || quantity2 === 0) throw new Error("Adjustment quantity must be non-zero");
    stockHundredths(Math.abs(quantity2));
    if (!args.reason?.trim()) throw new Error("Adjustment reason is required");
    if (!args.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
    const prisma = context.prisma;
    const priorMovement = await prisma.stockMovement.findUnique({ where: { eventKey: args.idempotencyKey } });
    if (priorMovement && (priorMovement.ingredientId !== args.ingredientId || Number(priorMovement.quantity) !== quantity2 || priorMovement.reason !== args.reason.trim() || priorMovement.referenceType !== "ManualAdjustment")) {
      throw new Error("Idempotency key was already used with a different inventory adjustment");
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `adjust-inventory:${args.idempotencyKey.trim()}`,
      requestPath: "adjustInventory",
      requestParams: {
        ingredientId: args.ingredientId,
        quantity: quantity2,
        reason: args.reason.trim()
      }
    });
    const result2 = await prisma.$transaction(async (tx) => {
      const existing = await tx.stockMovement.findUnique({ where: { eventKey: args.idempotencyKey } });
      if (existing) {
        if (existing.ingredientId !== args.ingredientId || Number(existing.quantity) !== quantity2 || existing.reason !== args.reason.trim() || existing.referenceType !== "ManualAdjustment") {
          throw new Error("Idempotency key was already used with a different inventory adjustment");
        }
        return { movement: existing, replay: true };
      }
      const ingredient = await tx.ingredient.findUnique({ where: { id: args.ingredientId } });
      if (!ingredient) throw new Error("Ingredient not found");
      if (quantity2 < 0 && Number(ingredient.currentStock || 0) + quantity2 < -1e-9) throw new Error(stockShortMessage(ingredient, -quantity2, "adjust"));
      const movement = await tx.stockMovement.create({
        data: {
          eventKey: args.idempotencyKey,
          referenceType: "ManualAdjustment",
          referenceId: args.ingredientId,
          ingredientId: args.ingredientId,
          type: "adjustment",
          quantity: quantity2.toFixed(2),
          reason: args.reason.trim(),
          createdById: context.session?.itemId || null
        }
      });
      if (quantity2 < 0) await allocateStockLots(tx, movement, ingredient, { purpose: "count", actorId: context.session?.itemId });
      await tx.ingredient.update({
        where: { id: args.ingredientId },
        data: { currentStock: (Number(ingredient.currentStock || 0) + quantity2).toFixed(2) }
      });
      return { movement, replay: false };
    }, { isolationLevel: "Serializable" });
    if (!result2.replay) {
      await appendAuditEvent(context, {
        eventType: "inventory.adjusted",
        entityType: "StockMovement",
        entityId: result2.movement.id,
        reason: args.reason,
        after: { ingredientId: args.ingredientId, quantity: quantity2 },
        metadata: { idempotencyKey: args.idempotencyKey }
      }).catch((error) => console.error("Inventory adjustment audit event failed:", error));
    }
    await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
      stockMovementId: result2.movement.id,
      ingredientId: args.ingredientId
    }, 200);
    return { success: true, wasteLogId: null, error: null };
  } catch (error) {
    return { success: false, wasteLogId: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function reverseWaste(_root, args, context) {
  if (!permissions.canManageInventory({ session: context.session })) {
    return { success: false, wasteLogId: null, error: "Not authorized to reverse inventory waste" };
  }
  try {
    if (!args.reason?.trim()) throw new Error("Reversal reason is required");
    if (!args.idempotencyKey?.trim()) throw new Error("Idempotency key is required");
    const prisma = context.prisma;
    const priorMovement = await prisma.stockMovement.findUnique({ where: { eventKey: args.idempotencyKey } });
    if (priorMovement && (priorMovement.referenceId !== args.wasteLogId || priorMovement.referenceType !== "WasteLogReversal" || priorMovement.reason !== args.reason.trim())) {
      throw new Error("Idempotency key was already used with a different waste reversal");
    }
    const { attempt } = await getOrCreateIdempotencyAttempt(prisma, {
      key: `reverse-waste:${args.idempotencyKey.trim()}`,
      requestPath: "reverseWaste",
      requestParams: { wasteLogId: args.wasteLogId, reason: args.reason.trim() }
    });
    const result2 = await prisma.$transaction(async (tx) => {
      const waste = await tx.wasteLog.findUnique({ where: { id: args.wasteLogId } });
      if (!waste) throw new Error("Waste log not found");
      if (waste.reversedAt) return { waste, replay: true };
      const ingredient = await tx.ingredient.findUnique({ where: { id: waste.ingredientId } });
      if (!ingredient) throw new Error("Ingredient not found");
      const quantity2 = Number(waste.quantity || 0);
      const movement = await tx.stockMovement.create({
        data: {
          eventKey: args.idempotencyKey,
          referenceType: "WasteLogReversal",
          referenceId: waste.id,
          ingredientId: waste.ingredientId,
          type: "adjustment",
          quantity: quantity2.toFixed(2),
          reason: args.reason.trim(),
          createdById: context.session?.itemId || null
        }
      });
      const originalMovement = await tx.stockMovement.findUnique({ where: { eventKey: `waste:${waste.id}` } });
      if (originalMovement) await reverseStockLotAllocation(tx, originalMovement.id, movement, ingredient, context.session?.itemId);
      await tx.ingredient.update({
        where: { id: waste.ingredientId },
        data: { currentStock: (Number(ingredient.currentStock || 0) + quantity2).toFixed(2) }
      });
      const updated = await tx.wasteLog.update({
        where: { id: waste.id },
        data: {
          reversedAt: /* @__PURE__ */ new Date(),
          reversedById: context.session?.itemId || null,
          reversalReason: args.reason.trim()
        }
      });
      return { waste: updated, replay: false };
    }, { isolationLevel: "Serializable" });
    if (!result2.replay) {
      await appendAuditEvent(context, {
        eventType: "inventory.waste_reversed",
        entityType: "WasteLog",
        entityId: result2.waste.id,
        reason: args.reason,
        metadata: { idempotencyKey: args.idempotencyKey }
      }).catch((error) => console.error("Waste reversal audit event failed:", error));
    }
    await updateIdempotencyAttempt(prisma, attempt.id, "completed", {
      wasteLogId: result2.waste.id
    }, 200);
    return { success: true, wasteLogId: result2.waste.id, error: null };
  } catch (error) {
    return { success: false, wasteLogId: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/reconcileOrderInventory.ts
init_access();
init_audit();
async function reconcileOrderInventory(_root, { orderId }, context) {
  if (!permissions.canManageInventory({ session: context.session })) {
    return { success: false, created: 0, error: "Not authorized to reconcile inventory" };
  }
  try {
    const result2 = await depleteInventoryForCompletedOrder(orderId, context);
    await appendAuditEvent(context, {
      eventType: "inventory.order_reconciled",
      entityType: "RestaurantOrder",
      entityId: orderId,
      after: result2
    }).catch((error) => console.error("Inventory reconciliation audit event failed:", error));
    return { success: true, created: result2.created, error: null };
  } catch (error) {
    return { success: false, created: 0, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/setGiftCardStatus.ts
init_access();
init_audit();
async function setGiftCardStatus(_root, { giftCardId, isDisabled, reason }, context) {
  if (!permissions.canManageGiftCards({ session: context.session })) throw new Error("Not authorized to manage gift cards");
  const card = await context.sudo().query.GiftCard.findOne({ where: { id: giftCardId }, query: "id isDisabled" });
  if (!card) throw new Error("Gift card not found");
  const updated = await context.sudo().query.GiftCard.updateOne({
    where: { id: giftCardId },
    data: { isDisabled },
    query: "id isDisabled"
  });
  await appendAuditEvent(context, {
    eventType: "gift_card.status_changed",
    entityType: "GiftCard",
    entityId: giftCardId,
    reason: reason || "",
    before: { isDisabled: card.isDisabled },
    after: { isDisabled }
  }).catch((error) => console.error("Gift card status audit event failed:", error));
  return updated;
}

// features/keystone/mutations/managerApprovals.ts
var ACTIONS = /* @__PURE__ */ new Set([
  "void_item",
  "comp_item",
  "void_order",
  "refund_payment"
]);
function result(approval) {
  return {
    id: approval.id,
    status: approval.status,
    actionType: approval.actionType,
    targetId: approval.targetId,
    expiresAt: approval.expiresAt instanceof Date ? approval.expiresAt.toISOString() : String(approval.expiresAt),
    error: null
  };
}
async function requestManagerApproval2(_root, args, context) {
  try {
    if (!ACTIONS.has(args.actionType)) {
      throw new Error("Unsupported manager approval action");
    }
    return result(await requestManagerApproval(_root, {
      ...args,
      actionType: args.actionType
    }, context));
  } catch (error) {
    return { id: null, status: null, actionType: args.actionType, targetId: args.targetId, expiresAt: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
async function approveManagerApproval2(_root, args, context) {
  try {
    return result(await approveManagerApproval(_root, args, context));
  } catch (error) {
    return { id: args.approvalId, status: null, actionType: null, targetId: null, expiresAt: null, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// features/keystone/mutations/index.ts
var graphql16 = String.raw;
function extendGraphqlSchema(baseSchema) {
  return (0, import_schema.mergeSchemas)({
    schemas: [baseSchema],
    typeDefs: graphql16`
      extend type Cart { accessProof: String }
      input UserUpdateProfileInput {
        email: String
        name: String
        phone: String
        password: String
        onboardingStatus: String
      }

      input ActiveCartUpdateInput {
        orderType: String
        email: String
        customerName: String
        customerPhone: String
        deliveryAddress: String
        deliveryAddress2: String
        deliveryCity: String
        deliveryState: String
        deliveryZip: String
        deliveryCountryCode: String
        tipPercent: String
        userId: ID
        scheduledFor: String
      }

      input ActiveCartItemInput {
        menuItemId: ID!
        quantity: Int!
        modifierIds: [ID!]
        specialInstructions: String
      }

      type CheckoutCancellationResult { success: Boolean!, error: String }
      type UnplacedCheckoutAttempt { id: ID!, cartId: ID!, customerName: String!, amount: Int!, createdAt: DateTime!, state: String!, providerCode: String!, canRecover: Boolean!, requiresManualReview: Boolean!, canCancel: Boolean! }
      type UnplacedCheckoutAttemptPage { items: [UnplacedCheckoutAttempt!]!, totalCount: Int!, skip: Int!, take: Int!, hasMore: Boolean!, activeReservations: Int!, activeOnlineOrders: Int!, capacityUsed: Int!, capacityLimit: Int!, capacityLimitConfigured: Boolean!, capacityLimitValid: Boolean!, capacityAtLimit: Boolean! }
      type Query {
        previewRestaurantCampaign: JSON!
        restaurantPurchaseEvidence(id: ID!): JSON!
        restaurantIngredientLots(ingredientId: ID!): JSON!
        restaurantCheckAllocation(orderId: ID!): JSON
        restaurantOperationsRecovery: JSON!
        restaurantAttendance(fromDate: String, toDate: String, skip: Int, take: Int): JSON!
        previewRestaurantTipPool(date: String!, tipPoolType: String!, cashTips: String!, creditTips: String!, individualStaffId: ID): JSON!
        exportMyRestaurantData: JSON!
        restaurantPrivacyRequests: JSON!
        restaurantNotifications(status: String, limit: Int, cursor: String): RestaurantNotificationPage!
        restaurantBusinessDays: JSON
        restaurantBusinessDay(id: String!): JSON
        redirectToInit: Boolean
        getPaymentStatus(paymentIntentId: String!): GetPaymentStatusResult
        activeCart(cartId: ID!): JSON
        activeCartPaymentProviders: [PaymentProvider!]
        getCustomerOrder(orderId: ID!, secretKey: String): JSON
        getCustomerOrders(limit: Int, offset: Int): JSON
        unplacedCheckoutAttempts(skip: Int, take: Int): UnplacedCheckoutAttemptPage!
        lookupGiftCard(code: String!): JSON
        reservationAvailability(date: String!, partySize: Int!): JSON
        lookupGiftCardBalance(code: String!): JSON
        lookupGuestOrder(orderNumber: String!, email: String!): JSON
        cartPromo(cartId: ID!): JSON
      }

      type RestaurantNotification { id: ID!, recipient: String, subject: String, entityId: ID, status: String!, error: String }
      type RestaurantNotificationPage { items: [RestaurantNotification!]!, status: String!, limit: Int!, hasMore: Boolean!, nextCursor: String }
      type RestaurantNotificationResult { id: ID!, status: String!, error: String }
      type Mutation {
        createRestaurantCampaign(requestKey: String!, subject: String!, text: String!, customerIds: [ID!]!): JSON!
        dispatchRestaurantCampaign(campaignId: ID!): JSON!
        recordRestaurantPurchaseInvoice(id: ID!, reference: String!, currencyCode: String!, lines: JSON!, varianceReason: String, idempotencyKey: String!): JSON!
        recordRestaurantPurchaseCredit(id: ID!, invoiceId: ID!, reference: String!, lines: JSON!, reason: String!, idempotencyKey: String!): JSON!
        setRestaurantLotHold(receiptId: ID!, onHold: Boolean!, reason: String!, idempotencyKey: String!): JSON!
        transferRestaurantStock(fromId: ID!, toId: ID!, quantity: Float!, reason: String!, idempotencyKey: String!): JSON!
        retryRestaurantOperations(orderId: ID!): JSON!
        reviewLegacyRestaurantRecipes(orderId: ID!, reason: String!): JSON!
        recordRestaurantAttendance(action: String!, entryId: ID, shiftId: ID, idempotencyKey: String!, paidBreak: Boolean): JSON!
        requestRestaurantTimeCorrection(entryId: ID!, clockIn: String!, clockOut: String!, breakMinutes: Int!, reason: String!, idempotencyKey: String!): JSON!
        approveRestaurantTimeCorrection(requestId: ID!, idempotencyKey: String!): JSON!
        setRestaurantTableCapacity(tableId: ID!, capacity: Int!): TableManagementResult
        deleteUnusedRestaurantTable(tableId: ID!): TableManagementResult
        reconcileRefund(refundId: ID!): RefundPaymentResult
        recordMyRestaurantPrivacy(action: String!, reason: String, idempotencyKey: String!): JSON!
        resolveRestaurantPrivacyRequest(requestId: ID!, outcome: String!, reason: String!): JSON!
        cancelCheckoutPaymentSession(cartId: ID!, paymentSessionId: ID!): CheckoutCancellationResult
        sendRestaurantNotification(notificationId: ID!, retryUnknown: Boolean): RestaurantNotificationResult
        acknowledgeRestaurantNotification(notificationId: ID!, reason: String!): RestaurantNotificationResult
        ensureRestaurantOnboardingRecord(entity: String!, data: JSON!): JSON!
        issueGiftCard(code: String!, amount: Int!, idempotencyKey: String!): GiftCard
        transitionPurchaseOrder(id: ID!, status: String!): PurchaseOrder
        receivePurchaseOrder(id: ID!, lines: JSON!, reference: String!, idempotencyKey: String!, currencyCode: String): JSON
        countIngredientStock(ingredientId: ID!, counted: Float!, expectedStock: Float!, reason: String!, idempotencyKey: String!): JSON
        recoverCheckoutPayment(paymentSessionId: ID!): RestaurantOrder
        openRestaurantBusinessDay(openingFloat: Int!, cutoffMinutes: Int, idempotencyKey: String!): String
        recordRestaurantCashMovement(id: String!, direction: String!, amount: Int!, reason: String!, idempotencyKey: String!): JSON
        closeRestaurantBusinessDay(id: String!, countedCash: Int!, reason: String!): JSON
        recordRestaurantSettlement(id: String!, reference: String!, method: String!, gross: Int!, fees: Int!, net: Int!, reason: String!): JSON
        updateActiveUser(data: UserUpdateProfileInput!): User
        createActiveCart(orderType: String): Cart
        addActiveCartItem(cartId: ID!, input: ActiveCartItemInput!): Cart
        updateActiveCart(cartId: ID!, data: ActiveCartUpdateInput!): Cart
        createGuestReservation(date: String!, startsAt: String!, partySize: Int!, name: String!, email: String!, phone: String!, notes: String): JSON
        startGiftCardPurchase(amount: Int!, purchaserEmail: String!, recipientName: String, recipientEmail: String, message: String): JSON
        completeGiftCardPurchase(paymentIntentId: String!): JSON
        applyPromoCode(cartId: ID!, code: String!): JSON
        removePromoCode(cartId: ID!): JSON
        updateCartItemQuantity(cartItemId: ID!, quantity: Int!): Cart
        removeCartItem(cartItemId: ID!): Cart

        processPayment(
          orderId: String!
          amount: Int
          paymentMethod: String!
          tipAmount: Int
          idempotencyKey: String!
        ): ProcessPaymentResult

        setGiftCardStatus(giftCardId: ID!, isDisabled: Boolean!, reason: String): GiftCard

        redeemGiftCard(
          orderId: String!
          code: String!
          tipAmount: Int
          idempotencyKey: String!
        ): GiftCardRedemptionResult

        refundPayment(
          paymentId: ID!
          amount: Int
          reason: String!
          idempotencyKey: String!
          managerApproval: Boolean @deprecated(reason: "Caller assertions do not constitute approval")
          managerApprovalId: ID
        ): RefundPaymentResult

        capturePayment(
          paymentIntentId: String!
        ): CapturePaymentResult

        reconcilePayment(paymentId: ID!): CapturePaymentResult
        cancelPaymentAttempt(paymentId: ID!): CapturePaymentResult

        mergeChecks(orderId: ID!, sourceOrderId: ID!): SplitCheckResult
        splitCheckByItem(
          orderId: String!
          itemIds: [String!]!
        ): SplitCheckResult

        splitCheckBySeat(orderId: ID!, idempotencyKey: String!): SplitCheckResult
        recombineEqualChecks(orderId: ID!): SplitCheckResult
        splitCheckByGuest(
          orderId: String!
          guestCount: Int!
          idempotencyKey: String!
        ): SplitCheckResult

        voidOrderItem(
          orderItemId: String!
          reason: String!
          managerApproval: Boolean @deprecated(reason: "Caller assertions do not constitute approval")
          managerId: String @deprecated(reason: "Use managerApprovalId")
          managerApprovalId: ID
          idempotencyKey: String
        ): VoidCompResult

        compOrderItem(
          orderItemId: String!
          reason: String!
          compAmount: Int
          managerApproval: Boolean @deprecated(reason: "Caller assertions do not constitute approval")
          managerId: String @deprecated(reason: "Use managerApprovalId")
          managerApprovalId: ID
          idempotencyKey: String
        ): VoidCompResult

        voidOrder(
          orderId: String!
          reason: String!
          managerApproval: Boolean @deprecated(reason: "Caller assertions do not constitute approval")
          managerId: String @deprecated(reason: "Use managerApprovalId")
          managerApprovalId: ID
          idempotencyKey: String
        ): VoidCompResult

        requestManagerApproval(
          actionType: String!
          targetId: ID!
          reason: String!
          amount: Int
        ): ManagerApprovalResult

        approveManagerApproval(approvalId: ID!): ManagerApprovalResult

        initiatePaymentSession(
          cartId: ID!
          paymentProviderId: String!
        ): InitiatePaymentSessionResult

        completeActiveCart(
          cartId: ID!
          paymentSessionId: ID
        ): RestaurantOrder

        transitionRestaurantOrder(
          orderId: ID!
          status: String!
          reason: String
        ): RestaurantOrder

        createPOSOrder(
          idempotencyKey: String!
          orderType: String!
          guestCount: Int
          tableIds: [ID!]
          isUrgent: Boolean
          specialInstructions: String
          items: [POSOrderItemInput!]!
          scheduledFor: String
          customerName: String
          customerPhone: String
        ): RestaurantOrder

        addServiceFloorItem(
          idempotencyKey: String!
          orderId: ID
          tableId: ID!
          menuItemId: ID!
          quantity: Int!
          courseNumber: Int
          seatNumber: Int
          specialInstructions: String
          modifierIds: [ID!]
        ): RestaurantOrder

        updateServiceFloorItem(
          orderItemId: ID!
          quantity: Int
          courseNumber: Int
          seatNumber: Int
          specialInstructions: String
          voidReason: String
          managerApprovalId: ID
        ): RestaurantOrder

        updateServiceFloorTableStatus(
          tableId: ID!
          status: String!
        ): ServiceFloorMutationResult

        updateServiceFloorCheckStatus(
          orderId: ID!
          action: String!
        ): ServiceFloorMutationResult

        createWaitlistGuest(
          customerName: String!
          phoneNumber: String!
          partySize: Int!
          quotedWaitTime: Int
          notes: String
        ): WaitlistMutationResult

        updateWaitlistStatus(
          contactConfirmed: Boolean
          entryId: ID!
          action: String!
          tableId: ID
        ): WaitlistMutationResult

        upsertReservation(
          reservationId: ID
          customerName: String!
          customerPhone: String
          customerEmail: String
          reservationDate: String!
          partySize: Int!
          duration: Int
          status: String
          specialRequests: String
          assignedTableId: ID
        ): ReservationMutationResult

        updateReservationStatus(
          reservationId: ID!
          action: String!
          tableId: ID
        ): ReservationMutationResult

        upsertShift(
          shiftId: ID
          staffId: ID
          role: String!
          startTime: String!
          endTime: String!
          hourlyRate: String
        ): ShiftMutationResult

        updateShiftStatus(
          shiftId: ID!
          action: String!
        ): ShiftMutationResult

        createTipPoolLedger(
          date: String!
          tipPoolType: String!
          cashTips: String!
          creditTips: String!
          sourceNote: String!
          individualStaffId: ID
        ): TipPoolMutationResult

        updateTipPoolStatus(
          tipPoolId: ID!
          action: String!
          payoutReference: String
        ): TipPoolMutationResult

        adjustInventory(
          ingredientId: ID!
          quantity: String!
          reason: String!
          idempotencyKey: String!
        ): WasteMutationResult

        recordWaste(
          ingredientId: ID!
          quantity: String!
          reason: String!
          notes: String
          idempotencyKey: String!
        ): WasteMutationResult

        reverseWaste(
          wasteLogId: ID!
          reason: String!
          idempotencyKey: String!
        ): WasteMutationResult

        reconcileOrderInventory(orderId: ID!): InventoryReconciliationResult

        transferTable(
          orderId: String!
          fromTableId: String!
          toTableId: String!
        ): TableManagementResult

        combineTables(
          orderId: String!
          tableIds: [String!]!
        ): TableManagementResult

        fireCourse(
          courseId: String!
        ): CourseManagementResult

        recallCourse(
          courseId: String!
        ): CourseManagementResult

        syncKitchenTickets: SyncKitchenTicketsResult
        releaseScheduledOrders: Int!

        updateKitchenTicketStatus(
          ticketId: String!
          status: String!
        ): KitchenTicketMutationResult

        fulfillKitchenTicketItem(
          ticketId: String!
          itemId: String!
          fulfilled: Boolean!
        ): KitchenTicketMutationResult

        handlePaymentProviderWebhook(
          providerCode: String!
          event: JSON!
          headers: JSON!
          rawBody: String
        ): HandleWebhookResult
        retryVerifiedRefundWebhookEvent(eventId: ID!): JSON!
      }

      type ProcessPaymentResult {
        success: Boolean!
        paymentId: String
        clientSecret: String
        amount: Int
        remainingBalance: Int
        error: String
      }

      type GiftCardRedemptionResult {
        success: Boolean!
        paymentId: String
        amount: Int!
        remainingBalance: Int!
        error: String
      }

      type RefundPaymentResult {
        success: Boolean!
        refundId: ID
        status: String
        error: String
      }

      type CapturePaymentResult {
        success: Boolean!
        status: String
        error: String
      }

      type GetPaymentStatusResult {
        status: String
        amount: Int
        error: String
      }

      type SplitCheckResult {
        success: Boolean!
        newOrderIds: [String!]!
        error: String
      }

      type VoidCompResult {
        success: Boolean!
        requiresManagerApproval: Boolean!
        adjustedAmount: Int
        error: String
      }

      type ManagerApprovalResult {
        id: ID
        status: String
        actionType: String
        targetId: ID
        expiresAt: String
        error: String
      }

      input POSOrderItemInput {
        menuItemId: ID!
        quantity: Int!
        courseNumber: Int
        modifierIds: [ID!]
        specialInstructions: String
      }

      type InitiatePaymentSessionResult {
        id: ID!
        data: JSON
        amount: Int
      }

      type TableManagementResult {
        success: Boolean!
        error: String
      }

      type ServiceFloorMutationResult {
        success: Boolean!
        error: String
      }

      type WaitlistMutationResult {
        success: Boolean!
        error: String
      }

      type ReservationMutationResult {
        success: Boolean!
        error: String
      }

      type ShiftMutationResult {
        success: Boolean!
        error: String
      }

      type TipPoolMutationResult {
        success: Boolean!
        error: String
      }

      type WasteMutationResult {
        success: Boolean!
        wasteLogId: ID
        error: String
      }

      type InventoryReconciliationResult {
        success: Boolean!
        created: Int!
        error: String
      }

      type CourseManagementResult {
        success: Boolean!
        error: String
      }

      type SyncKitchenTicketsResult {
        success: Boolean!
        created: Int!
        updated: Int!
        error: String
      }

      type KitchenTicketMutationResult {
        success: Boolean!
        error: String
      }

      type HandleWebhookResult {
        success: Boolean!
        error: String
      }
    `,
    resolvers: {
      Query: {
        previewRestaurantCampaign,
        restaurantPurchaseEvidence,
        restaurantIngredientLots,
        restaurantCheckAllocation,
        restaurantOperationsRecovery,
        restaurantAttendance,
        previewRestaurantTipPool,
        exportMyRestaurantData,
        restaurantPrivacyRequests,
        restaurantNotifications,
        restaurantBusinessDays,
        restaurantBusinessDay,
        redirectToInit: redirectToInit_default,
        getPaymentStatus: getPaymentStatus2,
        activeCart,
        activeCartPaymentProviders,
        getCustomerOrder,
        getCustomerOrders,
        unplacedCheckoutAttempts,
        lookupGiftCard,
        reservationAvailability,
        lookupGiftCardBalance,
        lookupGuestOrder,
        cartPromo
      },
      Mutation: {
        createGuestReservation,
        startGiftCardPurchase,
        completeGiftCardPurchase,
        applyPromoCode,
        removePromoCode,
        createRestaurantCampaign,
        dispatchRestaurantCampaign,
        recordRestaurantPurchaseInvoice,
        recordRestaurantPurchaseCredit,
        setRestaurantLotHold,
        transferRestaurantStock,
        retryRestaurantOperations,
        reviewLegacyRestaurantRecipes,
        recordRestaurantAttendance,
        requestRestaurantTimeCorrection,
        approveRestaurantTimeCorrection,
        setRestaurantTableCapacity,
        deleteUnusedRestaurantTable,
        reconcileRefund: reconcileRefundMutation,
        recordMyRestaurantPrivacy,
        resolveRestaurantPrivacyRequest,
        cancelCheckoutPaymentSession,
        sendRestaurantNotification,
        acknowledgeRestaurantNotification,
        ensureRestaurantOnboardingRecord: ensureOnboardingRecord,
        issueGiftCard,
        transitionPurchaseOrder,
        receivePurchaseOrder,
        countIngredientStock,
        recoverCheckoutPayment,
        openRestaurantBusinessDay,
        recordRestaurantCashMovement,
        closeRestaurantBusinessDay,
        recordRestaurantSettlement,
        updateActiveUser: updateActiveUser_default,
        createActiveCart,
        addActiveCartItem: addActiveCartItemTransactional,
        updateActiveCart: updateActiveCartTransactional,
        updateCartItemQuantity: updateCartItemQuantityTransactional,
        removeCartItem: removeCartItemTransactional,
        processPayment,
        setGiftCardStatus,
        redeemGiftCard,
        refundPayment: refundPayment2,
        requestManagerApproval: requestManagerApproval2,
        approveManagerApproval: approveManagerApproval2,
        capturePayment: capturePaymentMutation,
        reconcilePayment: reconcilePaymentMutation,
        cancelPaymentAttempt: cancelPaymentAttemptMutation,
        mergeChecks,
        splitCheckByItem,
        splitCheckByGuest,
        splitCheckBySeat,
        recombineEqualChecks,
        voidOrderItem,
        compOrderItem,
        voidOrder,
        initiatePaymentSession,
        completeActiveCart,
        transitionRestaurantOrder,
        createPOSOrder,
        addServiceFloorItem,
        updateServiceFloorItem,
        updateServiceFloorTableStatus,
        updateServiceFloorCheckStatus,
        createWaitlistGuest: createWaitlistEntry,
        updateWaitlistStatus,
        upsertReservation,
        updateReservationStatus,
        upsertShift,
        updateShiftStatus,
        createTipPoolLedger,
        updateTipPoolStatus,
        adjustInventory,
        recordWaste,
        reverseWaste,
        reconcileOrderInventory,
        transferTable,
        combineTables,
        fireCourse,
        recallCourse,
        syncKitchenTickets,
        releaseScheduledOrders,
        updateKitchenTicketStatus,
        fulfillKitchenTicketItem,
        handlePaymentProviderWebhook,
        retryVerifiedRefundWebhookEvent: retryVerifiedRefundWebhook
      }
    }
  });
}

// features/keystone/lib/mail.ts
var import_nodemailer2 = require("nodemailer");

// features/keystone/lib/email-layout.ts
var SUPPORT_EMAIL = "hello@restaurant.openship.org";
var FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
var C = {
  canvas: "#f4f4f5",
  card: "#ffffff",
  text: "#18181b",
  muted: "#52525b",
  subtle: "#71717a",
  line: "#e4e4e7",
  panel: "#fafafa",
  button: "#18181b",
  buttonText: "#ffffff",
  link: "#18181b"
};
var escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function storeNameFromEnv(fallback = "Restaurant") {
  const match = /^\s*"?([^"<]+?)"?\s*</.exec(process.env.SMTP_FROM || "");
  return match?.[1]?.trim() || fallback;
}
var p = (html, style = "") => `<p class="em-text" style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:24px;color:${C.text};${style}">${html}</p>`;
var emailParagraph = p;
var emailMuted = (html) => `<p class="em-muted" style="margin:0 0 16px;font-family:${FONT};font-size:14px;line-height:22px;color:${C.muted};">${html}</p>`;
function emailButton(label, href) {
  return `<table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:8px 0 24px;">
<tr><td class="em-btn" align="center" bgcolor="${C.button}" style="border-radius:8px;background:${C.button};">
<a class="em-btn-a" href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;line-height:20px;color:${C.buttonText};text-decoration:none;border-radius:8px;">${escapeHtml(label)}</a>
</td></tr></table>`;
}
function emailLayout(input) {
  const store = escapeHtml(input.storeName || storeNameFromEnv());
  const support = escapeHtml(input.supportEmail || SUPPORT_EMAIL);
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(input.title)}</title>
<style>
:root { color-scheme: light dark; supported-color-schemes: light dark; }
body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
a { color:${C.link}; }
@media (max-width: 620px) { .em-pad { padding-left:20px !important; padding-right:20px !important; } }
@media (prefers-color-scheme: dark) {
  .em-canvas { background:#09090b !important; }
  .em-card { background:#18181b !important; border-color:#27272a !important; }
  .em-text { color:#fafafa !important; }
  .em-muted { color:#a1a1aa !important; }
  .em-line { border-color:#3f3f46 !important; }
  .em-panel { background:#27272a !important; border-color:#3f3f46 !important; color:#fafafa !important; }
  .em-btn { background:#fafafa !important; }
  .em-btn-a { color:#18181b !important; }
  .em-link { color:#fafafa !important; }
}
[data-ogsc] .em-text { color:#fafafa !important; }
[data-ogsc] .em-muted { color:#a1a1aa !important; }
[data-ogsb] .em-canvas { background:#09090b !important; }
[data-ogsb] .em-card { background:#18181b !important; }
</style>
</head>
<body class="em-canvas" style="margin:0;padding:0;background:${C.canvas};">
${input.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(input.preheader)}</div>` : ""}
<table role="presentation" class="em-canvas" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="${C.canvas}" style="background:${C.canvas};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:600px;">
<tr><td class="em-pad" style="padding:8px 32px 20px;font-family:${FONT};font-size:18px;line-height:24px;font-weight:700;letter-spacing:-0.01em;"><span class="em-text" style="color:${C.text};">${store}</span></td></tr>
<tr><td class="em-card" bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:12px;">
<table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
<tr><td class="em-pad" style="padding:32px 32px 16px;">
<h1 class="em-text" style="margin:0 0 16px;font-family:${FONT};font-size:24px;line-height:32px;font-weight:700;letter-spacing:-0.02em;color:${C.text};">${escapeHtml(input.title)}</h1>
${input.body}
</td></tr>
</table>
</td></tr>
<tr><td class="em-pad" style="padding:20px 32px 8px;font-family:${FONT};font-size:13px;line-height:20px;color:${C.subtle};">
<span class="em-muted" style="color:${C.subtle};">${input.footerNote ? `${input.footerNote}<br>` : ""}Questions? Email <a class="em-link" href="mailto:${support}" style="color:${C.muted};text-decoration:underline;">${support}</a>.<br>${store}</span>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// features/keystone/lib/mail.ts
function getBaseUrlForEmails() {
  if (process.env.SMTP_STORE_LINK) {
    return process.env.SMTP_STORE_LINK;
  }
  console.warn("SMTP_STORE_LINK not set. Please add SMTP_STORE_LINK to your environment variables for email links to work properly.");
  return "";
}
var transport = (0, import_nodemailer2.createTransport)({
  // @ts-ignore
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});
function passwordResetEmail({ url }) {
  return emailLayout({
    preheader: "Use this link to choose a new password.",
    title: "Reset your password",
    body: `${emailParagraph("We received a request to reset the password for your account. Use the button below to choose a new one.")}
${emailButton("Reset password", url)}
${emailMuted("If you did not request this, you can safely ignore this email. Your password will not change.")}`
  });
}
async function sendPasswordResetEmail(resetToken, to, baseUrl) {
  const frontendUrl = baseUrl || getBaseUrlForEmails();
  const info = await transport.sendMail({
    to,
    from: process.env.SMTP_FROM,
    subject: "Your password reset token!",
    html: passwordResetEmail({
      url: `${frontendUrl}/dashboard/reset?token=${resetToken}`
    })
  });
  if (process.env.MAIL_USER?.includes("ethereal.email")) {
    console.log(`\u{1F4E7} Message Sent!  Preview it at ${(0, import_nodemailer2.getTestMessageUrl)(info)}`);
  }
}

// features/keystone/index.ts
init_access();
var import_iron = __toESM(require("@hapi/iron"));
var cookie2 = __toESM(require("cookie"));

// features/keystone/utils/requestAuthentication.ts
init_apiKeyPolicy();
var bcrypt = require("bcryptjs");
async function refreshHumanSession(context, session) {
  if (session?.listKey !== "User" || !session.itemId || session.apiKeyId || session.apiKeyScopes) return void 0;
  const user = await context.sudo().db.User.findOne({ where: { id: session.itemId } });
  return user?.isActive === true ? session : void 0;
}
async function authenticateApiKey(context, token, now = Date.now()) {
  if (!/^of_[A-Za-z0-9_-]{32,128}$/.test(token)) return void 0;
  const keys = await context.sudo().db.ApiKey.findMany({
    where: { tokenPreview: { equals: `${token.slice(0, 12)}...` }, status: { equals: "active" } },
    take: 10
  });
  for (const key of keys) {
    if (!apiKeyIsUsable(key, context.req, now) || typeof key.tokenSecret !== "string") continue;
    if (!await bcrypt.compare(token, key.tokenSecret)) continue;
    const user = await context.sudo().db.User.findOne({ where: { id: key.userId } });
    if (user?.isActive !== true) return void 0;
    await context.prisma.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date(now) } });
    return { listKey: "User", itemId: user.id, apiKeyId: key.id, apiKeyScopes: key.scopes };
  }
  return void 0;
}

// features/keystone/database-url.ts
var POOL_SIZES = { web: 15, worker: 5 };
var OVERRIDE_ENV = {
  web: "DATABASE_CONNECTION_LIMIT",
  worker: "DATABASE_CONNECTION_LIMIT_WORKER"
};
function pooledDatabaseUrl(url, role = "web") {
  if (!url || !/^postgres(ql)?:\/\//.test(url)) return url;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.searchParams.has("connection_limit")) return url;
  const override = Number(process.env[OVERRIDE_ENV[role]]);
  parsed.searchParams.set("connection_limit", String(Number.isInteger(override) && override > 0 ? override : POOL_SIZES[role]));
  return parsed.toString();
}

// features/keystone/lib/keystonePrismaErrors.ts
var RAW_METHOD = /^\$(queryRaw|executeRaw|queryRawUnsafe|executeRawUnsafe|queryRawTyped|runCommandRaw)$/;
var clients = /* @__PURE__ */ new WeakMap();
var delegates = /* @__PURE__ */ new WeakMap();
function isKeystonePrismaError(value) {
  return value instanceof Error && value.extensions?.code === "KS_PRISMA_ERROR";
}
function rethrowKeystonePrismaError(value) {
  if (!isKeystonePrismaError(value)) return value;
  const prisma = value.extensions.prisma ?? {};
  throw Object.assign(value, { code: prisma.code, meta: prisma.meta, clientVersion: prisma.clientVersion });
}
function throwing(result2) {
  if (!result2 || typeof result2.then !== "function") return rethrowKeystonePrismaError(result2);
  const settled = () => result2.then(rethrowKeystonePrismaError);
  return new Proxy(result2, {
    get(target, key) {
      if (key === "then") return (ok, fail) => settled().then(ok, fail);
      if (key === "catch") return (fail) => settled().catch(fail);
      if (key === "finally") return (done) => settled().finally(done);
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    }
  });
}
function throwingDelegate(delegate) {
  const cached = delegates.get(delegate);
  if (cached) return cached;
  const wrapped = new Proxy(delegate, {
    get(target, key) {
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? (...args) => throwing(value.apply(target, args)) : value;
    }
  });
  delegates.set(delegate, wrapped);
  return wrapped;
}
function throwKeystonePrismaErrors(client) {
  const cached = clients.get(client);
  if (cached) return cached;
  const wrapped = new Proxy(client, {
    get(target, key) {
      const value = Reflect.get(target, key, target);
      if (key === "$transaction" && typeof value === "function") {
        return (work, ...options) => {
          if (typeof work === "function") return value.call(target, (tx) => work(throwKeystonePrismaErrors(tx)), ...options);
          return Promise.resolve(value.call(target, work, ...options)).then((results) => Array.isArray(results) ? results.map(rethrowKeystonePrismaError) : results);
        };
      }
      if (key === "$extends" && typeof value === "function") return (...args) => throwKeystonePrismaErrors(value.apply(target, args));
      if (typeof key === "string" && RAW_METHOD.test(key) && typeof value === "function") return (...args) => throwing(value.apply(target, args));
      if (typeof value === "function") return value.bind(target);
      if (typeof key === "string" && !key.startsWith("$") && value && typeof value === "object" && typeof value.findFirst === "function") return throwingDelegate(value);
      return value;
    }
  });
  clients.set(client, wrapped);
  return wrapped;
}

// features/keystone/index.ts
var runtimeConfig = getRuntimeConfig();
var { databaseURL, sessionSecret } = runtimeConfig;
var {
  bucketName,
  region,
  accessKeyId,
  secretAccessKey,
  endpoint
} = runtimeConfig.storage;
var sessionConfig = {
  maxAge: 60 * 60 * 24 * 360,
  secret: sessionSecret
};
function statelessSessions({
  secret,
  maxAge = 60 * 60 * 24 * 360,
  path: path3 = "/",
  secure = process.env.NODE_ENV === "production",
  ironOptions = import_iron.default.defaults,
  domain,
  sameSite = "lax",
  cookieName = "keystonejs-session"
}) {
  if (!secret) {
    throw new Error("You must specify a session secret to use sessions");
  }
  if (secret.length < 32) {
    throw new Error("The session secret must be at least 32 characters long");
  }
  return {
    async get({ context }) {
      if (!context?.req) return;
      const authHeader = context.req.headers.authorization;
      if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        const accessToken = authHeader.slice(7);
        try {
          if (accessToken.startsWith("of_")) return await authenticateApiKey(context, accessToken);
          return await refreshHumanSession(context, await import_iron.default.unseal(accessToken, secret, ironOptions));
        } catch {
          return void 0;
        }
      }
      const cookies = cookie2.parse(context.req.headers.cookie || "");
      const token = cookies[cookieName];
      if (!token) return;
      try {
        return await refreshHumanSession(context, await import_iron.default.unseal(token, secret, ironOptions));
      } catch {
        return void 0;
      }
    },
    async end({ context }) {
      if (!context?.res) return;
      context.res.setHeader(
        "Set-Cookie",
        cookie2.serialize(cookieName, "", {
          maxAge: 0,
          expires: /* @__PURE__ */ new Date(),
          httpOnly: true,
          secure,
          path: path3,
          sameSite,
          domain
        })
      );
    },
    async start({ context, data }) {
      if (!context?.res) return;
      const sealedData = await import_iron.default.seal(data, secret, {
        ...ironOptions,
        ttl: maxAge * 1e3
      });
      context.res.setHeader(
        "Set-Cookie",
        cookie2.serialize(cookieName, sealedData, {
          maxAge,
          expires: new Date(Date.now() + maxAge * 1e3),
          httpOnly: true,
          secure,
          path: path3,
          sameSite,
          domain
        })
      );
      return sealedData;
    }
  };
}
var { withAuth } = (0, import_auth.createAuth)({
  listKey: "User",
  identityField: "email",
  secretField: "password",
  initFirstItem: {
    fields: ["name", "email", "password"],
    itemData: {
      role: {
        create: {
          name: "Admin",
          canAccessDashboard: true,
          canReadOrders: true,
          canManageOrders: true,
          canReadPayments: true,
          canManagePayments: true,
          canReadProducts: true,
          canManageProducts: true,
          canReadCart: true,
          canManageCart: true,
          canReadInventory: true,
          canManageInventory: true,
          canReadUsers: true,
          canManageUsers: true,
          canSeeOtherPeople: true,
          canEditOtherPeople: true,
          canManagePeople: true,
          canReadRoles: true,
          canManageRoles: true,
          canReadKitchen: true,
          canManageKitchen: true,
          canReadTables: true,
          canManageTables: true,
          canReadStaff: true,
          canManageStaff: true,
          canManageSettings: true,
          canManageOnboarding: true,
          canReadVendors: true,
          canManageVendors: true,
          canReadGiftCards: true,
          canManageGiftCards: true,
          canReadDiscounts: true,
          canManageDiscounts: true
        }
      }
    }
  },
  passwordResetLink: {
    async sendToken(args) {
      await sendPasswordResetEmail(args.token, args.identity);
    }
  },
  sessionData: `
    id
    isActive
    name
    email
    role {
      id
      name
      canAccessDashboard
      canReadOrders
      canManageOrders
      canReadPayments
      canManagePayments
      canReadProducts
      canManageProducts
      canReadCart
      canManageCart
      canReadInventory
      canManageInventory
      canReadUsers
      canManageUsers
      canSeeOtherPeople
      canEditOtherPeople
      canManagePeople
      canReadRoles
      canManageRoles
      canReadKitchen
      canManageKitchen
      canReadTables
      canManageTables
      canReadStaff
      canManageStaff
      canManageSettings
      canManageOnboarding
      canReadVendors
      canManageVendors
      canReadGiftCards
      canManageGiftCards
      canReadDiscounts
      canManageDiscounts
    }
  `
});
var keystone_default = withAuth(
  (0, import_core52.config)({
    db: {
      provider: "postgresql",
      url: pooledDatabaseUrl(databaseURL),
      // Keystone returns failed queries as values; this makes them throw so transactions roll back.
      extendPrismaClient: throwKeystonePrismaErrors
    },
    lists: models,
    storage: {
      // Meal photos go to S3 when it is configured; otherwise they are kept on this server and
      // served from /api/media/images, so the admin can upload photos with no extra setup.
      my_images: hasS3() ? {
        kind: "s3",
        type: "image",
        bucketName,
        region,
        accessKeyId,
        secretAccessKey,
        endpoint,
        signed: { expiry: 5e3 },
        forcePathStyle: s3ForcePathStyle(endpoint)
      } : {
        kind: "local",
        type: "image",
        generateUrl: (file) => `/api/media/images${file}`,
        serverRoute: null,
        storagePath: import_node_path2.default.join(mediaRoot(), "images")
      }
    },
    ui: {
      isAccessAllowed: ({ session }) => permissions.canAccessDashboard({ session }),
      basePath: "/dashboard"
    },
    session: statelessSessions(sessionConfig),
    graphql: {
      extendGraphqlSchema
    }
  })
);

// keystone.ts
var keystone_default2 = keystone_default;
//# sourceMappingURL=config.js.map
