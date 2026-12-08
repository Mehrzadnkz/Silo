/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.role.rank > 2 && @request.auth.role.rank >= rank",
    "viewRule": "@request.auth.role.rank >= rank"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.role.rank > 2 && @request.auth.role.rank > rank",
    "viewRule": "@request.auth.role.rank > rank"
  }, collection)

  return app.save(collection)
})
