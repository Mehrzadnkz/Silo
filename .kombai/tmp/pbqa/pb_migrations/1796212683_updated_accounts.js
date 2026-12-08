/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.role.name = \"Founder\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.role.name = \"founder\""
  }, collection)

  return app.save(collection)
})
