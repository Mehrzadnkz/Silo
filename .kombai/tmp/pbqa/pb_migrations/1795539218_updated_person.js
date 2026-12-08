/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3020020788")

  // add field
  collection.fields.addAt(1, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_4037304098",
    "help": "",
    "hidden": false,
    "id": "relation2100713124",
    "maxSelect": 10,
    "minSelect": 0,
    "name": "account",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3020020788")

  // remove field
  collection.fields.removeById("relation2100713124")

  return app.save(collection)
})
