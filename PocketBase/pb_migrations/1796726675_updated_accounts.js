/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "deleteRule": "@request.auth.role.name = \"Founder\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "deleteRule": "@request.auth.full_access = true"
  }, collection)

  return app.save(collection)
})
