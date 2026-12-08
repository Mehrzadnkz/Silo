/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update field
  collection.fields.addAt(15, new Field({
    "help": "",
    "hidden": false,
    "id": "json134990406",
    "maxSize": 0,
    "name": "ip_history",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  // update field
  collection.fields.addAt(16, new Field({
    "help": "",
    "hidden": false,
    "id": "json285691546",
    "maxSize": 0,
    "name": "devices",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update field
  collection.fields.addAt(15, new Field({
    "help": "{}",
    "hidden": false,
    "id": "json134990406",
    "maxSize": 0,
    "name": "ip_history",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  // update field
  collection.fields.addAt(16, new Field({
    "help": "{}",
    "hidden": false,
    "id": "json285691546",
    "maxSize": 0,
    "name": "devices",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  return app.save(collection)
})
