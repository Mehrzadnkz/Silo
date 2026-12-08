/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "updateRule": "@request.auth.role.rank > role.rank && @request.body.role.rank != role.rank || (@request.auth.id = id && @request.body.role:isset = false && @request.body.ban:isset = false && @request.body.status:isset = false && @request.body.phone_number:isset = false)"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "updateRule": "@request.auth.role.rank > role.rank || (@request.auth.id = id && @request.body.role:isset = false && @request.body.ban:isset = false && @request.body.status:isset = false && @request.body.phone_number:isset = false)"
  }, collection)

  return app.save(collection)
})
