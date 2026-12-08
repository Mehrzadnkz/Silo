/// <reference path="../pb_data/types.d.ts" />
// =====================================================================
// ticket_messages
// ---------------------------------------------------------------------
// A ticket is now a conversation, not a single message:
//   - the requester writes the first message when the ticket is created
//     (that text stays in tickets.message),
//   - every reply - from the client OR from staff - is a row here.
//
// "user" duplicates the ticket owner so the access rules stay a simple
// one-level comparison (a two-level rule like ticket.user = @request.auth.id
// is harder to keep correct).
//
// WHO CAN DO WHAT
//   read   : the ticket owner and any staff account
//   create : the author must be the caller, and the caller must be either
//            the ticket owner or staff -> both sides can answer
//   update : nobody (messages are immutable)
//   delete : staff only
// =====================================================================
migrate((app) => {
  const STAFF =
    '@request.auth.role != "" && @request.auth.role != "03k7zzjwon"'

  const collection = new Collection({
    "type": "base",
    "name": "ticket_messages",
    "fields": [
      {
        "name": "ticket",
        "type": "relation",
        "required": true,
        "maxSelect": 0,
        "minSelect": 0,
        "cascadeDelete": true,
        "collectionId": "pbc_3306545694"
      },
      {
        "name": "user",
        "type": "relation",
        "required": true,
        "maxSelect": 0,
        "minSelect": 0,
        "cascadeDelete": false,
        "collectionId": "pbc_4037304098"
      },
      {
        "name": "author",
        "type": "relation",
        "required": true,
        "maxSelect": 0,
        "minSelect": 0,
        "cascadeDelete": false,
        "collectionId": "pbc_4037304098"
      },
      {
        "name": "body",
        "type": "text",
        "required": true
      },
      {
        "name": "from_staff",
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
      "CREATE INDEX `idx_ticket_messages_ticket` ON `ticket_messages` (`ticket`)"
    ],
    "listRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    // A client may NOT send from_staff: that flag decides whether the UI
    // shows the message as a staff answer, so only staff can set it.
    "createRule": `@request.auth.id != "" && author = @request.auth.id && (user = @request.auth.id || (${STAFF})) && (@request.body.from_staff:isset = false || (${STAFF}))`,
    "updateRule": null,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  })

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("ticket_messages")

  return app.delete(collection)
})
