/// <reference path="../pb_data/types.d.ts" />
// =====================================================================
// sessions
// ---------------------------------------------------------------------
// One row per browser session, so a single device can be kicked out.
// PocketBase itself only knows one tokenKey per account, so this table
// plus the middleware in pb_hooks/sessions.pb.js is what makes
// per-device revocation possible:
//
//   - the client keeps a random "session_key" in localStorage and sends
//     it as the X-Session-Key header on every request,
//   - pb_hooks/sessions.pb.js rejects requests whose session is revoked,
//   - revoking one row = that device is logged out on its next request.
//
// ACCESS RULES ARE ALL NULL ON PURPOSE: the client never reads or writes
// this table directly. Everything goes through the authenticated routes
// in pb_hooks/sessions.pb.js, so the session key is never exposed to
// another device.
// =====================================================================
migrate((app) => {
  const collection = new Collection({
    "type": "base",
    "name": "sessions",
    "fields": [
      {
        "name": "user",
        "type": "relation",
        "required": true,
        "maxSelect": 0,
        "minSelect": 0,
        "cascadeDelete": true,
        "collectionId": "pbc_4037304098"
      },
      {
        "name": "session_key",
        "type": "text",
        "required": true
      },
      {
        "name": "os",
        "type": "text"
      },
      {
        "name": "browser",
        "type": "text"
      },
      {
        "name": "ip",
        "type": "text"
      },
      {
        "name": "location",
        "type": "text"
      },
      {
        "name": "last_seen",
        "type": "date"
      },
      {
        "name": "revoked",
        "type": "bool"
      },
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
    ],
    "indexes": [
      "CREATE UNIQUE INDEX `idx_sessions_key` ON `sessions` (`session_key`)",
      "CREATE INDEX `idx_sessions_user` ON `sessions` (`user`)"
    ],
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null
  })

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("sessions")

  return app.delete(collection)
})
