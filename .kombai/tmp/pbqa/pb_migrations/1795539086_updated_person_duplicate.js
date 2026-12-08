/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3020020788")

  // update collection data
  unmarshal({
    "name": "person"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3020020788")

  // update collection data
  unmarshal({
    "name": "person_duplicate"
  }, collection)

  return app.save(collection)
})
