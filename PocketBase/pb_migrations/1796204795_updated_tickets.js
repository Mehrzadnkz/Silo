/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3306545694")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3306545694")

  // update collection data
  unmarshal({
    "listRule": "@request.auth.id = user.id"
  }, collection)

  return app.save(collection)
})
