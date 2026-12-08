/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3306545694")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id = user.id",
    "deleteRule": null,
    "listRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\" || @request.auth.role != null",
    "updateRule": null,
    "viewRule": "@request.auth.id = user.id || @request.auth.role != \"03k7zzjwon\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3306545694")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.auth.id = user.id",
    "deleteRule": "@request.auth.id != \"\" && (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\")",
    "listRule": "@request.auth.id != \"\" && (user = @request.auth.id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))",
    "updateRule": "@request.auth.id != \"\" && (user = @request.auth.id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))",
    "viewRule": "@request.auth.id != \"\" && (user = @request.auth.id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))"
  }, collection)

  return app.save(collection)
})
