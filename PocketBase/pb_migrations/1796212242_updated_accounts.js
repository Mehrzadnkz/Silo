/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "deleteRule": "@request.auth.full_access = true",
    "listRule": "@request.auth.full_access = true",
    "updateRule": "(@request.auth.id = id && @request.body.role:isset = false && @request.body.ban:isset = false && @request.body.status:isset = false && @request.body.phone_number:isset = false) || @request.auth.full_access = true",
    "viewRule": "@request.auth.id != \"\" && (@request.auth.id = id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "deleteRule": "@request.auth.id != \"\" && (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\")",
    "listRule": "@request.auth.id != \"\" && (id = @request.auth.id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))",
    "updateRule": "@request.auth.id != \"\" && ((id = @request.auth.id && @request.body.role:isset = false && @request.body.ban:isset = false && @request.body.status:isset = false && @request.body.phone_number:isset = false) || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))",
    "viewRule": "@request.auth.id != \"\" && (id = @request.auth.id || (@request.auth.role != \"\" && @request.auth.role != \"03k7zzjwon\"))"
  }, collection)

  return app.save(collection)
})
