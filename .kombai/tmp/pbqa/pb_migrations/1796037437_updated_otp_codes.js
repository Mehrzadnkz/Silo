/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_467500912")

  // update field
  collection.fields.addAt(2, new Field({
    "autogeneratePattern": "",
    "help": "",
    "hidden": false,
    "id": "text3880978553",
    "max": 0,
    "min": 0,
    "name": "code_hash",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": true,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_467500912")

  // update field
  collection.fields.addAt(2, new Field({
    "autogeneratePattern": "[0-9]{6}",
    "help": "",
    "hidden": false,
    "id": "text3880978553",
    "max": 6,
    "min": 6,
    "name": "code_hash",
    "pattern": "[0-9]",
    "presentable": false,
    "primaryKey": false,
    "required": true,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
})
