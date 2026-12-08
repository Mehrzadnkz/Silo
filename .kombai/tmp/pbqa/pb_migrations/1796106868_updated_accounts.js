/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "viewRule": "@request.auth.id = id || @request.auth.full_access = true"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "viewRule": "@request.auth.id != \"\" && id = @request.auth.id"
  }, collection)

  return app.save(collection)
})
