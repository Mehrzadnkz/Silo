/// <reference path="../pb_data/types.d.ts" />
// =====================================================================
// Remaining access rules that blocked the admin panel
// ---------------------------------------------------------------------
// Before this migration:
//   accounts      listRule = null            -> admin could not list users
//                 updateRule/deleteRule used @request.auth.full_access,
//                 a field that does not exist on accounts, so only
//                 PocketBase superusers could edit or delete an account.
//   subscriptions listRule/create/update/delete = null -> admins could not
//                 manage subscriptions.
//   vpn_configs   listRule/create/update/delete = null -> the VPN page and
//                 the VPN manager could not read or edit configs.
//   person        every rule null -> the admin Persons page had no data.
//
// "STAFF" is the same definition used by the tickets rules: a signed-in
// account that has a role and that role is not the default Member role.
// =====================================================================
migrate((app) => {
  const STAFF =
    '@request.auth.role != "" && @request.auth.role != "03k7zzjwon"'

  // --- accounts -------------------------------------------------------
  const accounts = app.findCollectionByNameOrId("pbc_4037304098")

  unmarshal({
    "listRule": `@request.auth.id != "" && (id = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (id = @request.auth.id || (${STAFF}))`,
    "updateRule": `@request.auth.id != "" && ((id = @request.auth.id && @request.body.role:isset = false && @request.body.ban:isset = false && @request.body.status:isset = false && @request.body.phone_number:isset = false) || (${STAFF}))`,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, accounts)

  app.save(accounts)

  // --- subscriptions --------------------------------------------------
  const subscriptions = app.findCollectionByNameOrId("pbc_3980638064")

  unmarshal({
    "listRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "createRule": `@request.auth.id != "" && (${STAFF})`,
    "updateRule": `@request.auth.id != "" && (${STAFF})`,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, subscriptions)

  app.save(subscriptions)

  // --- vpn_configs ----------------------------------------------------
  const vpn = app.findCollectionByNameOrId("pbc_3154809761")

  unmarshal({
    "listRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "viewRule": `@request.auth.id != "" && (user = @request.auth.id || (${STAFF}))`,
    "createRule": `@request.auth.id != "" && (${STAFF})`,
    "updateRule": `@request.auth.id != "" && (${STAFF})`,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, vpn)

  app.save(vpn)

  // --- person ---------------------------------------------------------
  const person = app.findCollectionByNameOrId("pbc_3020020788")

  unmarshal({
    "listRule": `@request.auth.id != "" && (${STAFF})`,
    "viewRule": `@request.auth.id != "" && (${STAFF})`,
    "createRule": `@request.auth.id != "" && (${STAFF})`,
    "updateRule": `@request.auth.id != "" && (${STAFF})`,
    "deleteRule": `@request.auth.id != "" && (${STAFF})`
  }, person)

  return app.save(person)
}, (app) => {
  const accounts = app.findCollectionByNameOrId("pbc_4037304098")

  unmarshal({
    "listRule": null,
    "viewRule": "@request.auth.id != \"\" && (@request.auth.id = id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))",
    "updateRule": "(@request.auth.id = id && @request.body.role:isset = false && @request.body.ban:isset = false && @request.body.status:isset = false && @request.body.phone_number:isset = false) || @request.auth.full_access = true",
    "deleteRule": "@request.auth.full_access = true"
  }, accounts)

  app.save(accounts)

  const subscriptions = app.findCollectionByNameOrId("pbc_3980638064")

  unmarshal({
    "listRule": null,
    "viewRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\"",
    "createRule": null,
    "updateRule": null,
    "deleteRule": null
  }, subscriptions)

  app.save(subscriptions)

  const vpn = app.findCollectionByNameOrId("pbc_3154809761")

  unmarshal({
    "listRule": null,
    "viewRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\"",
    "createRule": null,
    "updateRule": null,
    "deleteRule": null
  }, vpn)

  app.save(vpn)

  const person = app.findCollectionByNameOrId("pbc_3020020788")

  unmarshal({
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null
  }, person)

  return app.save(person)
})
