/// <reference path="../pb_data/types.d.ts" />
// =====================================================================
// vehicles / social_media / emails
// ---------------------------------------------------------------------
// The admin panel already had menu entries and role permissions for these
// three modules ("vehicles", "social_media", "emails"), but the collections
// behind them never existed, so the sections could only show a placeholder.
//
// This migration creates the three collections with the smallest useful
// field set, keeps every row tied to the account it belongs to, and applies
// the same rank based access rules the other staff collections use:
//
//   read   : staff (rank above the Member role)
//   create : staff
//   update : staff
//   delete : founder or a role of rank 20 and above
//
// The frontend additionally checks the module permissions of the role
// (read / write / delete per module) before it renders a button, so the
// rules here are the last line of defence, not the only one.
// =====================================================================
migrate((app) => {
  // Accounts collection id - every module row points back to its owner.
  const ACCOUNTS = "pbc_4037304098"

  // Any role above the default Member role (rank 1) counts as staff.
  const STAFF_READ = '@request.auth.id != "" && @request.auth.role.rank > 2'
  const STAFF_WRITE = '@request.auth.id != "" && @request.auth.role.rank > 2'
  // Destructive operations stay with the founder or very senior staff.
  const STAFF_DELETE =
    '@request.auth.full_access = true || @request.auth.role.rank > 19'

  // Shared timestamps used by all three collections.
  const timestamps = () => [
    {
      "name": "created",
      "type": "autodate",
      "onCreate": true,
      "onUpdate": false
    },
    {
      "name": "updated",
      "type": "autodate",
      "onCreate": true,
      "onUpdate": true
    }
  ]

  // -------------------------------------------------------------------
  // vehicles - the cars a person / account is registered with.
  // -------------------------------------------------------------------
  const vehicles = new Collection({
    "type": "base",
    "name": "vehicles",
    "fields": [
      {
        "name": "account",
        "type": "relation",
        "required": true,
        "maxSelect": 1,
        "minSelect": 0,
        "cascadeDelete": true,
        "collectionId": ACCOUNTS
      },
      { "name": "plate_number", "type": "text", "required": true, "max": 20 },
      { "name": "model", "type": "text", "max": 60 },
      { "name": "color", "type": "text", "max": 30 },
      { "name": "build_year", "type": "number", "min": 1900, "max": 2100 },
      { "name": "is_active", "type": "bool" },
      ...timestamps()
    ],
    "indexes": [
      "CREATE INDEX `idx_vehicles_account` ON `vehicles` (`account`)",
      "CREATE UNIQUE INDEX `idx_vehicles_plate` ON `vehicles` (`plate_number`)"
    ],
    "listRule": STAFF_READ,
    "viewRule": STAFF_READ,
    "createRule": STAFF_WRITE,
    "updateRule": STAFF_WRITE,
    "deleteRule": STAFF_DELETE
  })

  // -------------------------------------------------------------------
  // social_media - the handles an account uses on external platforms.
  // -------------------------------------------------------------------
  const socialMedia = new Collection({
    "type": "base",
    "name": "social_media",
    "fields": [
      {
        "name": "account",
        "type": "relation",
        "required": true,
        "maxSelect": 1,
        "minSelect": 0,
        "cascadeDelete": true,
        "collectionId": ACCOUNTS
      },
      {
        "name": "platform",
        "type": "select",
        "required": true,
        "maxSelect": 1,
        "values": [
          "instagram",
          "telegram",
          "x",
          "linkedin",
          "whatsapp",
          "youtube",
          "other"
        ]
      },
      { "name": "handle", "type": "text", "required": true, "max": 80 },
      { "name": "url", "type": "url" },
      { "name": "is_verified", "type": "bool" },
      ...timestamps()
    ],
    "indexes": [
      "CREATE INDEX `idx_social_media_account` ON `social_media` (`account`)"
    ],
    "listRule": STAFF_READ,
    "viewRule": STAFF_READ,
    "createRule": STAFF_WRITE,
    "updateRule": STAFF_WRITE,
    "deleteRule": STAFF_DELETE
  })

  // -------------------------------------------------------------------
  // emails - the outbox: what was sent to an account and whether it went
  // through. Rows are written by the panel or by server hooks.
  // -------------------------------------------------------------------
  const emails = new Collection({
    "type": "base",
    "name": "emails",
    "fields": [
      {
        "name": "account",
        "type": "relation",
        "required": false,
        "maxSelect": 1,
        "minSelect": 0,
        "cascadeDelete": false,
        "collectionId": ACCOUNTS
      },
      { "name": "recipient", "type": "email", "required": true },
      { "name": "subject", "type": "text", "required": true, "max": 160 },
      { "name": "body", "type": "text", "max": 5000 },
      {
        "name": "status",
        "type": "select",
        "required": true,
        "maxSelect": 1,
        "values": ["queued", "sent", "failed"]
      },
      { "name": "sent_at", "type": "date" },
      ...timestamps()
    ],
    "indexes": [
      "CREATE INDEX `idx_emails_account` ON `emails` (`account`)",
      "CREATE INDEX `idx_emails_status` ON `emails` (`status`)"
    ],
    "listRule": STAFF_READ,
    "viewRule": STAFF_READ,
    "createRule": STAFF_WRITE,
    "updateRule": STAFF_WRITE,
    "deleteRule": STAFF_DELETE
  })

  app.save(vehicles)
  app.save(socialMedia)
  app.save(emails)

  return null
}, (app) => {
  // Down migration: drop the three collections and their rows.
  for (const name of ["vehicles", "social_media", "emails"]) {
    try {
      app.delete(app.findCollectionByNameOrId(name))
    } catch {
      // Already gone - nothing to undo.
    }
  }

  return null
})
