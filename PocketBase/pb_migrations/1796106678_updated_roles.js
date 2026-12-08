/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682")

  // remove field
  collection.fields.removeById("select783762391")

  // remove field
  collection.fields.removeById("select2370213761")

  // remove field
  collection.fields.removeById("bool3775099850")

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682")

  // add field
  collection.fields.addAt(4, new Field({
    "help": "",
    "hidden": false,
    "id": "select783762391",
    "maxSelect": 0,
    "name": "modules",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "account"
    ]
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "help": "",
    "hidden": false,
    "id": "select2370213761",
    "maxSelect": 0,
    "name": "delete_modules",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "account"
    ]
  }))

  // add field
  collection.fields.addAt(6, new Field({
    "help": "",
    "hidden": false,
    "id": "bool3775099850",
    "name": "can_manage_users",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  return app.save(collection)
})
