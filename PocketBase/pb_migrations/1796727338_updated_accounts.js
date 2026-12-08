/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "listRule": "(@request.auth.role.module_permissions ~ \"\\\"accounts\\\"\" && @request.auth.role.module_permissions ~ \"\\\"read\\\"\") || (@request.auth.permissions_overrides ~ \"\\\"accounts\\\"\" && @request.auth.permissions_overrides ~ \"\\\"read\\\"\") || @request.auth.role.is_founder = true || @request.auth.role.full_access = true"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "listRule": "(@request.auth.role.module_permissions ~ \"\\\"accounts\\\"\" && @request.auth.role.module_permissions ~ \"\\\"read\\\"\") || (@request.auth.permissions_overrides ~ \"\\\"accounts\\\"\" && @request.auth.permissions_overrides ~ \"\\\"read\\\"\") || @request.auth.role.name = \"Founder\""
  }, collection)

  return app.save(collection)
})
