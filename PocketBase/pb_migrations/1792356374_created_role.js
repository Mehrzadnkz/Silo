/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = new Collection({
    "createRule": null,
    "deleteRule": null,
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "help": "",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "",
        "hidden": false,
        "id": "text1579384326",
        "max": 0,
        "min": 0,
        "name": "name",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "help": "",
        "hidden": false,
        "id": "number2289690853",
        "max": null,
        "min": null,
        "name": "rank",
        "onlyInt": false,
        "presentable": false,
        "required": true,
        "system": false,
        "type": "number"
      },
      {
        "help": "",
        "hidden": false,
        "id": "bool2627958694",
        "name": "full_access",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "bool"
      },
      {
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
      },
      {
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
      },
      {
        "help": "",
        "hidden": false,
        "id": "bool3775099850",
        "name": "can_manage_users",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "bool"
      },
      {
        "help": "",
        "hidden": false,
        "id": "bool2906369568",
        "name": "can_view_logs",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "bool"
      },
      {
        "help": "",
        "hidden": false,
        "id": "bool2566954599",
        "name": "is_founder",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "bool"
      }
    ],
    "id": "pbc_1885662682",
    "indexes": [
      "CREATE UNIQUE INDEX `idx_7k9b0l8jzw` ON `role` (`name`)"
    ],
    "listRule": null,
    "name": "role",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682");

  return app.delete(collection);
})
