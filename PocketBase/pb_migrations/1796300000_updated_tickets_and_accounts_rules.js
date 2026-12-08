/// <reference path="../pb_data/types.d.ts" />
// =====================================================================
// tickets + accounts access rules
// ---------------------------------------------------------------------
// THREE PROBLEMS FIXED HERE
//
// 1. tickets.updateRule and tickets.deleteRule were NULL, so nobody could
//    change a ticket after creating it: users could not edit their own
//    ticket and admins could not move it to "in_progress" or "close".
//
// 2. "STAFF" WAS DEFINED AS "role IS NOT THE MEMBER ROLE":
//      @request.auth.role != "03k7zzjwon"
//    That is true for anonymous requests (empty role) and for every
//    account whose role is not set yet - which is EVERY account created
//    through /api/collections/accounts/records, because the client does
//    not send a role. Result: a brand-new user (or a guest with no token
//    at all) could list every ticket in the database.
//    Staff is now: a signed-in account that HAS a role and that role is
//    not the default Member role.
//
// 3. accounts.createRule was "" (public) with no restriction on the
//    "role" field, so anyone could register themselves straight into the
//    Founder role. Self-registration may now only use the Member role.
//
// 4. accounts.viewRule used "@request.auth.full_access", a field that
//    does not exist on accounts (full_access lives on the related role),
//    so it could never be true and the admin panel could not expand a
//    ticket's "user" relation to show the requester.
//
// ROLE IDS (from pb_data): Founder=i1jsowt89z  Admin=2qwkg9posb
//                          Member=03k7zzjwon  (default for new users)
// =====================================================================
migrate((app) => {
  const STAFF = "@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\""

  // --- accounts -------------------------------------------------------
  const accounts = app.findCollectionByNameOrId("pbc_4037304098")

  unmarshal({
    "viewRule": `@request.auth.id != "" && (@request.auth.id = id || (${STAFF}))`,
    "createRule": "@request.body.role:isset = false || @request.body.role = \"03k7zzjwon\""
  }, accounts)

  app.save(accounts)

  // --- tickets: own tickets, or any ticket for staff -------------------
  const tickets = app.findCollectionByNameOrId("pbc_3306545694")

  unmarshal({
    "listRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "createRule": "@request.auth.id != \"\" && @request.auth.id = user.id",
    "updateRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, tickets)

  return app.save(tickets)
}, (app) => {
  // --- rollback -------------------------------------------------------
  const accounts = app.findCollectionByNameOrId("pbc_4037304098")

  unmarshal({
    "viewRule": "@request.auth.id = id || @request.auth.full_access = true",
    "createRule": ""
  }, accounts)

  app.save(accounts)

  const tickets = app.findCollectionByNameOrId("pbc_3306545694")

  unmarshal({
    "listRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\"",
    "viewRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\"",
    "createRule": "@request.auth.id = user.id",
    "updateRule": null,
    "deleteRule": null
  }, tickets)

  return app.save(tickets)
})
