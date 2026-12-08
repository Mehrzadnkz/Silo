/// <reference path="../pb_data/types.d.ts" />
// =====================================================================
// Re-assert the tickets + ticket_messages rules
// ---------------------------------------------------------------------
// The tickets collection was saved again from the PocketBase dashboard
// after 1796300000 ran, which restored the old rules - including
//
//   listRule: "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\" || @request.auth.role != null"
//
// The "role != null" part is TRUE for every request (an empty value is
// not null), so that list rule exposed every ticket to guests again.
//
// This migration writes the intended rules once more. It has no side
// effects on the data and is safe to re-run by hand.
//
// Also: "from_staff" on ticket_messages decides whether a message is
// rendered as a staff answer, so a client must not be able to set it.
// =====================================================================
migrate((app) => {
  const STAFF =
    '@request.auth.role != "" && @request.auth.role != "03k7zzjwon"'

  const tickets = app.findCollectionByNameOrId("pbc_3306545694")

  unmarshal({
    "listRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "createRule": "@request.auth.id != \"\" && @request.auth.id = user.id",
    "updateRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, tickets)

  app.save(tickets)

  const messages = app.findCollectionByNameOrId("ticket_messages")

  unmarshal({
    "listRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "createRule": `@request.auth.id != "" && author = @request.auth.id && (user = @request.auth.id || (${STAFF})) && (@request.body.from_staff:isset = false || (${STAFF}))`,
    "updateRule": null,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, messages)

  return app.save(messages)
}, (app) => {
  // Nothing to roll back to: the previous values were the insecure ones.
  // Re-running 1796300000 restores the guarded tickets rules if needed.
  return null
})
