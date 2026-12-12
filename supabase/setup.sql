-- Healthy Foods: database setup for a NEW, empty Supabase project.
-- Paste all of this into Supabase > SQL Editor and press Run. Run it once only.
-- Generated from the migrations folder by scripts/supabase-setup-sql.mjs.

CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum"              VARCHAR(64) NOT NULL,
    "finished_at"           TIMESTAMPTZ,
    "migration_name"        VARCHAR(255) NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        TIMESTAMPTZ,
    "started_at"            TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count"   INTEGER NOT NULL DEFAULT 0
);

-- ===== 20260102050256_initial_migration =====
-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "password" TEXT NOT NULL,
    "role" TEXT,
    "employeeId" TEXT NOT NULL DEFAULT '',
    "staffRole" TEXT,
    "hireDate" TIMESTAMP(3),
    "hourlyRate" DECIMAL(10,2),
    "pin" TEXT NOT NULL DEFAULT '',
    "staffPermissions" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "onboardingStatus" TEXT DEFAULT 'not_started',
    "photo_id" TEXT,
    "photo_filesize" INTEGER,
    "photo_width" INTEGER,
    "photo_height" INTEGER,
    "photo_extension" TEXT,
    "emergencyContactName" TEXT NOT NULL DEFAULT '',
    "emergencyContactPhone" TEXT NOT NULL DEFAULT '',
    "certifications" JSONB,
    "passwordResetToken" TEXT,
    "passwordResetIssuedAt" TIMESTAMP(3),
    "passwordResetRedeemedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "canCreateTodos" BOOLEAN NOT NULL DEFAULT false,
    "canManageAllTodos" BOOLEAN NOT NULL DEFAULT false,
    "canSeeOtherPeople" BOOLEAN NOT NULL DEFAULT false,
    "canEditOtherPeople" BOOLEAN NOT NULL DEFAULT false,
    "canManagePeople" BOOLEAN NOT NULL DEFAULT false,
    "canManageRoles" BOOLEAN NOT NULL DEFAULT false,
    "canManageOnboarding" BOOLEAN NOT NULL DEFAULT true,
    "canAccessDashboard" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Section" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Floor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "level" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Floor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Table" (
    "id" TEXT NOT NULL,
    "tableNumber" TEXT NOT NULL DEFAULT '',
    "capacity" INTEGER NOT NULL DEFAULT 4,
    "status" TEXT DEFAULT 'available',
    "shape" TEXT DEFAULT 'rectangle',
    "positionX" DOUBLE PRECISION DEFAULT 0,
    "positionY" DOUBLE PRECISION DEFAULT 0,
    "metadata" JSONB,
    "floor" TEXT,
    "section" TEXT,

    CONSTRAINT "Table_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "icon" TEXT NOT NULL DEFAULT '🍽️',
    "description" TEXT NOT NULL DEFAULT '',
    "mealPeriods" JSONB NOT NULL DEFAULT '["all_day"]',
    "sortOrder" INTEGER DEFAULT 0,

    CONSTRAINT "MenuCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "image_id" TEXT,
    "image_filesize" INTEGER,
    "image_width" INTEGER,
    "image_height" INTEGER,
    "image_extension" TEXT,
    "description" JSONB NOT NULL DEFAULT '[{"type":"paragraph","children":[{"text":""}]}]',
    "price" DECIMAL(10,2) NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "popular" BOOLEAN NOT NULL DEFAULT false,
    "prepTime" INTEGER DEFAULT 15,
    "calories" INTEGER,
    "kitchenStation" TEXT DEFAULT 'grill',
    "allergens" JSONB NOT NULL DEFAULT '[]',
    "dietaryFlags" JSONB NOT NULL DEFAULT '[]',
    "mealPeriods" JSONB NOT NULL DEFAULT '["all_day"]',
    "category" TEXT,

    CONSTRAINT "MenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuItemModifier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "modifierGroup" TEXT DEFAULT 'addons',
    "modifierGroupLabel" TEXT NOT NULL DEFAULT '',
    "required" BOOLEAN NOT NULL DEFAULT false,
    "minSelections" INTEGER DEFAULT 0,
    "maxSelections" INTEGER DEFAULT 1,
    "priceAdjustment" DECIMAL(10,2) DEFAULT 0.00,
    "calories" INTEGER,
    "defaultSelected" BOOLEAN NOT NULL DEFAULT false,
    "menuItem" TEXT,

    CONSTRAINT "MenuItemModifier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RestaurantOrder" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL DEFAULT '',
    "orderType" TEXT DEFAULT 'dine_in',
    "orderSource" TEXT DEFAULT 'pos',
    "status" TEXT DEFAULT 'open',
    "guestCount" INTEGER DEFAULT 1,
    "specialInstructions" TEXT NOT NULL DEFAULT '',
    "subtotal" DECIMAL(10,2) DEFAULT 0.00,
    "tax" DECIMAL(10,2) DEFAULT 0.00,
    "tip" DECIMAL(10,2) DEFAULT 0.00,
    "discount" DECIMAL(10,2) DEFAULT 0.00,
    "total" DECIMAL(10,2) DEFAULT 0.00,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "table" TEXT,
    "server" TEXT,
    "createdBy" TEXT,

    CONSTRAINT "RestaurantOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price" DECIMAL(10,2) NOT NULL,
    "specialInstructions" TEXT NOT NULL DEFAULT '',
    "courseNumber" INTEGER DEFAULT 1,
    "seatNumber" INTEGER,
    "sentToKitchen" TIMESTAMP(3),
    "order" TEXT,
    "menuItem" TEXT,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reservation" (
    "id" TEXT NOT NULL,
    "customerName" TEXT NOT NULL DEFAULT '',
    "customerPhone" TEXT NOT NULL DEFAULT '',
    "customerEmail" TEXT NOT NULL DEFAULT '',
    "reservationDate" TIMESTAMP(3) NOT NULL,
    "partySize" INTEGER NOT NULL DEFAULT 2,
    "duration" INTEGER DEFAULT 90,
    "status" TEXT DEFAULT 'pending',
    "specialRequests" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "assignedTable" TEXT,

    CONSTRAINT "Reservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "paymentMethod" TEXT DEFAULT 'credit_card',
    "stripePaymentIntentId" TEXT NOT NULL DEFAULT '',
    "stripeChargeId" TEXT NOT NULL DEFAULT '',
    "stripeRefundId" TEXT NOT NULL DEFAULT '',
    "cardLast4" TEXT NOT NULL DEFAULT '',
    "cardBrand" TEXT NOT NULL DEFAULT '',
    "tipAmount" DECIMAL(10,2) DEFAULT 0.00,
    "isSplitPayment" BOOLEAN NOT NULL DEFAULT false,
    "splitPaymentIndex" INTEGER,
    "splitTotal" INTEGER,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "errorMessage" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "order" TEXT,
    "processedBy" TEXT,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KitchenStation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "displayOrder" INTEGER DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "KitchenStation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrepStation" (
    "id" TEXT NOT NULL,
    "menuItem" TEXT,
    "station" TEXT,
    "preparationTime" INTEGER DEFAULT 15,

    CONSTRAINT "PrepStation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KitchenTicket" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "priority" INTEGER DEFAULT 0,
    "items" JSONB,
    "firedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "servedAt" TIMESTAMP(3),
    "order" TEXT,
    "station" TEXT,
    "preparedBy" TEXT,

    CONSTRAINT "KitchenTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "contact" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "paymentTerms" TEXT NOT NULL DEFAULT '',
    "leadTime" INTEGER,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryLocation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "InventoryLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ingredient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "unit" TEXT NOT NULL DEFAULT 'lb',
    "category" TEXT,
    "currentStock" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    "parLevel" DECIMAL(10,2),
    "reorderPoint" DECIMAL(10,2),
    "reorderQuantity" DECIMAL(10,2),
    "costPerUnit" DECIMAL(10,2),
    "expirationDate" TIMESTAMP(3),
    "sku" TEXT NOT NULL DEFAULT '',
    "vendor" TEXT,
    "location" TEXT,

    CONSTRAINT "Ingredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "quantity" DECIMAL(10,2) NOT NULL,
    "reason" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "ingredient" TEXT,
    "createdBy" TEXT,
    "order" TEXT,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_OrderItem_appliedModifiers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_KitchenStation_assignedStaff" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_employeeId_key" ON "User"("employeeId");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Section_name_key" ON "Section"("name");

-- CreateIndex
CREATE INDEX "Table_tableNumber_idx" ON "Table"("tableNumber");

-- CreateIndex
CREATE INDEX "Table_floor_idx" ON "Table"("floor");

-- CreateIndex
CREATE INDEX "Table_section_idx" ON "Table"("section");

-- CreateIndex
CREATE INDEX "MenuItem_category_idx" ON "MenuItem"("category");

-- CreateIndex
CREATE INDEX "MenuItemModifier_menuItem_idx" ON "MenuItemModifier"("menuItem");

-- CreateIndex
CREATE UNIQUE INDEX "RestaurantOrder_orderNumber_key" ON "RestaurantOrder"("orderNumber");

-- CreateIndex
CREATE INDEX "RestaurantOrder_table_idx" ON "RestaurantOrder"("table");

-- CreateIndex
CREATE INDEX "RestaurantOrder_server_idx" ON "RestaurantOrder"("server");

-- CreateIndex
CREATE INDEX "RestaurantOrder_createdBy_idx" ON "RestaurantOrder"("createdBy");

-- CreateIndex
CREATE INDEX "OrderItem_order_idx" ON "OrderItem"("order");

-- CreateIndex
CREATE INDEX "OrderItem_menuItem_idx" ON "OrderItem"("menuItem");

-- CreateIndex
CREATE INDEX "Reservation_assignedTable_idx" ON "Reservation"("assignedTable");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_stripePaymentIntentId_key" ON "Payment"("stripePaymentIntentId");

-- CreateIndex
CREATE INDEX "Payment_order_idx" ON "Payment"("order");

-- CreateIndex
CREATE INDEX "Payment_processedBy_idx" ON "Payment"("processedBy");

-- CreateIndex
CREATE INDEX "PrepStation_menuItem_idx" ON "PrepStation"("menuItem");

-- CreateIndex
CREATE INDEX "PrepStation_station_idx" ON "PrepStation"("station");

-- CreateIndex
CREATE INDEX "KitchenTicket_order_idx" ON "KitchenTicket"("order");

-- CreateIndex
CREATE INDEX "KitchenTicket_station_idx" ON "KitchenTicket"("station");

-- CreateIndex
CREATE INDEX "KitchenTicket_preparedBy_idx" ON "KitchenTicket"("preparedBy");

-- CreateIndex
CREATE INDEX "Ingredient_vendor_idx" ON "Ingredient"("vendor");

-- CreateIndex
CREATE INDEX "Ingredient_location_idx" ON "Ingredient"("location");

-- CreateIndex
CREATE INDEX "StockMovement_ingredient_idx" ON "StockMovement"("ingredient");

-- CreateIndex
CREATE INDEX "StockMovement_createdBy_idx" ON "StockMovement"("createdBy");

-- CreateIndex
CREATE INDEX "StockMovement_order_idx" ON "StockMovement"("order");

-- CreateIndex
CREATE UNIQUE INDEX "_OrderItem_appliedModifiers_AB_unique" ON "_OrderItem_appliedModifiers"("A", "B");

-- CreateIndex
CREATE INDEX "_OrderItem_appliedModifiers_B_index" ON "_OrderItem_appliedModifiers"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_KitchenStation_assignedStaff_AB_unique" ON "_KitchenStation_assignedStaff"("A", "B");

-- CreateIndex
CREATE INDEX "_KitchenStation_assignedStaff_B_index" ON "_KitchenStation_assignedStaff"("B");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_role_fkey" FOREIGN KEY ("role") REFERENCES "Role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Table" ADD CONSTRAINT "Table_floor_fkey" FOREIGN KEY ("floor") REFERENCES "Floor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Table" ADD CONSTRAINT "Table_section_fkey" FOREIGN KEY ("section") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_category_fkey" FOREIGN KEY ("category") REFERENCES "MenuCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItemModifier" ADD CONSTRAINT "MenuItemModifier_menuItem_fkey" FOREIGN KEY ("menuItem") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantOrder" ADD CONSTRAINT "RestaurantOrder_table_fkey" FOREIGN KEY ("table") REFERENCES "Table"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantOrder" ADD CONSTRAINT "RestaurantOrder_server_fkey" FOREIGN KEY ("server") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantOrder" ADD CONSTRAINT "RestaurantOrder_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_menuItem_fkey" FOREIGN KEY ("menuItem") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_assignedTable_fkey" FOREIGN KEY ("assignedTable") REFERENCES "Table"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_processedBy_fkey" FOREIGN KEY ("processedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrepStation" ADD CONSTRAINT "PrepStation_menuItem_fkey" FOREIGN KEY ("menuItem") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrepStation" ADD CONSTRAINT "PrepStation_station_fkey" FOREIGN KEY ("station") REFERENCES "KitchenStation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KitchenTicket" ADD CONSTRAINT "KitchenTicket_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KitchenTicket" ADD CONSTRAINT "KitchenTicket_station_fkey" FOREIGN KEY ("station") REFERENCES "KitchenStation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KitchenTicket" ADD CONSTRAINT "KitchenTicket_preparedBy_fkey" FOREIGN KEY ("preparedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ingredient" ADD CONSTRAINT "Ingredient_vendor_fkey" FOREIGN KEY ("vendor") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ingredient" ADD CONSTRAINT "Ingredient_location_fkey" FOREIGN KEY ("location") REFERENCES "InventoryLocation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_ingredient_fkey" FOREIGN KEY ("ingredient") REFERENCES "Ingredient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OrderItem_appliedModifiers" ADD CONSTRAINT "_OrderItem_appliedModifiers_A_fkey" FOREIGN KEY ("A") REFERENCES "MenuItemModifier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OrderItem_appliedModifiers" ADD CONSTRAINT "_OrderItem_appliedModifiers_B_fkey" FOREIGN KEY ("B") REFERENCES "OrderItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_KitchenStation_assignedStaff" ADD CONSTRAINT "_KitchenStation_assignedStaff_A_fkey" FOREIGN KEY ("A") REFERENCES "KitchenStation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_KitchenStation_assignedStaff" ADD CONSTRAINT "_KitchenStation_assignedStaff_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('d66c22da-d782-46b2-8d77-24a2c458f6b2', 'ef9122de3e590a4b1252e97d76b0331ebf2600890030e2e25ac062eceb694271', now(), '20260102050256_initial_migration', 1);

-- ===== 20260105005331_add_store_model =====
-- CreateTable
CREATE TABLE "StoreSettings" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "tagline" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "hours" JSONB DEFAULT '{"monday":"11:00 AM - 10:00 PM","tuesday":"11:00 AM - 10:00 PM","wednesday":"11:00 AM - 10:00 PM","thursday":"11:00 AM - 10:00 PM","friday":"11:00 AM - 11:00 PM","saturday":"10:00 AM - 11:00 PM","sunday":"10:00 AM - 9:00 PM"}',
    "deliveryFee" DECIMAL(10,2) DEFAULT 4.99,
    "deliveryMinimum" DECIMAL(10,2) DEFAULT 15.00,
    "pickupDiscount" INTEGER DEFAULT 10,
    "estimatedDelivery" TEXT NOT NULL DEFAULT '30-45 min',
    "estimatedPickup" TEXT NOT NULL DEFAULT '15-20 min',
    "heroHeadline" TEXT NOT NULL DEFAULT 'Thoughtfully crafted burgers.',
    "heroSubheadline" TEXT NOT NULL DEFAULT 'Premium ingredients from local farms, bold flavors, and a commitment to quality in every bite.',
    "heroTagline" TEXT NOT NULL DEFAULT 'Locally Sourced · Made Fresh Daily',
    "promoBanner" TEXT NOT NULL DEFAULT 'Free pickup discount · 10% off all pickup orders',
    "rating" DECIMAL(2,1) DEFAULT 4.8,
    "reviewCount" INTEGER DEFAULT 0,

    CONSTRAINT "StoreSettings_pkey" PRIMARY KEY ("id")
);
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('4aaf5ebd-0701-49ec-a941-df7e90b5ab69', '989ce5102b7f99811fd96aba765f852b83f36a35248b637ff6822a8d2e4b4347', now(), '20260105005331_add_store_model', 1);

-- ===== 20260106064353_add_dicsount_model =====
/*
  Warnings:

  - Made the column `createdAt` on table `Payment` required. This step will fail if there are existing NULL values in that column.
  - Made the column `createdAt` on table `Reservation` required. This step will fail if there are existing NULL values in that column.
  - Made the column `createdAt` on table `RestaurantOrder` required. This step will fail if there are existing NULL values in that column.
  - Made the column `createdAt` on table `StockMovement` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "ApiKeyStatusType" AS ENUM ('active', 'inactive', 'revoked');

-- CreateEnum
CREATE TYPE "DiscountRuleTypeType" AS ENUM ('fixed', 'percentage', 'free_item');

-- CreateEnum
CREATE TYPE "DiscountRuleAllocationType" AS ENUM ('total', 'item');

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "paymentProvider" TEXT,
ADD COLUMN     "providerPaymentId" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "createdAt" SET NOT NULL;

-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "createdAt" SET NOT NULL;

-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "createdAt" SET NOT NULL;

-- AlterTable
ALTER TABLE "StockMovement" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "createdAt" SET NOT NULL;

-- CreateTable
CREATE TABLE "PaymentProvider" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "code" TEXT NOT NULL DEFAULT '',
    "isInstalled" BOOLEAN NOT NULL DEFAULT true,
    "credentials" JSONB DEFAULT '{}',
    "metadata" JSONB DEFAULT '{}',
    "createPaymentFunction" TEXT NOT NULL DEFAULT '',
    "capturePaymentFunction" TEXT NOT NULL DEFAULT '',
    "refundPaymentFunction" TEXT NOT NULL DEFAULT '',
    "getPaymentStatusFunction" TEXT NOT NULL DEFAULT '',
    "generatePaymentLinkFunction" TEXT NOT NULL DEFAULT '',
    "handleWebhookFunction" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiKey" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "tokenSecret" TEXT NOT NULL,
    "tokenPreview" TEXT NOT NULL DEFAULT '',
    "scopes" JSONB DEFAULT '[]',
    "status" "ApiKeyStatusType" DEFAULT 'active',
    "expiresAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "usageCount" JSONB DEFAULT '{"total":0,"daily":{}}',
    "restrictedToIPs" JSONB DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user" TEXT,

    CONSTRAINT "ApiKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Discount" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL DEFAULT '',
    "isDynamic" BOOLEAN NOT NULL DEFAULT false,
    "isDisabled" BOOLEAN NOT NULL DEFAULT false,
    "stackable" BOOLEAN NOT NULL DEFAULT false,
    "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3),
    "metadata" JSONB,
    "usageLimit" INTEGER,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "validDuration" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "discountRule" TEXT,

    CONSTRAINT "Discount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscountRule" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "type" "DiscountRuleTypeType" NOT NULL,
    "value" INTEGER NOT NULL,
    "allocation" "DiscountRuleAllocationType",
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiscountRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftCard" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL DEFAULT '',
    "value" INTEGER NOT NULL,
    "balance" INTEGER NOT NULL,
    "isDisabled" BOOLEAN NOT NULL DEFAULT false,
    "endsAt" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "order" TEXT,

    CONSTRAINT "GiftCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftCardTransaction" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "giftCard" TEXT,
    "order" TEXT,

    CONSTRAINT "GiftCardTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_Discount_orders" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentProvider_code_key" ON "PaymentProvider"("code");

-- CreateIndex
CREATE INDEX "ApiKey_user_idx" ON "ApiKey"("user");

-- CreateIndex
CREATE UNIQUE INDEX "Discount_code_key" ON "Discount"("code");

-- CreateIndex
CREATE INDEX "Discount_discountRule_idx" ON "Discount"("discountRule");

-- CreateIndex
CREATE UNIQUE INDEX "GiftCard_code_key" ON "GiftCard"("code");

-- CreateIndex
CREATE INDEX "GiftCard_order_idx" ON "GiftCard"("order");

-- CreateIndex
CREATE INDEX "GiftCardTransaction_giftCard_idx" ON "GiftCardTransaction"("giftCard");

-- CreateIndex
CREATE INDEX "GiftCardTransaction_order_idx" ON "GiftCardTransaction"("order");

-- CreateIndex
CREATE UNIQUE INDEX "_Discount_orders_AB_unique" ON "_Discount_orders"("A", "B");

-- CreateIndex
CREATE INDEX "_Discount_orders_B_index" ON "_Discount_orders"("B");

-- CreateIndex
CREATE INDEX "Payment_paymentProvider_idx" ON "Payment"("paymentProvider");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_paymentProvider_fkey" FOREIGN KEY ("paymentProvider") REFERENCES "PaymentProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiKey" ADD CONSTRAINT "ApiKey_user_fkey" FOREIGN KEY ("user") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Discount" ADD CONSTRAINT "Discount_discountRule_fkey" FOREIGN KEY ("discountRule") REFERENCES "DiscountRule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftCard" ADD CONSTRAINT "GiftCard_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftCardTransaction" ADD CONSTRAINT "GiftCardTransaction_giftCard_fkey" FOREIGN KEY ("giftCard") REFERENCES "GiftCard"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftCardTransaction" ADD CONSTRAINT "GiftCardTransaction_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_Discount_orders" ADD CONSTRAINT "_Discount_orders_A_fkey" FOREIGN KEY ("A") REFERENCES "Discount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_Discount_orders" ADD CONSTRAINT "_Discount_orders_B_fkey" FOREIGN KEY ("B") REFERENCES "RestaurantOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('10b62b19-dec9-4696-8595-ce08e01010ce', '5e321a4866987673086183084e14b93a6e37f654edd25141c6f35fe0e0ca69de', now(), '20260106064353_add_dicsount_model', 1);

-- ===== 20260115105051_add_menu_item_image_model =====
/*
  Warnings:

  - You are about to drop the column `image_extension` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `image_filesize` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `image_height` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `image_id` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `image_width` on the `MenuItem` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "MenuItem" DROP COLUMN "image_extension",
DROP COLUMN "image_filesize",
DROP COLUMN "image_height",
DROP COLUMN "image_id",
DROP COLUMN "image_width";

-- CreateTable
CREATE TABLE "MenuItemImage" (
    "id" TEXT NOT NULL,
    "image_id" TEXT,
    "image_filesize" INTEGER,
    "image_width" INTEGER,
    "image_height" INTEGER,
    "image_extension" TEXT,
    "imagePath" TEXT NOT NULL DEFAULT '',
    "altText" TEXT NOT NULL DEFAULT '',
    "order" INTEGER DEFAULT 0,
    "metadata" JSONB,

    CONSTRAINT "MenuItemImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_MenuItem_menuItemImages" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_MenuItem_menuItemImages_AB_unique" ON "_MenuItem_menuItemImages"("A", "B");

-- CreateIndex
CREATE INDEX "_MenuItem_menuItemImages_B_index" ON "_MenuItem_menuItemImages"("B");

-- AddForeignKey
ALTER TABLE "_MenuItem_menuItemImages" ADD CONSTRAINT "_MenuItem_menuItemImages_A_fkey" FOREIGN KEY ("A") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MenuItem_menuItemImages" ADD CONSTRAINT "_MenuItem_menuItemImages_B_fkey" FOREIGN KEY ("B") REFERENCES "MenuItemImage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('126b5eb2-eeeb-4f89-89bb-0e1944c430ba', 'a713496f2c1ec7ed16af89a13b7d284b7c67e00c9f55b7d07e4491185c44c78d', now(), '20260115105051_add_menu_item_image_model', 1);

-- ===== 20260130110335_change_how_money_amounts_are_handled =====
/*
  Warnings:

  - You are about to alter the column `price` on the `MenuItem` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `priceAdjustment` on the `MenuItemModifier` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `price` on the `OrderItem` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `amount` on the `Payment` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to drop the column `table` on the `RestaurantOrder` table. All the data in the column will be lost.
  - You are about to alter the column `subtotal` on the `RestaurantOrder` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `tax` on the `RestaurantOrder` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `tip` on the `RestaurantOrder` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `discount` on the `RestaurantOrder` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `total` on the `RestaurantOrder` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.

*/
-- DropForeignKey
ALTER TABLE "RestaurantOrder" DROP CONSTRAINT "RestaurantOrder_table_fkey";

-- DropIndex
DROP INDEX "RestaurantOrder_table_idx";

-- AlterTable
ALTER TABLE "MenuItem" ALTER COLUMN "price" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "MenuItemModifier" ALTER COLUMN "priceAdjustment" SET DEFAULT 0,
ALTER COLUMN "priceAdjustment" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "course" TEXT,
ALTER COLUMN "price" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "amount" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "RestaurantOrder" DROP COLUMN "table",
ADD COLUMN     "holdReason" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "isUrgent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "onHold" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tableFreedAt" TIMESTAMP(3),
ADD COLUMN     "tableSeatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "subtotal" SET DEFAULT 0,
ALTER COLUMN "subtotal" SET DATA TYPE INTEGER,
ALTER COLUMN "tax" SET DEFAULT 0,
ALTER COLUMN "tax" SET DATA TYPE INTEGER,
ALTER COLUMN "tip" SET DEFAULT 0,
ALTER COLUMN "tip" SET DATA TYPE INTEGER,
ALTER COLUMN "discount" SET DEFAULT 0,
ALTER COLUMN "discount" SET DATA TYPE INTEGER,
ALTER COLUMN "total" SET DEFAULT 0,
ALTER COLUMN "total" SET DATA TYPE INTEGER;

-- CreateTable
CREATE TABLE "OrderCourse" (
    "id" TEXT NOT NULL,
    "courseType" TEXT NOT NULL DEFAULT 'mains',
    "status" TEXT DEFAULT 'pending',
    "fireTime" TIMESTAMP(3),
    "autoFireAt" TIMESTAMP(3),
    "onHold" BOOLEAN NOT NULL DEFAULT false,
    "allItemsReady" BOOLEAN NOT NULL DEFAULT false,
    "courseNumber" INTEGER DEFAULT 1,
    "order" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderCourse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KitchenMessage" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "type" TEXT DEFAULT 'general',
    "fromStation" TEXT DEFAULT 'foh',
    "order" TEXT,
    "sender" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KitchenMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recipe" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "menuItem" TEXT,
    "recipeIngredients" JSONB,
    "yield" INTEGER DEFAULT 1,
    "prepTime" INTEGER,
    "instructions" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WaitlistEntry" (
    "id" TEXT NOT NULL,
    "customerName" TEXT NOT NULL DEFAULT '',
    "phoneNumber" TEXT NOT NULL DEFAULT '',
    "partySize" INTEGER NOT NULL DEFAULT 2,
    "quotedWaitTime" INTEGER DEFAULT 15,
    "status" TEXT DEFAULT 'waiting',
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notifiedAt" TIMESTAMP(3),
    "seatedAt" TIMESTAMP(3),
    "notes" TEXT NOT NULL DEFAULT '',
    "table" TEXT,
    "addedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WaitlistEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shift" (
    "id" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'server',
    "status" TEXT DEFAULT 'scheduled',
    "hourlyRate" DECIMAL(10,2),
    "clockIn" TIMESTAMP(3),
    "clockOut" TIMESTAMP(3),
    "notes" TEXT NOT NULL DEFAULT '',
    "staff" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Shift_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TipPool" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "tipPoolType" TEXT DEFAULT 'individual',
    "totalTips" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    "cashTips" DECIMAL(10,2) DEFAULT 0.00,
    "creditTips" DECIMAL(10,2) DEFAULT 0.00,
    "distributions" JSONB,
    "status" TEXT DEFAULT 'open',
    "notes" TEXT NOT NULL DEFAULT '',
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TipPool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimeEntry" (
    "id" TEXT NOT NULL,
    "clockIn" TIMESTAMP(3) NOT NULL,
    "clockOut" TIMESTAMP(3),
    "role" TEXT DEFAULT 'server',
    "hourlyRate" DECIMAL(10,2),
    "tips" DECIMAL(10,2) DEFAULT 0.00,
    "breakMinutes" DECIMAL(5,0) DEFAULT 0,
    "notes" TEXT NOT NULL DEFAULT '',
    "staff" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TimeEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WasteLog" (
    "id" TEXT NOT NULL,
    "quantity" DECIMAL(10,2) NOT NULL,
    "reason" TEXT NOT NULL DEFAULT 'spoilage',
    "notes" TEXT NOT NULL DEFAULT '',
    "ingredient" TEXT,
    "loggedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WasteLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" TEXT NOT NULL,
    "poNumber" TEXT NOT NULL DEFAULT '',
    "orderDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expectedDelivery" TIMESTAMP(3),
    "receivedDate" TIMESTAMP(3),
    "status" TEXT DEFAULT 'draft',
    "lineItems" JSONB,
    "notes" TEXT NOT NULL DEFAULT '',
    "vendor" TEXT,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_RestaurantOrder_tables" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE INDEX "OrderCourse_order_idx" ON "OrderCourse"("order");

-- CreateIndex
CREATE INDEX "KitchenMessage_order_idx" ON "KitchenMessage"("order");

-- CreateIndex
CREATE INDEX "KitchenMessage_sender_idx" ON "KitchenMessage"("sender");

-- CreateIndex
CREATE INDEX "Recipe_menuItem_idx" ON "Recipe"("menuItem");

-- CreateIndex
CREATE INDEX "WaitlistEntry_table_idx" ON "WaitlistEntry"("table");

-- CreateIndex
CREATE INDEX "WaitlistEntry_addedBy_idx" ON "WaitlistEntry"("addedBy");

-- CreateIndex
CREATE INDEX "Shift_staff_idx" ON "Shift"("staff");

-- CreateIndex
CREATE INDEX "TipPool_createdBy_idx" ON "TipPool"("createdBy");

-- CreateIndex
CREATE INDEX "TimeEntry_staff_idx" ON "TimeEntry"("staff");

-- CreateIndex
CREATE INDEX "WasteLog_ingredient_idx" ON "WasteLog"("ingredient");

-- CreateIndex
CREATE INDEX "WasteLog_loggedBy_idx" ON "WasteLog"("loggedBy");

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseOrder_poNumber_key" ON "PurchaseOrder"("poNumber");

-- CreateIndex
CREATE INDEX "PurchaseOrder_vendor_idx" ON "PurchaseOrder"("vendor");

-- CreateIndex
CREATE INDEX "PurchaseOrder_createdBy_idx" ON "PurchaseOrder"("createdBy");

-- CreateIndex
CREATE UNIQUE INDEX "_RestaurantOrder_tables_AB_unique" ON "_RestaurantOrder_tables"("A", "B");

-- CreateIndex
CREATE INDEX "_RestaurantOrder_tables_B_index" ON "_RestaurantOrder_tables"("B");

-- CreateIndex
CREATE INDEX "OrderItem_course_idx" ON "OrderItem"("course");

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_course_fkey" FOREIGN KEY ("course") REFERENCES "OrderCourse"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderCourse" ADD CONSTRAINT "OrderCourse_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KitchenMessage" ADD CONSTRAINT "KitchenMessage_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KitchenMessage" ADD CONSTRAINT "KitchenMessage_sender_fkey" FOREIGN KEY ("sender") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_menuItem_fkey" FOREIGN KEY ("menuItem") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_table_fkey" FOREIGN KEY ("table") REFERENCES "Table"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_addedBy_fkey" FOREIGN KEY ("addedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_staff_fkey" FOREIGN KEY ("staff") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TipPool" ADD CONSTRAINT "TipPool_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeEntry" ADD CONSTRAINT "TimeEntry_staff_fkey" FOREIGN KEY ("staff") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteLog" ADD CONSTRAINT "WasteLog_ingredient_fkey" FOREIGN KEY ("ingredient") REFERENCES "Ingredient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteLog" ADD CONSTRAINT "WasteLog_loggedBy_fkey" FOREIGN KEY ("loggedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_vendor_fkey" FOREIGN KEY ("vendor") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RestaurantOrder_tables" ADD CONSTRAINT "_RestaurantOrder_tables_A_fkey" FOREIGN KEY ("A") REFERENCES "RestaurantOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RestaurantOrder_tables" ADD CONSTRAINT "_RestaurantOrder_tables_B_fkey" FOREIGN KEY ("B") REFERENCES "Table"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('27e1a4ea-4aa9-477b-95f5-d1c27e8c297d', '97cb5d5c9ed34994a48a3d322c6b521364687a87af5d4447beeecdafffe35031', now(), '20260130110335_change_how_money_amounts_are_handled', 1);

-- ===== 20260130142824_fix_tip_fields_to_use_integer =====
/*
  Warnings:

  - You are about to alter the column `tipAmount` on the `Payment` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `totalTips` on the `TipPool` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `cashTips` on the `TipPool` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `creditTips` on the `TipPool` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "tipAmount" SET DEFAULT 0,
ALTER COLUMN "tipAmount" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "customer" TEXT,
ADD COLUMN     "customerEmail" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "customerName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "customerPhone" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryAddress" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryCity" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryZip" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "TipPool" ALTER COLUMN "totalTips" SET DEFAULT 0,
ALTER COLUMN "totalTips" SET DATA TYPE INTEGER,
ALTER COLUMN "cashTips" SET DEFAULT 0,
ALTER COLUMN "cashTips" SET DATA TYPE INTEGER,
ALTER COLUMN "creditTips" SET DEFAULT 0,
ALTER COLUMN "creditTips" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "Address" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "address1" TEXT NOT NULL DEFAULT '',
    "address2" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "state" TEXT NOT NULL DEFAULT '',
    "postalCode" TEXT NOT NULL DEFAULT '',
    "country" TEXT NOT NULL DEFAULT 'USA',
    "phone" TEXT NOT NULL DEFAULT '',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "user" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Address_user_idx" ON "Address"("user");

-- CreateIndex
CREATE INDEX "RestaurantOrder_customer_idx" ON "RestaurantOrder"("customer");

-- AddForeignKey
ALTER TABLE "RestaurantOrder" ADD CONSTRAINT "RestaurantOrder_customer_fkey" FOREIGN KEY ("customer") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_user_fkey" FOREIGN KEY ("user") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('60519f81-5f79-493e-85fb-e703e31c9440', '8e89f860b4339c248a11a70e24b224a4f4e4a5560c710672faf60faa79c5cb43', now(), '20260130142824_fix_tip_fields_to_use_integer', 1);

-- ===== 20260131142855_add_phone_to_user =====
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "phone" TEXT NOT NULL DEFAULT '';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('e92ae2be-ac9c-4cde-995f-97765f660c58', '4cfb27c3ff72f8a3717a7593800273183a61577a12e6afbd9dec7b69e3c6eda7', now(), '20260131142855_add_phone_to_user', 1);

-- ===== 20260131182714_update_user_model =====
-- CreateTable
CREATE TABLE "Cart" (
    "id" TEXT NOT NULL,
    "user" TEXT,
    "orderType" TEXT DEFAULT 'pickup',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartItem" (
    "id" TEXT NOT NULL,
    "cart" TEXT,
    "menuItem" TEXT,
    "quantity" INTEGER DEFAULT 1,
    "specialInstructions" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CartItem_modifiers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE INDEX "Cart_user_idx" ON "Cart"("user");

-- CreateIndex
CREATE INDEX "CartItem_cart_idx" ON "CartItem"("cart");

-- CreateIndex
CREATE INDEX "CartItem_menuItem_idx" ON "CartItem"("menuItem");

-- CreateIndex
CREATE UNIQUE INDEX "_CartItem_modifiers_AB_unique" ON "_CartItem_modifiers"("A", "B");

-- CreateIndex
CREATE INDEX "_CartItem_modifiers_B_index" ON "_CartItem_modifiers"("B");

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_user_fkey" FOREIGN KEY ("user") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cart_fkey" FOREIGN KEY ("cart") REFERENCES "Cart"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_menuItem_fkey" FOREIGN KEY ("menuItem") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CartItem_modifiers" ADD CONSTRAINT "_CartItem_modifiers_A_fkey" FOREIGN KEY ("A") REFERENCES "CartItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CartItem_modifiers" ADD CONSTRAINT "_CartItem_modifiers_B_fkey" FOREIGN KEY ("B") REFERENCES "MenuItemModifier"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('3235a877-99fd-4ed7-af38-7a438ae91c8a', '65565fc18df490969f4df91ed09c24a4594b2e38bda91d85f7ad8f8a9756aab9', now(), '20260131182714_update_user_model', 1);

-- ===== 20260203011845_update_order_model =====
-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "secretKey" TEXT NOT NULL DEFAULT '';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('e5b9645e-74e8-4e81-819c-d96be2f6bc95', 'd47d3a8a79a3f88dcde4337e53371b5854061a77a82dfbd32297461185471c1d', now(), '20260203011845_update_order_model', 1);

-- ===== 20260204122004_add_isbilling_to_address_model =====
-- AlterTable
ALTER TABLE "Address" ADD COLUMN     "isBilling" BOOLEAN NOT NULL DEFAULT false;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('864e5ac1-33c4-4fe8-8f32-de5b99326e1b', 'fb14b339f582e121a006e84b5900fe64813003e7af5e0bfbe81c3159e180dc3f', now(), '20260204122004_add_isbilling_to_address_model', 1);

-- ===== 20260211010314_update_kitchen_display_system =====
-- AlterTable
ALTER TABLE "KitchenTicket" ADD COLUMN     "recalledAt" TIMESTAMP(3),
ADD COLUMN     "startedAt" TIMESTAMP(3),
ADD COLUMN     "ticketType" TEXT DEFAULT 'prep';

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "firedAt" TIMESTAMP(3),
ADD COLUMN     "fulfilledAt" TIMESTAMP(3),
ADD COLUMN     "kitchenReadyAt" TIMESTAMP(3),
ADD COLUMN     "kitchenStartedAt" TIMESTAMP(3),
ADD COLUMN     "kitchenStatus" TEXT DEFAULT 'new',
ADD COLUMN     "recalledAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "_KitchenTicket_orderItems" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_KitchenTicket_orderItems_AB_unique" ON "_KitchenTicket_orderItems"("A", "B");

-- CreateIndex
CREATE INDEX "_KitchenTicket_orderItems_B_index" ON "_KitchenTicket_orderItems"("B");

-- AddForeignKey
ALTER TABLE "_KitchenTicket_orderItems" ADD CONSTRAINT "_KitchenTicket_orderItems_A_fkey" FOREIGN KEY ("A") REFERENCES "KitchenTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_KitchenTicket_orderItems" ADD CONSTRAINT "_KitchenTicket_orderItems_B_fkey" FOREIGN KEY ("B") REFERENCES "OrderItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('75462664-9dee-4d4d-b7d5-058fb252891c', '849334791d712f3f10f565fe560443edbe868f1d03eebb24d51b8cefb87069f8', now(), '20260211010314_update_kitchen_display_system', 1);

-- ===== 20260223030249_update_menu_models =====
-- AlterTable
ALTER TABLE "MenuCategory" ALTER COLUMN "icon" SET DEFAULT '';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('901c5936-6bbc-409b-97a8-d1a2949aa06c', '02ec7587304bc0699b40ec74de12b163b3e1ec904bd5adecd9caa55e0bf1bdc0', now(), '20260223030249_update_menu_models', 1);

-- ===== 20260224044112_add_currency_implementation_to_the_models =====
-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "currencyCode" TEXT NOT NULL DEFAULT 'USD';

-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "currencyCode" TEXT NOT NULL DEFAULT 'USD';

-- AlterTable
ALTER TABLE "StoreSettings" ADD COLUMN     "countryCode" TEXT NOT NULL DEFAULT 'US',
ADD COLUMN     "currencyCode" TEXT NOT NULL DEFAULT 'USD',
ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'en-US',
ADD COLUMN     "timezone" TEXT NOT NULL DEFAULT 'America/New_York';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('048a8b79-c051-4cd2-bf3e-73b404f435ba', '6242954e5e0e51b7064869350b217b28d658dde9eedfa315f1746522beb7d9e8', now(), '20260224044112_add_currency_implementation_to_the_models', 1);

-- ===== 20260316233159_make_employee_id_optional =====
-- DropIndex
DROP INDEX "User_employeeId_key";

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "employeeId" DROP NOT NULL,
ALTER COLUMN "employeeId" DROP DEFAULT;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('a2fea7f4-8b9c-4b26-bc65-28102bf7e1c5', '9ff6c57dc4cb5b5bb6394a8959bce9fb4d9a33a47256893d09968046180e6e06', now(), '20260316233159_make_employee_id_optional', 1);

-- ===== 20260317003903_use_pyament_adapter_system =====
/*
  Warnings:

  - You are about to drop the column `stripeChargeId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `stripePaymentIntentId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `stripeRefundId` on the `Payment` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Payment_stripePaymentIntentId_key";

-- AlterTable
ALTER TABLE "Cart" ADD COLUMN     "customerName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "customerPhone" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryAddress" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryCity" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryZip" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "email" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "order" TEXT,
ADD COLUMN     "paymentData" JSONB,
ADD COLUMN     "paymentProvider" TEXT,
ADD COLUMN     "tipPercent" TEXT DEFAULT '18';

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "stripeChargeId",
DROP COLUMN "stripePaymentIntentId",
DROP COLUMN "stripeRefundId",
ADD COLUMN     "data" JSONB;

-- CreateIndex
CREATE INDEX "Cart_paymentProvider_idx" ON "Cart"("paymentProvider");

-- CreateIndex
CREATE INDEX "Cart_order_idx" ON "Cart"("order");

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_paymentProvider_fkey" FOREIGN KEY ("paymentProvider") REFERENCES "PaymentProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('1f3b0bf2-0243-4104-835c-1256f4dfbd46', 'e5531685c4814300bd6641f25c17bf450735a1d4059d2ef9187db3110df336f3', now(), '20260317003903_use_pyament_adapter_system', 1);

-- ===== 20260317005743_update_store_settings =====
-- AlterTable
ALTER TABLE "StoreSettings" ADD COLUMN     "taxRate" DECIMAL(5,2) DEFAULT 8.75;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('38b4baca-104e-41f8-a49f-3c140fd280f3', 'b8e3e513ad8c8601b1d089cb3eb74d9d9b7ad3b6716dcf0dd0e002da1a7dfb26', now(), '20260317005743_update_store_settings', 1);

-- ===== 20260317014245_add_permissions =====
/*
  Warnings:

  - You are about to drop the column `canCreateTodos` on the `Role` table. All the data in the column will be lost.
  - You are about to drop the column `canManageAllTodos` on the `Role` table. All the data in the column will be lost.
  - You are about to drop the column `canManageOnboarding` on the `Role` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Role" DROP COLUMN "canCreateTodos",
DROP COLUMN "canManageAllTodos",
DROP COLUMN "canManageOnboarding",
ADD COLUMN     "canManageCart" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageDiscounts" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageGiftCards" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageInventory" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageKitchen" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageOrders" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManagePayments" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageProducts" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageSettings" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageStaff" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageTables" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageUsers" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canManageVendors" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadCart" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadDiscounts" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadGiftCards" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadInventory" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadKitchen" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadOrders" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadPayments" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadProducts" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadRoles" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadStaff" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadTables" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadUsers" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "canReadVendors" BOOLEAN NOT NULL DEFAULT false;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('230c8791-5f17-4ef2-8c38-55f61c00950c', 'c6dd1080a1aae8968919994fd1a22a7304a6e7a6ba9d8d31eba565d79951d829', now(), '20260317014245_add_permissions', 1);

-- ===== 20260317014544_update_permissions =====
-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "canManageOnboarding" BOOLEAN NOT NULL DEFAULT true;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('023adcb6-b138-4ac2-8c60-afe4e05ef632', 'e8c87661a50695db25844bafba48581ee7b5b669f6a1cd174ec0bc5f37ca3f64', now(), '20260317014544_update_permissions', 1);

-- ===== 20260318120339_add_payment_models =====
/*
  Warnings:

  - A unique constraint covering the columns `[paymentCollection]` on the table `Cart` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PaymentCollectionDescriptionType" AS ENUM ('default', 'refund');

-- AlterTable
ALTER TABLE "Cart" ADD COLUMN     "paymentCollection" TEXT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "paymentCollection" TEXT;

-- CreateTable
CREATE TABLE "PaymentCollection" (
    "id" TEXT NOT NULL,
    "description" "PaymentCollectionDescriptionType" DEFAULT 'default',
    "amount" INTEGER NOT NULL,
    "authorizedAmount" INTEGER DEFAULT 0,
    "refundedAmount" INTEGER DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentCollection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentSession" (
    "id" TEXT NOT NULL,
    "isSelected" BOOLEAN NOT NULL DEFAULT false,
    "isInitiated" BOOLEAN NOT NULL DEFAULT false,
    "amount" INTEGER NOT NULL,
    "data" JSONB DEFAULT '{}',
    "idempotencyKey" TEXT NOT NULL DEFAULT '',
    "paymentCollection" TEXT,
    "paymentProvider" TEXT,
    "paymentAuthorizedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PaymentSession_idempotencyKey_idx" ON "PaymentSession"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PaymentSession_paymentCollection_idx" ON "PaymentSession"("paymentCollection");

-- CreateIndex
CREATE INDEX "PaymentSession_paymentProvider_idx" ON "PaymentSession"("paymentProvider");

-- CreateIndex
CREATE UNIQUE INDEX "Cart_paymentCollection_key" ON "Cart"("paymentCollection");

-- CreateIndex
CREATE INDEX "Payment_paymentCollection_idx" ON "Payment"("paymentCollection");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_paymentCollection_fkey" FOREIGN KEY ("paymentCollection") REFERENCES "PaymentCollection"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentSession" ADD CONSTRAINT "PaymentSession_paymentCollection_fkey" FOREIGN KEY ("paymentCollection") REFERENCES "PaymentCollection"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentSession" ADD CONSTRAINT "PaymentSession_paymentProvider_fkey" FOREIGN KEY ("paymentProvider") REFERENCES "PaymentProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_paymentCollection_fkey" FOREIGN KEY ("paymentCollection") REFERENCES "PaymentCollection"("id") ON DELETE SET NULL ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('7e4e7b72-e560-4ae1-8492-13e239a4156f', 'ef4e31088c9285476ffab55ea4795fb424210a35bd40f710242a0693585ede22', now(), '20260318120339_add_payment_models', 1);

-- ===== 20260320024004_update_payment_models =====
/*
  Warnings:

  - You are about to drop the column `paymentData` on the `Cart` table. All the data in the column will be lost.
  - You are about to drop the column `paymentProvider` on the `Cart` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Cart" DROP CONSTRAINT "Cart_paymentProvider_fkey";

-- DropIndex
DROP INDEX "Cart_paymentProvider_idx";

-- AlterTable
ALTER TABLE "Cart" DROP COLUMN "paymentData",
DROP COLUMN "paymentProvider";
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('e5c559bd-6304-41ce-af80-c370cf094f85', 'c1bc3f3293986c59eb9a56fa9d4342c49016deb113ec08737fff73fa1f1d266b', now(), '20260320024004_update_payment_models', 1);

-- ===== 20260325073422_update_order_schema =====
-- AlterTable
ALTER TABLE "CartItem" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Floor" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Ingredient" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "InventoryLocation" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "KitchenStation" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "KitchenTicket" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "MenuCategory" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "MenuItem" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "MenuItemImage" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "MenuItemModifier" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "PrepStation" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Section" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "StoreSettings" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Table" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Vendor" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('4a2c9489-7cb0-42d3-adf3-181919e5cab7', 'e0ea216baf338f2e2494f4039a6db6380d1be378b22a5040a1f35dbd56ddd605', now(), '20260325073422_update_order_schema', 1);

-- ===== 20260327191101_update_order_address_model =====
-- AlterTable
ALTER TABLE "Address" ADD COLUMN     "countryCode" TEXT NOT NULL DEFAULT 'US',
ALTER COLUMN "country" SET DEFAULT '';

-- AlterTable
ALTER TABLE "Cart" ADD COLUMN     "deliveryAddress2" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryCountryCode" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryState" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "deliveryAddress2" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryCountryCode" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryState" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "StoreSettings" ADD COLUMN     "deliveryEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "deliveryPostalCodes" JSONB DEFAULT '["11201"]';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('91e15237-8418-46eb-97b0-ba061612b922', '1b46b83a595d0de573180c98cc6519ac1365d0fa1a61177fa8e433068c4e8f83', now(), '20260327191101_update_order_address_model', 1);

-- ===== 20260806072033_restaurant_bounded_core_20260806 =====
/*
  Forward-only bounded-core migration.

  This migration intentionally supports both:
  1. a database replayed only from repository migration history; and
  2. a maintained database whose current schema already contains some or all
     of these columns/tables from earlier schema synchronization, but whose
     Prisma migration history does not contain this migration.

  Existing nonblank business keys and snapshot values are preserved. New
  required values are backfilled before NOT NULL/unique integrity is applied.
  No rows or business facts are deleted.
*/
BEGIN;

-- The superseded non-unique index may already be absent on a drifted schema.
DROP INDEX IF EXISTS "PaymentSession_idempotencyKey_idx";

-- Existing-table additions are nullable first so populated databases remain
-- migratable. Defaults and NOT NULL requirements are applied after backfill.
ALTER TABLE "Cart" ALTER COLUMN "tipPercent" SET DEFAULT '0';

ALTER TABLE "GiftCardTransaction"
  ADD COLUMN IF NOT EXISTS "balanceAfter" INTEGER,
  ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
  ADD COLUMN IF NOT EXISTS "type" TEXT;

ALTER TABLE "OrderItem"
  ADD COLUMN IF NOT EXISTS "adjustmentTotal" INTEGER,
  ADD COLUMN IF NOT EXISTS "approvedBy" TEXT,
  ADD COLUMN IF NOT EXISTS "isVoided" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "itemNameSnapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "itemThumbnailSnapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "kitchenStationSnapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "menuItemIdSnapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "modifiersSnapshot" JSONB,
  ADD COLUMN IF NOT EXISTS "originalOrderIdSnapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "voidReason" TEXT,
  ADD COLUMN IF NOT EXISTS "voidedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "voidedBy" TEXT;

ALTER TABLE "Payment"
  ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
  ADD COLUMN IF NOT EXISTS "refundedAmount" INTEGER,
  ADD COLUMN IF NOT EXISTS "reservedAt" TIMESTAMP(3);

ALTER TABLE "StockMovement"
  ADD COLUMN IF NOT EXISTS "eventKey" TEXT,
  ADD COLUMN IF NOT EXISTS "metadata" JSONB,
  ADD COLUMN IF NOT EXISTS "referenceId" TEXT,
  ADD COLUMN IF NOT EXISTS "referenceType" TEXT;

ALTER TABLE "StoreSettings"
  ADD COLUMN IF NOT EXISTS "logoColor" TEXT,
  ADD COLUMN IF NOT EXISTS "logoIcon" TEXT;

ALTER TABLE "StoreSettings"
  ALTER COLUMN "heroHeadline" SET DEFAULT 'Fresh meals for pickup and delivery.',
  ALTER COLUMN "heroSubheadline" SET DEFAULT 'A modern ordering storefront with house favorites, quick pickup, and a menu built to customize.',
  ALTER COLUMN "heroTagline" SET DEFAULT 'Made fresh daily · Ready when you are';

ALTER TABLE "WasteLog"
  ADD COLUMN IF NOT EXISTS "eventKey" TEXT,
  ADD COLUMN IF NOT EXISTS "reversalReason" TEXT,
  ADD COLUMN IF NOT EXISTS "reversedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "reversedBy" TEXT;

-- CREATE TABLE IF NOT EXISTS handles fresh replay and a fully drifted schema.
-- The following ADD COLUMN IF NOT EXISTS blocks also repair partially-created
-- drifted tables without replacing or truncating them.
CREATE TABLE IF NOT EXISTS "AuditEvent" (
  "id" TEXT NOT NULL,
  "eventType" TEXT NOT NULL DEFAULT '',
  "entityType" TEXT NOT NULL DEFAULT '',
  "entityId" TEXT NOT NULL DEFAULT '',
  "reason" TEXT NOT NULL DEFAULT '',
  "before" JSONB,
  "after" JSONB,
  "metadata" JSONB,
  "occurredAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "actor" TEXT,
  "approver" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "AuditEvent"
  ADD COLUMN IF NOT EXISTS "id" TEXT,
  ADD COLUMN IF NOT EXISTS "eventType" TEXT,
  ADD COLUMN IF NOT EXISTS "entityType" TEXT,
  ADD COLUMN IF NOT EXISTS "entityId" TEXT,
  ADD COLUMN IF NOT EXISTS "reason" TEXT,
  ADD COLUMN IF NOT EXISTS "before" JSONB,
  ADD COLUMN IF NOT EXISTS "after" JSONB,
  ADD COLUMN IF NOT EXISTS "metadata" JSONB,
  ADD COLUMN IF NOT EXISTS "occurredAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "actor" TEXT,
  ADD COLUMN IF NOT EXISTS "approver" TEXT,
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "OrderAdjustment" (
  "id" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL DEFAULT '',
  "type" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "reason" TEXT NOT NULL DEFAULT '',
  "metadata" JSONB,
  "order" TEXT,
  "orderItem" TEXT,
  "actor" TEXT,
  "approvedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "OrderAdjustment"
  ADD COLUMN IF NOT EXISTS "id" TEXT,
  ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
  ADD COLUMN IF NOT EXISTS "type" TEXT,
  ADD COLUMN IF NOT EXISTS "amount" INTEGER,
  ADD COLUMN IF NOT EXISTS "reason" TEXT,
  ADD COLUMN IF NOT EXISTS "metadata" JSONB,
  ADD COLUMN IF NOT EXISTS "order" TEXT,
  ADD COLUMN IF NOT EXISTS "orderItem" TEXT,
  ADD COLUMN IF NOT EXISTS "actor" TEXT,
  ADD COLUMN IF NOT EXISTS "approvedBy" TEXT,
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "Receipt" (
  "id" TEXT NOT NULL,
  "receiptNumber" TEXT NOT NULL DEFAULT '',
  "kind" TEXT NOT NULL DEFAULT 'sale',
  "amount" INTEGER NOT NULL,
  "currencyCode" TEXT NOT NULL DEFAULT '',
  "snapshot" JSONB,
  "issuedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "order" TEXT,
  "payment" TEXT,
  "refund" TEXT,
  "correctsReceipt" TEXT,
  "issuedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "Receipt"
  ADD COLUMN IF NOT EXISTS "id" TEXT,
  ADD COLUMN IF NOT EXISTS "receiptNumber" TEXT,
  ADD COLUMN IF NOT EXISTS "kind" TEXT,
  ADD COLUMN IF NOT EXISTS "amount" INTEGER,
  ADD COLUMN IF NOT EXISTS "currencyCode" TEXT,
  ADD COLUMN IF NOT EXISTS "snapshot" JSONB,
  ADD COLUMN IF NOT EXISTS "issuedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "order" TEXT,
  ADD COLUMN IF NOT EXISTS "payment" TEXT,
  ADD COLUMN IF NOT EXISTS "refund" TEXT,
  ADD COLUMN IF NOT EXISTS "correctsReceipt" TEXT,
  ADD COLUMN IF NOT EXISTS "issuedBy" TEXT,
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "Refund" (
  "id" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL DEFAULT '',
  "amount" INTEGER NOT NULL,
  "currencyCode" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'processing',
  "reason" TEXT NOT NULL DEFAULT '',
  "providerRefundId" TEXT NOT NULL DEFAULT '',
  "providerData" JSONB,
  "processedAt" TIMESTAMP(3),
  "payment" TEXT,
  "order" TEXT,
  "requestedBy" TEXT,
  "approvedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "Refund"
  ADD COLUMN IF NOT EXISTS "id" TEXT,
  ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
  ADD COLUMN IF NOT EXISTS "amount" INTEGER,
  ADD COLUMN IF NOT EXISTS "currencyCode" TEXT,
  ADD COLUMN IF NOT EXISTS "status" TEXT,
  ADD COLUMN IF NOT EXISTS "reason" TEXT,
  ADD COLUMN IF NOT EXISTS "providerRefundId" TEXT,
  ADD COLUMN IF NOT EXISTS "providerData" JSONB,
  ADD COLUMN IF NOT EXISTS "processedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "payment" TEXT,
  ADD COLUMN IF NOT EXISTS "order" TEXT,
  ADD COLUMN IF NOT EXISTS "requestedBy" TEXT,
  ADD COLUMN IF NOT EXISTS "approvedBy" TEXT,
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "PaymentWebhookEvent" (
  "id" TEXT NOT NULL,
  "eventKey" TEXT NOT NULL DEFAULT '',
  "providerCode" TEXT NOT NULL DEFAULT '',
  "providerEventId" TEXT NOT NULL DEFAULT '',
  "eventType" TEXT NOT NULL DEFAULT '',
  "status" TEXT DEFAULT 'received',
  "payload" JSONB,
  "rawBody" TEXT NOT NULL DEFAULT '',
  "error" TEXT NOT NULL DEFAULT '',
  "attempts" INTEGER DEFAULT 0,
  "receivedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "processedAt" TIMESTAMP(3),
  "payment" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "PaymentWebhookEvent"
  ADD COLUMN IF NOT EXISTS "id" TEXT,
  ADD COLUMN IF NOT EXISTS "eventKey" TEXT,
  ADD COLUMN IF NOT EXISTS "providerCode" TEXT,
  ADD COLUMN IF NOT EXISTS "providerEventId" TEXT,
  ADD COLUMN IF NOT EXISTS "eventType" TEXT,
  ADD COLUMN IF NOT EXISTS "status" TEXT,
  ADD COLUMN IF NOT EXISTS "payload" JSONB,
  ADD COLUMN IF NOT EXISTS "rawBody" TEXT,
  ADD COLUMN IF NOT EXISTS "error" TEXT,
  ADD COLUMN IF NOT EXISTS "attempts" INTEGER,
  ADD COLUMN IF NOT EXISTS "receivedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "processedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "payment" TEXT,
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

-- Some maintained databases received this table from an earlier generated
-- contract where status was a PostgreSQL enum. The current Keystone contract
-- stores status as text; convert without changing values before text backfills.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'PaymentWebhookEvent'
      AND column_name = 'status'
      AND data_type = 'USER-DEFINED'
  ) THEN
    ALTER TABLE "PaymentWebhookEvent"
      ALTER COLUMN "status" TYPE TEXT USING "status"::TEXT;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "KitchenTicketEvent" (
  "id" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "eventKey" TEXT NOT NULL DEFAULT '',
  "payload" JSONB,
  "occurredAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "ticket" TEXT,
  "order" TEXT,
  "orderItem" TEXT,
  "actor" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "KitchenTicketEvent"
  ADD COLUMN IF NOT EXISTS "id" TEXT,
  ADD COLUMN IF NOT EXISTS "eventType" TEXT,
  ADD COLUMN IF NOT EXISTS "eventKey" TEXT,
  ADD COLUMN IF NOT EXISTS "payload" JSONB,
  ADD COLUMN IF NOT EXISTS "occurredAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "ticket" TEXT,
  ADD COLUMN IF NOT EXISTS "order" TEXT,
  ADD COLUMN IF NOT EXISTS "orderItem" TEXT,
  ADD COLUMN IF NOT EXISTS "actor" TEXT,
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

-- Preserve existing nonblank sold snapshots. Empty/new values are populated
-- from the best current relational facts available at migration time.
UPDATE "OrderItem" oi
SET
  "itemNameSnapshot" = CASE
    WHEN NULLIF(BTRIM(oi."itemNameSnapshot"), '') IS NOT NULL THEN oi."itemNameSnapshot"
    ELSE COALESCE(NULLIF(mi."name", ''), 'Legacy item')
  END,
  "itemThumbnailSnapshot" = CASE
    WHEN NULLIF(BTRIM(oi."itemThumbnailSnapshot"), '') IS NOT NULL THEN oi."itemThumbnailSnapshot"
    ELSE COALESCE((
      SELECT image."imagePath"
      FROM "_MenuItem_menuItemImages" link
      JOIN "MenuItemImage" image ON image."id" = link."B"
      WHERE link."A" = mi."id"
      ORDER BY image."order" NULLS LAST, image."id"
      LIMIT 1
    ), '')
  END,
  "kitchenStationSnapshot" = CASE
    WHEN NULLIF(BTRIM(oi."kitchenStationSnapshot"), '') IS NOT NULL THEN oi."kitchenStationSnapshot"
    ELSE COALESCE(NULLIF(mi."kitchenStation", ''), 'expo')
  END,
  "menuItemIdSnapshot" = CASE
    WHEN NULLIF(BTRIM(oi."menuItemIdSnapshot"), '') IS NOT NULL THEN oi."menuItemIdSnapshot"
    ELSE COALESCE(oi."menuItem", '')
  END,
  "originalOrderIdSnapshot" = CASE
    WHEN NULLIF(BTRIM(oi."originalOrderIdSnapshot"), '') IS NOT NULL THEN oi."originalOrderIdSnapshot"
    ELSE COALESCE(oi."order", '')
  END
FROM "MenuItem" mi
WHERE mi."id" = oi."menuItem";

-- Orphaned historical lines retain explicit deterministic placeholders rather
-- than borrowing facts from another item.
UPDATE "OrderItem"
SET
  "itemNameSnapshot" = COALESCE(NULLIF("itemNameSnapshot", ''), 'Legacy item'),
  "itemThumbnailSnapshot" = COALESCE("itemThumbnailSnapshot", ''),
  "kitchenStationSnapshot" = COALESCE(NULLIF("kitchenStationSnapshot", ''), 'expo'),
  "menuItemIdSnapshot" = COALESCE("menuItemIdSnapshot", "menuItem", ''),
  "originalOrderIdSnapshot" = COALESCE("originalOrderIdSnapshot", "order", ''),
  "adjustmentTotal" = COALESCE("adjustmentTotal", 0),
  "isVoided" = COALESCE("isVoided", false),
  "voidReason" = COALESCE("voidReason", '');

UPDATE "OrderItem" oi
SET "modifiersSnapshot" = COALESCE((
  SELECT JSONB_AGG(
    JSONB_BUILD_OBJECT(
      'id', modifier."id",
      'name', modifier."name",
      'modifierGroup', modifier."modifierGroup",
      'modifierGroupLabel', NULLIF(modifier."modifierGroupLabel", ''),
      'priceAdjustment', COALESCE(modifier."priceAdjustment", 0)
    ) ORDER BY modifier."id"
  )
  FROM "_OrderItem_appliedModifiers" link
  JOIN "MenuItemModifier" modifier ON modifier."id" = link."A"
  WHERE link."B" = oi."id"
), '[]'::JSONB)
WHERE oi."modifiersSnapshot" IS NULL;

-- Historical gift-card rows used signed amounts. Reconstruct each known
-- balance-after value backwards from the card's current balance; this exactly
-- preserves the current card balance. Orphan transactions receive 0 because
-- no defensible opening/current balance exists. Existing populated values win.
WITH history AS (
  SELECT
    gct."id",
    COALESCE(
      card."balance" - COALESCE(
        SUM(gct."amount") OVER (
          PARTITION BY COALESCE(gct."giftCard", gct."id")
          ORDER BY gct."createdAt", gct."id"
          ROWS BETWEEN 1 FOLLOWING AND UNBOUNDED FOLLOWING
        ),
        0
      ),
      0
    )::INTEGER AS reconstructed_balance
  FROM "GiftCardTransaction" gct
  LEFT JOIN "GiftCard" card ON card."id" = gct."giftCard"
)
UPDATE "GiftCardTransaction" gct
SET "balanceAfter" = history.reconstructed_balance
FROM history
WHERE gct."id" = history."id"
  AND gct."balanceAfter" IS NULL;

UPDATE "GiftCardTransaction"
SET "type" = CASE
  WHEN "type" IS NOT NULL AND BTRIM("type") <> '' THEN "type"
  WHEN "amount" < 0 THEN 'redeem'
  ELSE 'adjustment'
END;

-- Deterministically fill missing keys and repair only the second/subsequent
-- copies of duplicate nonblank keys. The lowest lexical id retains the original
-- key; rewritten keys are stable id-derived values. Collision suffixes are
-- deterministic and never overwrite another row's key.
CREATE OR REPLACE FUNCTION pg_temp.backfill_unique_text_key(
  target_table REGCLASS,
  key_column TEXT,
  key_prefix TEXT
) RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  target_row RECORD;
  candidate TEXT;
  base_candidate TEXT;
  collision BOOLEAN;
  suffix INTEGER;
BEGIN
  FOR target_row IN EXECUTE FORMAT(
    'SELECT id::text AS id FROM %s current_row
     WHERE %I IS NULL
        OR BTRIM(%I) = ''''
        OR (
          SELECT COUNT(*) FROM %s earlier
          WHERE earlier.%I = current_row.%I
            AND earlier.id::text <= current_row.id::text
        ) > 1
     ORDER BY id::text',
    target_table, key_column, key_column,
    target_table, key_column, key_column
  ) LOOP
    base_candidate := key_prefix || target_row.id;
    candidate := base_candidate;
    suffix := 0;
    LOOP
      EXECUTE FORMAT(
        'SELECT EXISTS (
           SELECT 1 FROM %s
           WHERE %I = $1 AND id::text <> $2
         )',
        target_table, key_column
      ) INTO collision USING candidate, target_row.id;
      EXIT WHEN NOT collision;
      suffix := suffix + 1;
      candidate := base_candidate || ':' || suffix::text;
    END LOOP;
    EXECUTE FORMAT('UPDATE %s SET %I = $1 WHERE id::text = $2', target_table, key_column)
      USING candidate, target_row.id;
  END LOOP;
END;
$$;

SELECT pg_temp.backfill_unique_text_key('"GiftCardTransaction"'::REGCLASS, 'idempotencyKey', 'legacy:gift-card-transaction:');
SELECT pg_temp.backfill_unique_text_key('"Payment"'::REGCLASS, 'idempotencyKey', 'legacy:payment:');
SELECT pg_temp.backfill_unique_text_key('"PaymentSession"'::REGCLASS, 'idempotencyKey', 'legacy:payment-session:');
SELECT pg_temp.backfill_unique_text_key('"StockMovement"'::REGCLASS, 'eventKey', 'legacy:stock-movement:');
SELECT pg_temp.backfill_unique_text_key('"WasteLog"'::REGCLASS, 'eventKey', 'legacy:waste-log:');
SELECT pg_temp.backfill_unique_text_key('"OrderAdjustment"'::REGCLASS, 'idempotencyKey', 'legacy:order-adjustment:');
SELECT pg_temp.backfill_unique_text_key('"Receipt"'::REGCLASS, 'receiptNumber', 'legacy:receipt:');
SELECT pg_temp.backfill_unique_text_key('"Refund"'::REGCLASS, 'idempotencyKey', 'legacy:refund:');
SELECT pg_temp.backfill_unique_text_key('"PaymentWebhookEvent"'::REGCLASS, 'eventKey', 'legacy:payment-webhook-event:');
SELECT pg_temp.backfill_unique_text_key('"KitchenTicketEvent"'::REGCLASS, 'eventKey', 'legacy:kitchen-ticket-event:');

-- Deterministic required-field backfills for partially-created drifted tables.
UPDATE "AuditEvent" SET
  "eventType" = COALESCE(NULLIF("eventType", ''), 'legacy'),
  "entityType" = COALESCE(NULLIF("entityType", ''), 'Unknown'),
  "entityId" = COALESCE("entityId", ''),
  "reason" = COALESCE("reason", ''),
  "occurredAt" = COALESCE("occurredAt", "createdAt", CURRENT_TIMESTAMP),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", "createdAt", CURRENT_TIMESTAMP);
UPDATE "OrderAdjustment" SET
  "type" = COALESCE(NULLIF("type", ''), 'adjustment'),
  "amount" = COALESCE("amount", 0),
  "reason" = COALESCE("reason", ''),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", "createdAt", CURRENT_TIMESTAMP);
UPDATE "Receipt" SET
  "kind" = COALESCE(NULLIF("kind", ''), 'sale'),
  "amount" = COALESCE("amount", 0),
  "currencyCode" = COALESCE(NULLIF("currencyCode", ''), 'USD'),
  "issuedAt" = COALESCE("issuedAt", "createdAt", CURRENT_TIMESTAMP),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", "createdAt", CURRENT_TIMESTAMP);
UPDATE "Refund" SET
  "amount" = COALESCE("amount", 0),
  "currencyCode" = COALESCE(NULLIF("currencyCode", ''), 'USD'),
  "status" = COALESCE(NULLIF("status", ''), 'processing'),
  "reason" = COALESCE("reason", ''),
  "providerRefundId" = COALESCE("providerRefundId", ''),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", "createdAt", CURRENT_TIMESTAMP);
UPDATE "PaymentWebhookEvent" SET
  "providerCode" = COALESCE("providerCode", ''),
  "providerEventId" = COALESCE("providerEventId", ''),
  "eventType" = COALESCE(NULLIF("eventType", ''), 'legacy'),
  "status" = COALESCE(NULLIF("status", ''), 'received'),
  "rawBody" = COALESCE("rawBody", ''),
  "error" = COALESCE("error", ''),
  "attempts" = COALESCE("attempts", 0),
  "receivedAt" = COALESCE("receivedAt", "createdAt", CURRENT_TIMESTAMP),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", "createdAt", CURRENT_TIMESTAMP);
UPDATE "KitchenTicketEvent" SET
  "eventType" = COALESCE(NULLIF("eventType", ''), 'legacy'),
  "occurredAt" = COALESCE("occurredAt", "createdAt", CURRENT_TIMESTAMP),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", "createdAt", CURRENT_TIMESTAMP);

UPDATE "Payment" SET "refundedAmount" = COALESCE("refundedAmount", 0);
UPDATE "StockMovement" SET
  "referenceId" = COALESCE("referenceId", ''),
  "referenceType" = COALESCE("referenceType", '');
UPDATE "WasteLog" SET "reversalReason" = COALESCE("reversalReason", '');
UPDATE "StoreSettings" SET
  "logoColor" = COALESCE("logoColor", '0'),
  "logoIcon" = COALESCE("logoIcon", '<svg xmlns="http://www.w3.org/2000/svg" fill="none" height="100%" width="100%" viewBox="0 0 200 200"><g clip-path="url(#restaurant-logo-clip)"><path fill-rule="evenodd" clip-rule="evenodd" d="M107.143 0H92.8571V63.2531L69.1621 4.60582L55.9166 9.95735L80.2255 70.1239L34.3401 24.2385L24.2386 34.3401L68.2177 78.3191L11.2241 53.4181L5.50459 66.5089L65.8105 92.8571H0V107.143H65.8104L5.50461 133.491L11.2241 146.582L68.2176 121.681L24.2386 165.66L34.3401 175.761L80.2255 129.876L55.9166 190.043L69.1621 195.394L92.8571 136.747V200H107.143V136.747L130.838 195.394L144.083 190.043L119.775 129.876L165.66 175.761L175.761 165.66L131.782 121.681L188.776 146.582L194.495 133.491L134.19 107.143H200V92.8571H134.189L194.495 66.5089L188.776 53.4181L131.782 78.3191L175.761 34.34L165.66 24.2385L119.775 70.1238L144.083 9.95735L130.838 4.60582L107.143 63.2531V0Z" fill="url(#restaurant-logo-gradient)"/></g><defs><linearGradient id="restaurant-logo-gradient" x1="14" y1="26" x2="179" y2="179.5" gradientUnits="userSpaceOnUse"><stop stop-color="#5c6bc0"/><stop offset="1" stop-color="#4f39f6"/></linearGradient><clipPath id="restaurant-logo-clip"><rect width="200" height="200" fill="white"/></clipPath></defs></svg>');

-- Enforce source-schema defaults and requiredness after all backfills.
ALTER TABLE "GiftCardTransaction"
  ALTER COLUMN "idempotencyKey" SET DEFAULT '',
  ALTER COLUMN "idempotencyKey" SET NOT NULL,
  ALTER COLUMN "type" DROP DEFAULT,
  ALTER COLUMN "type" SET NOT NULL,
  ALTER COLUMN "balanceAfter" DROP DEFAULT,
  ALTER COLUMN "balanceAfter" SET NOT NULL;
ALTER TABLE "OrderItem"
  ALTER COLUMN "adjustmentTotal" SET DEFAULT 0,
  ALTER COLUMN "isVoided" SET DEFAULT false,
  ALTER COLUMN "isVoided" SET NOT NULL,
  ALTER COLUMN "itemNameSnapshot" SET DEFAULT '',
  ALTER COLUMN "itemNameSnapshot" SET NOT NULL,
  ALTER COLUMN "itemThumbnailSnapshot" SET DEFAULT '',
  ALTER COLUMN "itemThumbnailSnapshot" SET NOT NULL,
  ALTER COLUMN "kitchenStationSnapshot" SET DEFAULT '',
  ALTER COLUMN "kitchenStationSnapshot" SET NOT NULL,
  ALTER COLUMN "menuItemIdSnapshot" SET DEFAULT '',
  ALTER COLUMN "menuItemIdSnapshot" SET NOT NULL,
  ALTER COLUMN "originalOrderIdSnapshot" SET DEFAULT '',
  ALTER COLUMN "originalOrderIdSnapshot" SET NOT NULL,
  ALTER COLUMN "voidReason" SET DEFAULT '',
  ALTER COLUMN "voidReason" SET NOT NULL;
ALTER TABLE "Payment"
  ALTER COLUMN "idempotencyKey" SET DEFAULT '',
  ALTER COLUMN "idempotencyKey" SET NOT NULL,
  ALTER COLUMN "refundedAmount" SET DEFAULT 0;
ALTER TABLE "StockMovement"
  ALTER COLUMN "eventKey" SET DEFAULT '',
  ALTER COLUMN "eventKey" SET NOT NULL,
  ALTER COLUMN "referenceId" SET DEFAULT '',
  ALTER COLUMN "referenceId" SET NOT NULL,
  ALTER COLUMN "referenceType" SET DEFAULT '',
  ALTER COLUMN "referenceType" SET NOT NULL;
ALTER TABLE "StoreSettings"
  ALTER COLUMN "logoColor" SET DEFAULT '0',
  ALTER COLUMN "logoColor" SET NOT NULL,
  ALTER COLUMN "logoIcon" SET DEFAULT '<svg xmlns="http://www.w3.org/2000/svg" fill="none" height="100%" width="100%" viewBox="0 0 200 200"><g clip-path="url(#restaurant-logo-clip)"><path fill-rule="evenodd" clip-rule="evenodd" d="M107.143 0H92.8571V63.2531L69.1621 4.60582L55.9166 9.95735L80.2255 70.1239L34.3401 24.2385L24.2386 34.3401L68.2177 78.3191L11.2241 53.4181L5.50459 66.5089L65.8105 92.8571H0V107.143H65.8104L5.50461 133.491L11.2241 146.582L68.2176 121.681L24.2386 165.66L34.3401 175.761L80.2255 129.876L55.9166 190.043L69.1621 195.394L92.8571 136.747V200H107.143V136.747L130.838 195.394L144.083 190.043L119.775 129.876L165.66 175.761L175.761 165.66L131.782 121.681L188.776 146.582L194.495 133.491L134.19 107.143H200V92.8571H134.189L194.495 66.5089L188.776 53.4181L131.782 78.3191L175.761 34.34L165.66 24.2385L119.775 70.1238L144.083 9.95735L130.838 4.60582L107.143 63.2531V0Z" fill="url(#restaurant-logo-gradient)"/></g><defs><linearGradient id="restaurant-logo-gradient" x1="14" y1="26" x2="179" y2="179.5" gradientUnits="userSpaceOnUse"><stop stop-color="#5c6bc0"/><stop offset="1" stop-color="#4f39f6"/></linearGradient><clipPath id="restaurant-logo-clip"><rect width="200" height="200" fill="white"/></clipPath></defs></svg>',
  ALTER COLUMN "logoIcon" SET NOT NULL;
ALTER TABLE "WasteLog"
  ALTER COLUMN "eventKey" SET DEFAULT '',
  ALTER COLUMN "eventKey" SET NOT NULL,
  ALTER COLUMN "reversalReason" SET DEFAULT '',
  ALTER COLUMN "reversalReason" SET NOT NULL;

ALTER TABLE "AuditEvent"
  ALTER COLUMN "eventType" SET DEFAULT '', ALTER COLUMN "eventType" SET NOT NULL,
  ALTER COLUMN "entityType" SET DEFAULT '', ALTER COLUMN "entityType" SET NOT NULL,
  ALTER COLUMN "entityId" SET DEFAULT '', ALTER COLUMN "entityId" SET NOT NULL,
  ALTER COLUMN "reason" SET DEFAULT '', ALTER COLUMN "reason" SET NOT NULL,
  ALTER COLUMN "occurredAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "OrderAdjustment"
  ALTER COLUMN "idempotencyKey" SET DEFAULT '', ALTER COLUMN "idempotencyKey" SET NOT NULL,
  ALTER COLUMN "type" DROP DEFAULT, ALTER COLUMN "type" SET NOT NULL,
  ALTER COLUMN "amount" DROP DEFAULT, ALTER COLUMN "amount" SET NOT NULL,
  ALTER COLUMN "reason" SET DEFAULT '', ALTER COLUMN "reason" SET NOT NULL,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "Receipt"
  ALTER COLUMN "receiptNumber" SET DEFAULT '', ALTER COLUMN "receiptNumber" SET NOT NULL,
  ALTER COLUMN "kind" SET DEFAULT 'sale', ALTER COLUMN "kind" SET NOT NULL,
  ALTER COLUMN "amount" DROP DEFAULT, ALTER COLUMN "amount" SET NOT NULL,
  ALTER COLUMN "currencyCode" SET DEFAULT '', ALTER COLUMN "currencyCode" SET NOT NULL,
  ALTER COLUMN "issuedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "Refund"
  ALTER COLUMN "idempotencyKey" SET DEFAULT '', ALTER COLUMN "idempotencyKey" SET NOT NULL,
  ALTER COLUMN "amount" DROP DEFAULT, ALTER COLUMN "amount" SET NOT NULL,
  ALTER COLUMN "currencyCode" SET DEFAULT '', ALTER COLUMN "currencyCode" SET NOT NULL,
  ALTER COLUMN "status" SET DEFAULT 'processing', ALTER COLUMN "status" SET NOT NULL,
  ALTER COLUMN "reason" SET DEFAULT '', ALTER COLUMN "reason" SET NOT NULL,
  ALTER COLUMN "providerRefundId" SET DEFAULT '', ALTER COLUMN "providerRefundId" SET NOT NULL,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "PaymentWebhookEvent"
  ALTER COLUMN "eventKey" SET DEFAULT '', ALTER COLUMN "eventKey" SET NOT NULL,
  ALTER COLUMN "providerCode" SET DEFAULT '', ALTER COLUMN "providerCode" SET NOT NULL,
  ALTER COLUMN "providerEventId" SET DEFAULT '', ALTER COLUMN "providerEventId" SET NOT NULL,
  ALTER COLUMN "eventType" SET DEFAULT '', ALTER COLUMN "eventType" SET NOT NULL,
  ALTER COLUMN "status" SET DEFAULT 'received',
  ALTER COLUMN "rawBody" SET DEFAULT '', ALTER COLUMN "rawBody" SET NOT NULL,
  ALTER COLUMN "error" SET DEFAULT '', ALTER COLUMN "error" SET NOT NULL,
  ALTER COLUMN "attempts" SET DEFAULT 0,
  ALTER COLUMN "receivedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "updatedAt" SET NOT NULL;
ALTER TABLE "KitchenTicketEvent"
  ALTER COLUMN "eventType" DROP DEFAULT, ALTER COLUMN "eventType" SET NOT NULL,
  ALTER COLUMN "eventKey" SET DEFAULT '', ALTER COLUMN "eventKey" SET NOT NULL,
  ALTER COLUMN "occurredAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP, ALTER COLUMN "updatedAt" SET NOT NULL;

-- Ensure every additive table has a primary key even if a partial drift table
-- was created without one. Existing primary keys, regardless of name, remain.
CREATE OR REPLACE FUNCTION pg_temp.ensure_id_primary_key(
  target_table REGCLASS,
  constraint_name TEXT
) RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = target_table AND contype = 'p'
  ) THEN
    EXECUTE FORMAT(
      'ALTER TABLE %s ADD CONSTRAINT %I PRIMARY KEY ("id")',
      target_table, constraint_name
    );
  END IF;
END;
$$;
SELECT pg_temp.ensure_id_primary_key('"AuditEvent"'::REGCLASS, 'AuditEvent_pkey');
SELECT pg_temp.ensure_id_primary_key('"OrderAdjustment"'::REGCLASS, 'OrderAdjustment_pkey');
SELECT pg_temp.ensure_id_primary_key('"Receipt"'::REGCLASS, 'Receipt_pkey');
SELECT pg_temp.ensure_id_primary_key('"Refund"'::REGCLASS, 'Refund_pkey');
SELECT pg_temp.ensure_id_primary_key('"PaymentWebhookEvent"'::REGCLASS, 'PaymentWebhookEvent_pkey');
SELECT pg_temp.ensure_id_primary_key('"KitchenTicketEvent"'::REGCLASS, 'KitchenTicketEvent_pkey');

-- Rebuild unique indexes after key repair. This both deduplicates the five
-- warned existing-table keys and verifies that drifted named indexes cannot
-- silently leave weaker/non-unique definitions behind.
DROP INDEX IF EXISTS "OrderAdjustment_idempotencyKey_key";
DROP INDEX IF EXISTS "Receipt_receiptNumber_key";
DROP INDEX IF EXISTS "Refund_idempotencyKey_key";
DROP INDEX IF EXISTS "PaymentWebhookEvent_eventKey_key";
DROP INDEX IF EXISTS "KitchenTicketEvent_eventKey_key";
DROP INDEX IF EXISTS "GiftCardTransaction_idempotencyKey_key";
DROP INDEX IF EXISTS "Payment_idempotencyKey_key";
DROP INDEX IF EXISTS "PaymentSession_idempotencyKey_key";
DROP INDEX IF EXISTS "StockMovement_eventKey_key";
DROP INDEX IF EXISTS "WasteLog_eventKey_key";

CREATE UNIQUE INDEX "OrderAdjustment_idempotencyKey_key" ON "OrderAdjustment"("idempotencyKey");
CREATE UNIQUE INDEX "Receipt_receiptNumber_key" ON "Receipt"("receiptNumber");
CREATE UNIQUE INDEX "Refund_idempotencyKey_key" ON "Refund"("idempotencyKey");
CREATE UNIQUE INDEX "PaymentWebhookEvent_eventKey_key" ON "PaymentWebhookEvent"("eventKey");
CREATE UNIQUE INDEX "KitchenTicketEvent_eventKey_key" ON "KitchenTicketEvent"("eventKey");
CREATE UNIQUE INDEX "GiftCardTransaction_idempotencyKey_key" ON "GiftCardTransaction"("idempotencyKey");
CREATE UNIQUE INDEX "Payment_idempotencyKey_key" ON "Payment"("idempotencyKey");
CREATE UNIQUE INDEX "PaymentSession_idempotencyKey_key" ON "PaymentSession"("idempotencyKey");
CREATE UNIQUE INDEX "StockMovement_eventKey_key" ON "StockMovement"("eventKey");
CREATE UNIQUE INDEX "WasteLog_eventKey_key" ON "WasteLog"("eventKey");

-- Non-unique access-path indexes are safe to retain when already present.
CREATE INDEX IF NOT EXISTS "AuditEvent_eventType_idx" ON "AuditEvent"("eventType");
CREATE INDEX IF NOT EXISTS "AuditEvent_entityType_idx" ON "AuditEvent"("entityType");
CREATE INDEX IF NOT EXISTS "AuditEvent_entityId_idx" ON "AuditEvent"("entityId");
CREATE INDEX IF NOT EXISTS "AuditEvent_occurredAt_idx" ON "AuditEvent"("occurredAt");
CREATE INDEX IF NOT EXISTS "AuditEvent_actor_idx" ON "AuditEvent"("actor");
CREATE INDEX IF NOT EXISTS "AuditEvent_approver_idx" ON "AuditEvent"("approver");
CREATE INDEX IF NOT EXISTS "OrderAdjustment_order_idx" ON "OrderAdjustment"("order");
CREATE INDEX IF NOT EXISTS "OrderAdjustment_orderItem_idx" ON "OrderAdjustment"("orderItem");
CREATE INDEX IF NOT EXISTS "OrderAdjustment_actor_idx" ON "OrderAdjustment"("actor");
CREATE INDEX IF NOT EXISTS "OrderAdjustment_approvedBy_idx" ON "OrderAdjustment"("approvedBy");
CREATE INDEX IF NOT EXISTS "Receipt_issuedAt_idx" ON "Receipt"("issuedAt");
CREATE INDEX IF NOT EXISTS "Receipt_order_idx" ON "Receipt"("order");
CREATE INDEX IF NOT EXISTS "Receipt_payment_idx" ON "Receipt"("payment");
CREATE INDEX IF NOT EXISTS "Receipt_refund_idx" ON "Receipt"("refund");
CREATE INDEX IF NOT EXISTS "Receipt_correctsReceipt_idx" ON "Receipt"("correctsReceipt");
CREATE INDEX IF NOT EXISTS "Receipt_issuedBy_idx" ON "Receipt"("issuedBy");
CREATE INDEX IF NOT EXISTS "Refund_payment_idx" ON "Refund"("payment");
CREATE INDEX IF NOT EXISTS "Refund_order_idx" ON "Refund"("order");
CREATE INDEX IF NOT EXISTS "Refund_requestedBy_idx" ON "Refund"("requestedBy");
CREATE INDEX IF NOT EXISTS "Refund_approvedBy_idx" ON "Refund"("approvedBy");
CREATE INDEX IF NOT EXISTS "PaymentWebhookEvent_providerCode_idx" ON "PaymentWebhookEvent"("providerCode");
CREATE INDEX IF NOT EXISTS "PaymentWebhookEvent_providerEventId_idx" ON "PaymentWebhookEvent"("providerEventId");
CREATE INDEX IF NOT EXISTS "PaymentWebhookEvent_eventType_idx" ON "PaymentWebhookEvent"("eventType");
CREATE INDEX IF NOT EXISTS "PaymentWebhookEvent_receivedAt_idx" ON "PaymentWebhookEvent"("receivedAt");
CREATE INDEX IF NOT EXISTS "PaymentWebhookEvent_payment_idx" ON "PaymentWebhookEvent"("payment");
CREATE INDEX IF NOT EXISTS "KitchenTicketEvent_occurredAt_idx" ON "KitchenTicketEvent"("occurredAt");
CREATE INDEX IF NOT EXISTS "KitchenTicketEvent_ticket_idx" ON "KitchenTicketEvent"("ticket");
CREATE INDEX IF NOT EXISTS "KitchenTicketEvent_order_idx" ON "KitchenTicketEvent"("order");
CREATE INDEX IF NOT EXISTS "KitchenTicketEvent_orderItem_idx" ON "KitchenTicketEvent"("orderItem");
CREATE INDEX IF NOT EXISTS "KitchenTicketEvent_actor_idx" ON "KitchenTicketEvent"("actor");
CREATE INDEX IF NOT EXISTS "OrderItem_voidedBy_idx" ON "OrderItem"("voidedBy");
CREATE INDEX IF NOT EXISTS "OrderItem_approvedBy_idx" ON "OrderItem"("approvedBy");
CREATE INDEX IF NOT EXISTS "StockMovement_referenceId_idx" ON "StockMovement"("referenceId");
CREATE INDEX IF NOT EXISTS "WasteLog_reversedBy_idx" ON "WasteLog"("reversedBy");

-- Recreate this migration's foreign keys exactly. Dropping/re-adding a named
-- drift copy is transactional, preserves rows, and validates all existing
-- references instead of silently accepting a weaker definition.
ALTER TABLE "OrderItem" DROP CONSTRAINT IF EXISTS "OrderItem_voidedBy_fkey";
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_voidedBy_fkey" FOREIGN KEY ("voidedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderItem" DROP CONSTRAINT IF EXISTS "OrderItem_approvedBy_fkey";
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_approvedBy_fkey" FOREIGN KEY ("approvedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "WasteLog" DROP CONSTRAINT IF EXISTS "WasteLog_reversedBy_fkey";
ALTER TABLE "WasteLog" ADD CONSTRAINT "WasteLog_reversedBy_fkey" FOREIGN KEY ("reversedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuditEvent" DROP CONSTRAINT IF EXISTS "AuditEvent_actor_fkey";
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actor_fkey" FOREIGN KEY ("actor") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuditEvent" DROP CONSTRAINT IF EXISTS "AuditEvent_approver_fkey";
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_approver_fkey" FOREIGN KEY ("approver") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderAdjustment" DROP CONSTRAINT IF EXISTS "OrderAdjustment_order_fkey";
ALTER TABLE "OrderAdjustment" ADD CONSTRAINT "OrderAdjustment_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderAdjustment" DROP CONSTRAINT IF EXISTS "OrderAdjustment_orderItem_fkey";
ALTER TABLE "OrderAdjustment" ADD CONSTRAINT "OrderAdjustment_orderItem_fkey" FOREIGN KEY ("orderItem") REFERENCES "OrderItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderAdjustment" DROP CONSTRAINT IF EXISTS "OrderAdjustment_actor_fkey";
ALTER TABLE "OrderAdjustment" ADD CONSTRAINT "OrderAdjustment_actor_fkey" FOREIGN KEY ("actor") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderAdjustment" DROP CONSTRAINT IF EXISTS "OrderAdjustment_approvedBy_fkey";
ALTER TABLE "OrderAdjustment" ADD CONSTRAINT "OrderAdjustment_approvedBy_fkey" FOREIGN KEY ("approvedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Receipt" DROP CONSTRAINT IF EXISTS "Receipt_order_fkey";
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Receipt" DROP CONSTRAINT IF EXISTS "Receipt_payment_fkey";
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_payment_fkey" FOREIGN KEY ("payment") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Receipt" DROP CONSTRAINT IF EXISTS "Receipt_refund_fkey";
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_refund_fkey" FOREIGN KEY ("refund") REFERENCES "Refund"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Receipt" DROP CONSTRAINT IF EXISTS "Receipt_correctsReceipt_fkey";
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_correctsReceipt_fkey" FOREIGN KEY ("correctsReceipt") REFERENCES "Receipt"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Receipt" DROP CONSTRAINT IF EXISTS "Receipt_issuedBy_fkey";
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_issuedBy_fkey" FOREIGN KEY ("issuedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Refund" DROP CONSTRAINT IF EXISTS "Refund_payment_fkey";
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_payment_fkey" FOREIGN KEY ("payment") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Refund" DROP CONSTRAINT IF EXISTS "Refund_order_fkey";
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Refund" DROP CONSTRAINT IF EXISTS "Refund_requestedBy_fkey";
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_requestedBy_fkey" FOREIGN KEY ("requestedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Refund" DROP CONSTRAINT IF EXISTS "Refund_approvedBy_fkey";
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_approvedBy_fkey" FOREIGN KEY ("approvedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PaymentWebhookEvent" DROP CONSTRAINT IF EXISTS "PaymentWebhookEvent_payment_fkey";
ALTER TABLE "PaymentWebhookEvent" ADD CONSTRAINT "PaymentWebhookEvent_payment_fkey" FOREIGN KEY ("payment") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "KitchenTicketEvent" DROP CONSTRAINT IF EXISTS "KitchenTicketEvent_ticket_fkey";
ALTER TABLE "KitchenTicketEvent" ADD CONSTRAINT "KitchenTicketEvent_ticket_fkey" FOREIGN KEY ("ticket") REFERENCES "KitchenTicket"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "KitchenTicketEvent" DROP CONSTRAINT IF EXISTS "KitchenTicketEvent_order_fkey";
ALTER TABLE "KitchenTicketEvent" ADD CONSTRAINT "KitchenTicketEvent_order_fkey" FOREIGN KEY ("order") REFERENCES "RestaurantOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "KitchenTicketEvent" DROP CONSTRAINT IF EXISTS "KitchenTicketEvent_orderItem_fkey";
ALTER TABLE "KitchenTicketEvent" ADD CONSTRAINT "KitchenTicketEvent_orderItem_fkey" FOREIGN KEY ("orderItem") REFERENCES "OrderItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "KitchenTicketEvent" DROP CONSTRAINT IF EXISTS "KitchenTicketEvent_actor_fkey";
ALTER TABLE "KitchenTicketEvent" ADD CONSTRAINT "KitchenTicketEvent_actor_fkey" FOREIGN KEY ("actor") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('d56b1e73-b826-4c44-9a34-3682c0a0137d', '5d783c2a7a2946999f7793600ba879f14939767d9f44298fb623a79261516931', now(), '20260806072033_restaurant_bounded_core_20260806', 1);

-- ===== 20260807100000_idempotency_request_binding =====
BEGIN;

CREATE TABLE IF NOT EXISTS "IdempotencyKey" (
  "id" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL DEFAULT '',
  "requestMethod" TEXT NOT NULL DEFAULT 'POST',
  "requestParams" JSONB,
  "requestPath" TEXT NOT NULL DEFAULT '',
  "responseCode" INTEGER,
  "responseBody" JSONB,
  "recoveryPoint" TEXT NOT NULL DEFAULT 'started',
  "lockedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "IdempotencyKey_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "IdempotencyKey"
  ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
  ADD COLUMN IF NOT EXISTS "requestMethod" TEXT,
  ADD COLUMN IF NOT EXISTS "requestParams" JSONB,
  ADD COLUMN IF NOT EXISTS "requestPath" TEXT,
  ADD COLUMN IF NOT EXISTS "responseCode" INTEGER,
  ADD COLUMN IF NOT EXISTS "responseBody" JSONB,
  ADD COLUMN IF NOT EXISTS "recoveryPoint" TEXT,
  ADD COLUMN IF NOT EXISTS "lockedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

UPDATE "IdempotencyKey"
SET
  "idempotencyKey" = CASE
    WHEN NULLIF(BTRIM("idempotencyKey"), '') IS NULL THEN 'legacy:idempotency:' || "id"
    ELSE BTRIM("idempotencyKey")
  END,
  "requestMethod" = COALESCE(NULLIF(BTRIM("requestMethod"), ''), 'POST'),
  "requestPath" = COALESCE(NULLIF(BTRIM("requestPath"), ''), 'legacy'),
  "recoveryPoint" = COALESCE(NULLIF(BTRIM("recoveryPoint"), ''), 'started'),
  "createdAt" = COALESCE("createdAt", CURRENT_TIMESTAMP),
  "updatedAt" = COALESCE("updatedAt", CURRENT_TIMESTAMP);

WITH ranked AS (
  SELECT
    "id",
    "idempotencyKey",
    ROW_NUMBER() OVER (PARTITION BY "idempotencyKey" ORDER BY "createdAt", "id") AS duplicate_rank
  FROM "IdempotencyKey"
)
UPDATE "IdempotencyKey" AS target
SET "idempotencyKey" = ranked."idempotencyKey" || ':duplicate:' || target."id"
FROM ranked
WHERE target."id" = ranked."id" AND ranked.duplicate_rank > 1;

ALTER TABLE "IdempotencyKey"
  ALTER COLUMN "idempotencyKey" SET DEFAULT '',
  ALTER COLUMN "idempotencyKey" SET NOT NULL,
  ALTER COLUMN "requestMethod" SET DEFAULT 'POST',
  ALTER COLUMN "requestMethod" SET NOT NULL,
  ALTER COLUMN "requestPath" SET DEFAULT '',
  ALTER COLUMN "requestPath" SET NOT NULL,
  ALTER COLUMN "recoveryPoint" SET DEFAULT 'started',
  ALTER COLUMN "recoveryPoint" SET NOT NULL,
  ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "createdAt" SET NOT NULL,
  ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updatedAt" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "IdempotencyKey_idempotencyKey_key"
  ON "IdempotencyKey"("idempotencyKey");

COMMIT;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('67648d99-dd6f-4c19-ad03-3f6bf68ce967', 'b5e173af54585dda519765a6c6297c5f02e804a883d7855cc2f41f199cdd0633', now(), '20260807100000_idempotency_request_binding', 1);

-- ===== 20260807120000_atomic_approval_evidence =====
BEGIN;

-- Durable, idempotent audit identity for transactional evidence writes.
ALTER TABLE "AuditEvent" ADD COLUMN IF NOT EXISTS "eventKey" TEXT;
UPDATE "AuditEvent"
SET "eventKey" = 'legacy:audit:' || "id"
WHERE "eventKey" IS NULL OR btrim("eventKey") = '';

WITH ranked AS (
  SELECT "id", "eventKey", row_number() OVER (PARTITION BY "eventKey" ORDER BY "createdAt", "id") AS ordinal
  FROM "AuditEvent"
)
UPDATE "AuditEvent" AS target
SET "eventKey" = target."eventKey" || ':duplicate:' || ranked.ordinal || ':' || target."id"
FROM ranked
WHERE target."id" = ranked."id" AND ranked.ordinal > 1;

ALTER TABLE "AuditEvent" ALTER COLUMN "eventKey" SET DEFAULT '';
ALTER TABLE "AuditEvent" ALTER COLUMN "eventKey" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "AuditEvent_eventKey_key" ON "AuditEvent"("eventKey");

-- One approval is requested by the operation actor, approved by a different
-- authorized session, then consumed atomically with the correction/refund.
CREATE TABLE IF NOT EXISTS "ManagerApproval" (
  "id" TEXT NOT NULL,
  "actionType" TEXT NOT NULL,
  "targetId" TEXT NOT NULL DEFAULT '',
  "reason" TEXT NOT NULL DEFAULT '',
  "amount" INTEGER,
  "requestFingerprint" TEXT NOT NULL DEFAULT '',
  "requestPayload" JSONB,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "requestedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "approvedAt" TIMESTAMP(3),
  "consumedAt" TIMESTAMP(3),
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "consumedEntityType" TEXT NOT NULL DEFAULT '',
  "consumedEntityId" TEXT NOT NULL DEFAULT '',
  "requestedBy" TEXT,
  "approvedBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ManagerApproval_pkey" PRIMARY KEY ("id")
);

DO $$
DECLARE
  primary_columns TEXT[];
BEGIN
  SELECT array_agg(attribute.attname ORDER BY key_column.ordinality)
    INTO primary_columns
  FROM pg_constraint constraint_row
  JOIN unnest(constraint_row.conkey) WITH ORDINALITY AS key_column(attnum, ordinality) ON TRUE
  JOIN pg_attribute attribute
    ON attribute.attrelid = constraint_row.conrelid AND attribute.attnum = key_column.attnum
  WHERE constraint_row.conrelid = '"ManagerApproval"'::regclass
    AND constraint_row.contype = 'p';

  IF primary_columns IS DISTINCT FROM ARRAY['id']::TEXT[] THEN
    RAISE EXCEPTION 'ManagerApproval must have id as its sole primary key; found %', primary_columns;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "ManagerApproval_actionType_idx" ON "ManagerApproval"("actionType");
CREATE INDEX IF NOT EXISTS "ManagerApproval_targetId_idx" ON "ManagerApproval"("targetId");
CREATE INDEX IF NOT EXISTS "ManagerApproval_status_idx" ON "ManagerApproval"("status");
CREATE INDEX IF NOT EXISTS "ManagerApproval_requestedAt_idx" ON "ManagerApproval"("requestedAt");
CREATE INDEX IF NOT EXISTS "ManagerApproval_expiresAt_idx" ON "ManagerApproval"("expiresAt");
CREATE INDEX IF NOT EXISTS "ManagerApproval_requestedBy_idx" ON "ManagerApproval"("requestedBy");
CREATE INDEX IF NOT EXISTS "ManagerApproval_approvedBy_idx" ON "ManagerApproval"("approvedBy");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ManagerApproval_requestedBy_fkey') THEN
    ALTER TABLE "ManagerApproval"
      ADD CONSTRAINT "ManagerApproval_requestedBy_fkey"
      FOREIGN KEY ("requestedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ManagerApproval_approvedBy_fkey') THEN
    ALTER TABLE "ManagerApproval"
      ADD CONSTRAINT "ManagerApproval_approvedBy_fkey"
      FOREIGN KEY ("approvedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

COMMIT;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('1abfc4e2-455f-49ee-8b21-7df7d6c38702', 'c021609cea0265eb52f53f8e8f5b25af1af85a263910c9220c1223103a99cff3', now(), '20260807120000_atomic_approval_evidence', 1);

-- ===== 20261102220000_user_has_account =====
-- Additive: marks a customer who registered an account (storefront sign-up) as opposed to a
-- per-checkout guest user. Existing rows stay false: restaurant data has no reliable signal that
-- separates an old sign-up from an old guest checkout (every customer row was created through the
-- same public createUser with a phone and no addresses; only the 4 staff/role users differ), so
-- nothing is backfilled and old rows are never treated as retirable guests (see the epoch guard
-- in features/keystone/security/guest-user.ts).
ALTER TABLE "User" ADD COLUMN "hasAccount" BOOLEAN NOT NULL DEFAULT false;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('91dcfe25-96fd-443b-a4cc-21226042b14d', '841f4f0fa3d85653d8a49af801a4a57192445954806b6c67c11c1232d093fcdb', now(), '20261102220000_user_has_account', 1);

-- ===== 20261106000000_order_ahead =====
-- Additive: order ahead. A cart may choose a pickup/delivery time; an order remembers it and the
-- time the kitchen should start it. NULL keeps today's "as soon as possible" behaviour.
ALTER TABLE "Cart" ADD COLUMN "scheduledFor" TIMESTAMP(3);
ALTER TABLE "RestaurantOrder" ADD COLUMN "scheduledFor" TIMESTAMP(3);
ALTER TABLE "RestaurantOrder" ADD COLUMN "fireAt" TIMESTAMP(3);
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('0739eea1-4097-4379-9112-fbc4ad0b6407', '627b261090a6321c41cbbb30c42cb370e77fa449609c4227085c97cda5dc6848', now(), '20261106000000_order_ahead', 1);

-- ===== 20261106070000_registry_logo_default =====
-- StoreSettings: the default mark is now the registry "refractional" icon at hue 0.
ALTER TABLE "StoreSettings" ALTER COLUMN "logoIcon" SET DEFAULT '<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#444ce7"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#155eef"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#8098f9"/></svg>';
-- Records still on the old non-registry default (CUSTOM) move to the new mark.
UPDATE "StoreSettings" SET "logoIcon" = '<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#444ce7"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#155eef"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#8098f9"/></svg>' WHERE "logoIcon" = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" height="100%" width="100%" viewBox="0 0 200 200"><g clip-path="url(#restaurant-logo-clip)"><path fill-rule="evenodd" clip-rule="evenodd" d="M107.143 0H92.8571V63.2531L69.1621 4.60582L55.9166 9.95735L80.2255 70.1239L34.3401 24.2385L24.2386 34.3401L68.2177 78.3191L11.2241 53.4181L5.50459 66.5089L65.8105 92.8571H0V107.143H65.8104L5.50461 133.491L11.2241 146.582L68.2176 121.681L24.2386 165.66L34.3401 175.761L80.2255 129.876L55.9166 190.043L69.1621 195.394L92.8571 136.747V200H107.143V136.747L130.838 195.394L144.083 190.043L119.775 129.876L165.66 175.761L175.761 165.66L131.782 121.681L188.776 146.582L194.495 133.491L134.19 107.143H200V92.8571H134.189L194.495 66.5089L188.776 53.4181L131.782 78.3191L175.761 34.34L165.66 24.2385L119.775 70.1238L144.083 9.95735L130.838 4.60582L107.143 63.2531V0Z" fill="url(#restaurant-logo-gradient)"/></g><defs><linearGradient id="restaurant-logo-gradient" x1="14" y1="26" x2="179" y2="179.5" gradientUnits="userSpaceOnUse"><stop stop-color="#5c6bc0"/><stop offset="1" stop-color="#4f39f6"/></linearGradient><clipPath id="restaurant-logo-clip"><rect width="200" height="200" fill="white"/></clipPath></defs></svg>';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('700942f2-0fb3-4525-927e-71f3231a1453', '58c1df0932ad0d8f03c57a8cb0b77423453ecd77cd3bf1446613df2e4661289c', now(), '20261106070000_registry_logo_default', 1);

-- ===== 20261106090000_logo_hue_not_purple =====
-- StoreSettings: the default mark colour is never purple, indigo or violet (owner rule, 2026-11-06).
ALTER TABLE "StoreSettings" ALTER COLUMN "logoColor" SET DEFAULT '240';
-- Records still on the old default colour (which rendered purple/indigo) take the new one; marks a merchant changed are left alone.
UPDATE "StoreSettings" SET "logoIcon" = '<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#444ce7"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#155eef"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#8098f9"/></svg>', "logoColor" = '240' WHERE "logoIcon" IN ('<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#444ce7"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#155eef"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#8098f9"/></svg>', '<svg fill="none" height="100%" viewBox="0 0 48 48" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="m48 11h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#087443"/><path d="m46 19h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#16b364"/><path d="m44 27h-17.0775c-1.2151 0-2.3644.5524-3.1235 1.5012l-1.598 1.9976c-.7591.9488-1.9084 1.5012-3.1235 1.5012h-15.0775l-4 5h17.0775c1.2151 0 2.3644-.5524 3.1235-1.5012l1.598-1.9976c.7591-.9488 1.9084-1.5012 3.1235-1.5012h15.0775z" fill="#73e2a3"/></svg>') AND "logoColor" = '0';
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('b347d127-41e9-4dbb-b0b0-1df1c7638e10', '62a4164d147dc4e0d661d7f9bf4cb715f3b06e50560624bb83c8e5c28fd5f491', now(), '20261106090000_logo_hue_not_purple', 1);

-- ===== 20261108090000_invariants_money_party_time =====
-- Invariants the app relies on, backed by the database (2026-11-08).
-- CHECKs are NOT VALID: every new or changed row is checked, while a row written
-- mid-deploy cannot fail the deploy. The live data was checked first and had no violations.
-- Ingredient.currentStock deliberately has no floor: completing an order records
-- theoretical depletion for food already sold, and a later stock count corrects drift.

-- 1. Money
ALTER TABLE "GiftCard" ADD CONSTRAINT "GiftCard_balance_bounds"
  CHECK ("value" > 0 AND "balance" >= 0 AND "balance" <= "value") NOT VALID;
ALTER TABLE "GiftCardTransaction" ADD CONSTRAINT "GiftCardTransaction_balance_not_negative"
  CHECK ("balanceAfter" >= 0) NOT VALID;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_refund_bounds"
  CHECK ("amount" >= 0 AND COALESCE("refundedAmount", 0) >= 0 AND COALESCE("refundedAmount", 0) <= "amount") NOT VALID;
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_amount_positive"
  CHECK ("amount" > 0) NOT VALID;
ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_price_not_negative"
  CHECK ("price" >= 0) NOT VALID;
ALTER TABLE "DiscountRule" ADD CONSTRAINT "DiscountRule_value_bounds"
  CHECK ("value" >= 0 AND ("type"::text <> 'percentage' OR "value" <= 100)) NOT VALID;
ALTER TABLE "Discount" ADD CONSTRAINT "Discount_dates_ordered"
  CHECK ("endsAt" IS NULL OR "endsAt" > "startsAt") NOT VALID;
ALTER TABLE "Discount" ADD CONSTRAINT "Discount_usage_bounds"
  CHECK ("usageCount" >= 0 AND ("usageLimit" IS NULL OR ("usageLimit" >= 1 AND "usageCount" <= "usageLimit"))) NOT VALID;

-- 2. Quantities and party sizes
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_quantity_positive"
  CHECK ("quantity" >= 1) NOT VALID;
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_quantity_positive"
  CHECK ("quantity" IS NULL OR "quantity" >= 1) NOT VALID;
ALTER TABLE "Table" ADD CONSTRAINT "Table_capacity_positive"
  CHECK ("capacity" >= 1) NOT VALID;
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_party_and_duration"
  CHECK ("partySize" >= 1 AND ("duration" IS NULL OR "duration" BETWEEN 15 AND 1440)) NOT VALID;
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_party_positive"
  CHECK ("partySize" >= 1) NOT VALID;

-- 3. Time windows
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_window_ordered"
  CHECK ("endTime" > "startTime") NOT VALID;
ALTER TABLE "TimeEntry" ADD CONSTRAINT "TimeEntry_window_ordered"
  CHECK ("clockOut" IS NULL OR "clockOut" > "clockIn") NOT VALID;

-- 4. One table per number on a floor (seating, KDS tickets and reservations show the number only)
CREATE UNIQUE INDEX IF NOT EXISTS "Table_number_per_floor"
  ON "Table" (lower(btrim("tableNumber")), COALESCE("floor", ''));
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('1b26f051-3b1d-43f2-bd4d-219474fbb45e', '1a67eec54083251dbdb8f072b90f6a7fd5a584feb5f611c66d9cf0d06072ce30', now(), '20261108090000_invariants_money_party_time', 1);

-- ===== 20261212120000_healthy_foods_weekly_menu_and_tv =====
-- Healthy Foods: Saturday menus (ordering Mon–Fri), orders linked to their week, and Healthy Foods TV episodes.

-- AlterTable
ALTER TABLE "RestaurantOrder" ADD COLUMN     "weeklyMenu" TEXT;

-- CreateTable
CREATE TABLE "WeeklyMenu" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "cookDate" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "WeeklyMenu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CookEpisode" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "season" INTEGER NOT NULL DEFAULT 1,
    "episodeNumber" INTEGER NOT NULL DEFAULT 1,
    "summary" TEXT NOT NULL DEFAULT '',
    "steps" TEXT NOT NULL DEFAULT '',
    "ingredients" TEXT NOT NULL DEFAULT '',
    "videoPath" TEXT NOT NULL DEFAULT '',
    "videoUrl" TEXT NOT NULL DEFAULT '',
    "thumbnailPath" TEXT NOT NULL DEFAULT '',
    "durationSeconds" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "weeklyMenu" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "CookEpisode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_WeeklyMenu_menuItems" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

CONSTRAINT "_WeeklyMenu_menuItems_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_CookEpisode_menuItems" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

CONSTRAINT "_CookEpisode_menuItems_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyMenu_cookDate_key" ON "WeeklyMenu"("cookDate");

-- CreateIndex
CREATE INDEX "CookEpisode_weeklyMenu_idx" ON "CookEpisode"("weeklyMenu");

-- CreateIndex
CREATE INDEX "_WeeklyMenu_menuItems_B_index" ON "_WeeklyMenu_menuItems"("B");

-- CreateIndex
CREATE INDEX "_CookEpisode_menuItems_B_index" ON "_CookEpisode_menuItems"("B");

-- CreateIndex
CREATE INDEX "RestaurantOrder_weeklyMenu_idx" ON "RestaurantOrder"("weeklyMenu");

-- AddForeignKey
ALTER TABLE "RestaurantOrder" ADD CONSTRAINT "RestaurantOrder_weeklyMenu_fkey" FOREIGN KEY ("weeklyMenu") REFERENCES "WeeklyMenu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CookEpisode" ADD CONSTRAINT "CookEpisode_weeklyMenu_fkey" FOREIGN KEY ("weeklyMenu") REFERENCES "WeeklyMenu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WeeklyMenu_menuItems" ADD CONSTRAINT "_WeeklyMenu_menuItems_A_fkey" FOREIGN KEY ("A") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WeeklyMenu_menuItems" ADD CONSTRAINT "_WeeklyMenu_menuItems_B_fkey" FOREIGN KEY ("B") REFERENCES "WeeklyMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CookEpisode_menuItems" ADD CONSTRAINT "_CookEpisode_menuItems_A_fkey" FOREIGN KEY ("A") REFERENCES "CookEpisode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CookEpisode_menuItems" ADD CONSTRAINT "_CookEpisode_menuItems_B_fkey" FOREIGN KEY ("B") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('750afdde-60e1-4bbc-baf2-38e3b10ebcc6', '3373d764d6a509dd282c4499772e3c2a60f3573c9f41089b9b07d82982374eff', now(), '20261212120000_healthy_foods_weekly_menu_and_tv', 1);

-- ===== Lock tables away from Supabase's public API (the app connects directly) =====
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
